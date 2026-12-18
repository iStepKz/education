import { createHmac } from "node:crypto";
import { query, queryOne, withTransaction } from "@/lib/db";
import { can, canSelfRegister, hasValidSession, requiresMfa, type Role, type Session } from "@/lib/lms/access";
import { policyVersion } from "@/lib/proposal/validation";
import { deliverMail } from "./mail";
import { hashPassword, verifyAgainstDummy, verifyPassword } from "./password";
import { decryptSecret, encryptSecret } from "./secret";
import { hashToken, randomToken } from "./tokens";
import { newTotpSecret, totpUri, verifyTotp } from "./totp";
import { cleanEmail, cleanOptional, cleanPassword, cleanPhone, cleanText } from "./validate";

const sessionMs = 12 * 60 * 60 * 1000;
const roles = new Set<Role>([
  "owner", "super_admin", "admin", "author", "instructor", "curator",
  "student", "company_manager", "sales_manager", "partner",
]);

export type Account = {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  company: string;
  position: string;
  role: Role;
  emailVerified: boolean;
  totpEnabled: boolean;
};

export type LiveSession = Session & {
  sessionId: string;
  account: Account;
};

function asRole(value: unknown): Role | null {
  return typeof value === "string" && roles.has(value as Role) ? value as Role : null;
}

function guardKey(email: string, ip: string) {
  const secret = process.env.SESSION_SECRET ?? "missing";
  return createHmac("sha256", secret).update(`${email}|${ip}`).digest("hex");
}

async function audit(action: string, actorId: string | null, metadata: Record<string, unknown> = {}) {
  await query(
    "INSERT INTO audit_logs (actor_id, action, metadata) VALUES ($1, $2, $3::jsonb)",
    [actorId, action, JSON.stringify(metadata)],
  );
}

async function security(userId: string | null, eventType: string, severity: "info" | "warning" | "critical") {
  await query(
    "INSERT INTO security_events (user_id, event_type, severity) VALUES ($1, $2, $3)",
    [userId, eventType, severity],
  );
}

function mapAccount(row: Record<string, unknown>): Account | null {
  const role = asRole(row.role);
  if (!role || typeof row.id !== "string" || typeof row.email !== "string" || typeof row.full_name !== "string") return null;
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    phone: typeof row.phone === "string" ? row.phone : "",
    company: typeof row.company === "string" ? row.company : "",
    position: typeof row.position === "string" ? row.position : "",
    role,
    emailVerified: row.email_verified_at != null,
    totpEnabled: row.totp_confirmed_at != null,
  };
}

export async function registerStudent(input: unknown, origin: string) {
  if (!input || typeof input !== "object") return { error: "invalid" as const };
  const data = input as Record<string, unknown>;
  if (!canSelfRegister(data.role ?? "student") || (data.role != null && data.role !== "student")) {
    return { error: "role" as const };
  }
  const fullName = cleanText(data.fullName, 80);
  const email = cleanEmail(data.email);
  const phone = cleanPhone(data.phone);
  const company = cleanOptional(data.company, 120);
  const position = cleanOptional(data.position, 80);
  const password = cleanPassword(data.password);
  if (!fullName || !/\p{L}/u.test(fullName)) return { error: "name" as const };
  if (!email) return { error: "email" as const };
  if (phone === null) return { error: "phone" as const };
  if (company === null || position === null) return { error: "invalid" as const };
  if (!password || data.password !== data.confirm) return { error: "password" as const };
  if (data.consent !== true || data.policyVersion !== policyVersion) return { error: "consent" as const };

  const passwordHash = await hashPassword(password);
  const token = randomToken();
  try {
    const userId = await withTransaction(async tx => {
      const existing = await tx.queryOne("SELECT id FROM users WHERE lower(email) = $1", [email]);
      if (existing) return null;
      const created = await tx.queryOne<{ id: string }>(
        `INSERT INTO users (email, full_name, phone, company, position, password_hash, role)
         VALUES ($1, $2, $3, $4, $5, $6, 'student') RETURNING id`,
        [email, fullName, phone || null, company || null, position || null, passwordHash],
      );
      if (!created) return null;
      await tx.query(
        "INSERT INTO consents (user_id, document, version) VALUES ($1, 'privacy', $2)",
        [created.id, policyVersion],
      );
      await tx.query(
        `INSERT INTO auth_tokens (user_id, purpose, token_hash, expires_at)
         VALUES ($1, 'verify_email', $2, now() + interval '24 hours')`,
        [created.id, hashToken(token)],
      );
      await tx.query(
        "INSERT INTO audit_logs (actor_id, action, metadata) VALUES ($1, 'user.register', $2::jsonb)",
        [created.id, JSON.stringify({ role: "student" })],
      );
      return created.id;
    });
    if (!userId) return { error: "exists" as const };
  } catch {
    return { error: "exists" as const };
  }

  const mail = await deliverMail({
    to: email,
    subject: "Подтверждение email iStep",
    url: `${origin}/verify-email?token=${token}`,
  });
  return { ok: true as const, mail: mail.delivered };
}

export async function verifyEmail(token: unknown) {
  if (typeof token !== "string" || token.length < 20 || token.length > 200) return { error: "invalid" as const };
  const row = await queryOne<{ id: string; user_id: string }>(
    `SELECT id, user_id FROM auth_tokens
     WHERE token_hash = $1 AND purpose = 'verify_email' AND used_at IS NULL AND expires_at > now()`,
    [hashToken(token)],
  );
  if (!row) return { error: "invalid" as const };
  await withTransaction(async tx => {
    await tx.query("UPDATE auth_tokens SET used_at = now() WHERE id = $1 AND used_at IS NULL", [row.id]);
    await tx.query("UPDATE users SET email_verified_at = coalesce(email_verified_at, now()), updated_at = now() WHERE id = $1", [row.user_id]);
    await tx.query(
      "INSERT INTO audit_logs (actor_id, action, metadata) VALUES ($1, 'user.verify_email', '{}'::jsonb)",
      [row.user_id],
    );
  });
  return { ok: true as const };
}

export async function login(input: unknown, ip: string, userAgent: string) {
  if (!input || typeof input !== "object") return { error: "invalid" as const };
  const data = input as Record<string, unknown>;
  const email = cleanEmail(data.email);
  const password = typeof data.password === "string" ? data.password : "";
  if (!email || !password) return { error: "invalid" as const };

  const key = guardKey(email, ip);
  const guard = await queryOne<{ failures: number; locked_until: Date | string | null }>(
    "SELECT failures, locked_until FROM login_guards WHERE guard_key = $1",
    [key],
  );
  if (guard?.locked_until && new Date(guard.locked_until).getTime() > Date.now()) {
    return { error: "locked" as const };
  }

  const user = await queryOne<Record<string, unknown>>(
    `SELECT id, email, full_name, phone, company, position, role, password_hash, email_verified_at,
            disabled_at, totp_confirmed_at
     FROM users WHERE lower(email) = $1`,
    [email],
  );
  const valid = user ? await verifyPassword(String(user.password_hash), password) : (await verifyAgainstDummy(password), false);
  if (!user || !valid || user.disabled_at) {
    const failures = (guard?.failures ?? 0) + 1;
    const locked = failures >= 8;
    await query(
      `INSERT INTO login_guards (guard_key, failures, locked_until, updated_at)
       VALUES ($1, $2, CASE WHEN $3 THEN now() + interval '15 minutes' ELSE NULL END, now())
       ON CONFLICT (guard_key) DO UPDATE SET failures = $2,
         locked_until = CASE WHEN $3 THEN now() + interval '15 minutes' ELSE login_guards.locked_until END,
         updated_at = now()`,
      [key, failures, locked],
    );
    await security(typeof user?.id === "string" ? user.id : null, "login.failure", locked ? "warning" : "info");
    return { error: locked ? "locked" as const : "invalid" as const };
  }
  if (!user.email_verified_at) return { error: "unverified" as const };

  await query("DELETE FROM login_guards WHERE guard_key = $1", [key]);
  const token = randomToken();
  const role = asRole(user.role);
  if (!role) return { error: "invalid" as const };
  const session = await queryOne<{ id: string }>(
    `INSERT INTO sessions (user_id, token_hash, expires_at, user_agent, ip_hash)
     VALUES ($1, $2, now() + interval '12 hours', $3, $4) RETURNING id`,
    [user.id, hashToken(token), userAgent.slice(0, 180), guardKey("ip", ip)],
  );
  await audit("login.success", String(user.id), { sessionId: session?.id });
  await security(String(user.id), "login.success", "info");
  const mfa = requiresMfa(role) ? (user.totp_confirmed_at ? "challenge" : "setup") : "none";
  return { ok: true as const, token, mfa, expiresAt: Date.now() + sessionMs };
}

export async function readSession(token: string | undefined): Promise<LiveSession | null> {
  if (!token) return null;
  const row = await queryOne<Record<string, unknown>>(
    `SELECT s.id AS session_id, s.expires_at, s.revoked_at, s.mfa_at,
            u.id, u.email, u.full_name, u.phone, u.company, u.position, u.role,
            u.email_verified_at, u.disabled_at, u.totp_confirmed_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1`,
    [hashToken(token)],
  );
  if (!row || row.disabled_at || row.revoked_at) return null;
  const account = mapAccount(row);
  const role = account?.role;
  if (!account || !role) return null;
  const expiresAt = new Date(String(row.expires_at)).getTime();
  if (!(expiresAt > Date.now())) return null;
  const membership = await queryOne<{ organization_id: string }>(
    `SELECT organization_id FROM organization_members
     WHERE user_id = $1 AND revoked_at IS NULL ORDER BY joined_at LIMIT 1`,
    [account.id],
  );
  await query("UPDATE sessions SET last_seen_at = now() WHERE id = $1 AND revoked_at IS NULL", [row.session_id]);
  return {
    sessionId: String(row.session_id),
    userId: account.id,
    role,
    organizationId: membership?.organization_id ?? null,
    expiresAt,
    revokedAt: null,
    mfaVerified: !requiresMfa(role) || row.mfa_at != null,
    account,
  };
}

export function sessionAllowsApp(session: LiveSession | null) {
  return !!session && hasValidSession(session, Date.now());
}

export async function confirmMfa(session: LiveSession, code: unknown) {
  if (typeof code !== "string") return { error: "invalid" as const };
  const user = await queryOne<{ totp_secret: string | null; totp_confirmed_at: Date | null }>(
    "SELECT totp_secret, totp_confirmed_at FROM users WHERE id = $1",
    [session.userId],
  );
  if (!user?.totp_secret || !user.totp_confirmed_at) return { error: "setup" as const };
  const secret = decryptSecret(user.totp_secret);
  let accepted = verifyTotp(secret, code.trim());
  if (!accepted) {
    const codes = await query<{ id: string; code_hash: string }>(
      "SELECT id, code_hash FROM recovery_codes WHERE user_id = $1 AND used_at IS NULL",
      [session.userId],
    );
    const match = codes.find(item => item.code_hash === hashToken(code.trim().toUpperCase()));
    if (match) {
      await query("UPDATE recovery_codes SET used_at = now() WHERE id = $1 AND used_at IS NULL", [match.id]);
      accepted = true;
    }
  }
  if (!accepted) {
    await security(session.userId, "mfa.failure", "warning");
    return { error: "invalid" as const };
  }
  await query("UPDATE sessions SET mfa_at = now() WHERE id = $1 AND revoked_at IS NULL", [session.sessionId]);
  await audit("mfa.success", session.userId, { sessionId: session.sessionId });
  return { ok: true as const };
}

export async function beginMfaSetup(session: LiveSession) {
  if (!requiresMfa(session.role)) return { error: "invalid" as const };
  const secret = newTotpSecret();
  await query(
    "UPDATE users SET totp_secret = $2, totp_confirmed_at = NULL, updated_at = now() WHERE id = $1",
    [session.userId, encryptSecret(secret)],
  );
  await query("UPDATE sessions SET mfa_at = NULL WHERE user_id = $1 AND revoked_at IS NULL", [session.userId]);
  return { secret, uri: totpUri(session.account.email, secret) };
}

export async function finishMfaSetup(session: LiveSession, code: unknown) {
  if (typeof code !== "string") return { error: "invalid" as const };
  const user = await queryOne<{ totp_secret: string | null }>(
    "SELECT totp_secret FROM users WHERE id = $1",
    [session.userId],
  );
  if (!user?.totp_secret || !verifyTotp(decryptSecret(user.totp_secret), code.trim())) {
    return { error: "invalid" as const };
  }
  const recovery = Array.from({ length: 8 }, () => randomToken(5).slice(0, 8).toUpperCase());
  await withTransaction(async tx => {
    await tx.query("UPDATE users SET totp_confirmed_at = now(), updated_at = now() WHERE id = $1", [session.userId]);
    await tx.query("DELETE FROM recovery_codes WHERE user_id = $1", [session.userId]);
    for (const item of recovery) {
      await tx.query(
        "INSERT INTO recovery_codes (user_id, code_hash) VALUES ($1, $2)",
        [session.userId, hashToken(item)],
      );
    }
    await tx.query("UPDATE sessions SET mfa_at = now() WHERE id = $1", [session.sessionId]);
    await tx.query(
      "INSERT INTO audit_logs (actor_id, action, metadata) VALUES ($1, 'mfa.enable', '{}'::jsonb)",
      [session.userId],
    );
  });
  return { ok: true as const, recovery };
}

export async function logout(session: LiveSession | null) {
  if (!session) return;
  await query("UPDATE sessions SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL", [session.sessionId]);
  await audit("logout", session.userId, { sessionId: session.sessionId });
}

export async function requestPasswordReset(emailValue: unknown, origin: string) {
  const email = cleanEmail(emailValue);
  if (!email) return { ok: true as const };
  const user = await queryOne<{ id: string; email: string }>(
    "SELECT id, email FROM users WHERE lower(email) = $1 AND disabled_at IS NULL",
    [email],
  );
  if (!user) return { ok: true as const };
  const token = randomToken();
  await query(
    `INSERT INTO auth_tokens (user_id, purpose, token_hash, expires_at)
     VALUES ($1, 'reset_password', $2, now() + interval '1 hour')`,
    [user.id, hashToken(token)],
  );
  await deliverMail({
    to: user.email,
    subject: "Восстановление пароля iStep",
    url: `${origin}/reset-password?token=${token}`,
  });
  await audit("password.reset_requested", user.id);
  return { ok: true as const };
}

export async function resetPassword(token: unknown, passwordValue: unknown, confirm: unknown) {
  const password = cleanPassword(passwordValue);
  if (typeof token !== "string" || !password || password !== confirm) return { error: "invalid" as const };
  const row = await queryOne<{ id: string; user_id: string }>(
    `SELECT id, user_id FROM auth_tokens
     WHERE token_hash = $1 AND purpose = 'reset_password' AND used_at IS NULL AND expires_at > now()`,
    [hashToken(token)],
  );
  if (!row) return { error: "invalid" as const };
  const passwordHash = await hashPassword(password);
  await withTransaction(async tx => {
    await tx.query("UPDATE auth_tokens SET used_at = now() WHERE id = $1 AND used_at IS NULL", [row.id]);
    await tx.query("UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1", [row.user_id, passwordHash]);
    await tx.query("UPDATE sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL", [row.user_id]);
    await tx.query(
      "INSERT INTO audit_logs (actor_id, action, metadata) VALUES ($1, 'password.reset', '{}'::jsonb)",
      [row.user_id],
    );
  });
  return { ok: true as const };
}

export async function changePassword(session: LiveSession, current: unknown, next: unknown, confirm: unknown) {
  const password = cleanPassword(next);
  if (typeof current !== "string" || !password || password !== confirm) return { error: "invalid" as const };
  const user = await queryOne<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [session.userId]);
  if (!user || !(await verifyPassword(user.password_hash, current))) return { error: "invalid" as const };
  await query("UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1", [session.userId, await hashPassword(password)]);
  await query(
    "UPDATE sessions SET revoked_at = now() WHERE user_id = $1 AND id <> $2 AND revoked_at IS NULL",
    [session.userId, session.sessionId],
  );
  await audit("password.change", session.userId);
  return { ok: true as const };
}

export async function updateProfile(session: LiveSession, input: unknown) {
  if (!input || typeof input !== "object") return { error: "invalid" as const };
  const data = input as Record<string, unknown>;
  const fullName = cleanText(data.fullName, 80);
  const phone = cleanPhone(data.phone);
  const company = cleanOptional(data.company, 120);
  const position = cleanOptional(data.position, 80);
  if (!fullName || phone === null || company === null || position === null) return { error: "invalid" as const };
  await query(
    `UPDATE users SET full_name = $2, phone = $3, company = $4, position = $5, updated_at = now() WHERE id = $1`,
    [session.userId, fullName, phone || null, company || null, position || null],
  );
  await audit("profile.update", session.userId);
  return { ok: true as const };
}

export async function listSessions(session: LiveSession) {
  return query<{ id: string; created_at: string; last_seen_at: string; user_agent: string | null; current: boolean }>(
    `SELECT id, created_at, last_seen_at, user_agent, id = $2 AS current
     FROM sessions WHERE user_id = $1 AND revoked_at IS NULL AND expires_at > now()
     ORDER BY last_seen_at DESC`,
    [session.userId, session.sessionId],
  );
}

export async function revokeSession(session: LiveSession, sessionId: unknown) {
  if (typeof sessionId !== "string") return { error: "invalid" as const };
  const updated = await query(
    `UPDATE sessions SET revoked_at = now()
     WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL RETURNING id`,
    [sessionId, session.userId],
  );
  if (!updated.length) return { error: "missing" as const };
  await audit("session.revoke", session.userId, { sessionId });
  return { ok: true as const, current: sessionId === session.sessionId };
}

export async function saveAvatar(session: LiveSession, mime: string, bytes: Buffer) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(mime) || bytes.length < 1 || bytes.length > 524288) {
    return { error: "invalid" as const };
  }
  await query(
    `INSERT INTO user_avatars (user_id, mime, bytes, updated_at) VALUES ($1, $2, $3, now())
     ON CONFLICT (user_id) DO UPDATE SET mime = $2, bytes = $3, updated_at = now()`,
    [session.userId, mime, bytes],
  );
  await audit("avatar.update", session.userId);
  return { ok: true as const };
}

export async function readAvatar(userId: string) {
  return queryOne<{ mime: string; bytes: Buffer }>(
    "SELECT mime, bytes FROM user_avatars WHERE user_id = $1",
    [userId],
  );
}

export async function studentOverview(session: LiveSession) {
  const courses = await query(
    `SELECT c.slug, c.title, e.expires_at, e.completed_at
     FROM active_enrollments e JOIN courses c ON c.id = e.course_id
     WHERE e.user_id = $1 ORDER BY e.starts_at DESC`,
    [session.userId],
  );
  const certificates = await query(
    `SELECT registration_number, course_name, issued_at, revoked_at
     FROM certificates WHERE user_id = $1 ORDER BY issued_at DESC`,
    [session.userId],
  );
  const notifications = await query(
    `SELECT id, kind, body, created_at, read_at FROM notifications
     WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20`,
    [session.userId],
  );
  const progress = await queryOne<{ lessons: string }>(
    `SELECT count(*)::text AS lessons FROM learning_progress p
     JOIN enrollments e ON e.id = p.enrollment_id
     WHERE e.user_id = $1 AND p.completed_at IS NOT NULL`,
    [session.userId],
  );
  return { courses, certificates, notifications, completedLessons: Number(progress?.lessons ?? 0) };
}

export async function adminOverview(session: LiveSession) {
  if (!can(session, { action: "admin.open" }, Date.now())) return null;
  const users = await queryOne<{ count: string }>("SELECT count(*)::text AS count FROM users");
  const students = await queryOne<{ count: string }>(
    `SELECT count(DISTINCT s.user_id)::text AS count
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.revoked_at IS NULL
       AND s.last_seen_at > now() - interval '30 days'
       AND u.role = 'student'
       AND u.disabled_at IS NULL`,
  );
  const courses = await queryOne<{ count: string }>("SELECT count(*)::text AS count FROM courses WHERE status = 'published'");
  const sales = await queryOne<{ count: string; revenue: string }>(
    `SELECT count(*)::text AS count, coalesce(sum(amount_minor), 0)::text AS revenue
     FROM orders WHERE status IN ('paid', 'partially_refunded')`,
  );
  const certificates = await queryOne<{ count: string }>(
    "SELECT count(*)::text AS count FROM certificates WHERE revoked_at IS NULL",
  );
  return {
    users: Number(users?.count ?? 0),
    activeStudents: Number(students?.count ?? 0),
    publishedCourses: Number(courses?.count ?? 0),
    paidOrders: Number(sales?.count ?? 0),
    revenueMinor: Number(sales?.revenue ?? 0),
    certificates: Number(certificates?.count ?? 0),
  };
}

export async function adminUsers(session: LiveSession) {
  if (!can(session, { action: "admin.open" }, Date.now())) return null;
  return query(
    `SELECT id, email, full_name, role, email_verified_at, disabled_at, created_at
     FROM users ORDER BY created_at DESC LIMIT 200`,
  );
}

export async function adminAudit(session: LiveSession) {
  if (!can(session, { action: "admin.open" }, Date.now())) return null;
  return query(
    `SELECT a.id, a.action, a.created_at, a.metadata, u.email
     FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_id
     ORDER BY a.created_at DESC LIMIT 200`,
  );
}

export async function adminSecurity(session: LiveSession) {
  if (!can(session, { action: "admin.open" }, Date.now())) return null;
  return query(
    `SELECT e.id, e.event_type, e.severity, e.created_at, u.email
     FROM security_events e LEFT JOIN users u ON u.id = e.user_id
     ORDER BY e.created_at DESC LIMIT 200`,
  );
}

export async function changeRole(session: LiveSession, input: unknown) {
  if (!input || typeof input !== "object") return { error: "invalid" as const };
  const data = input as Record<string, unknown>;
  const role = asRole(data.role);
  const userId = typeof data.userId === "string" ? data.userId : "";
  const password = typeof data.password === "string" ? data.password : "";
  if (!role || !userId || !password) return { error: "invalid" as const };
  if (session.role !== "owner" && session.role !== "super_admin") return { error: "forbidden" as const };
  if (!can(session, { action: "admin.open" }, Date.now())) return { error: "forbidden" as const };
  if (role === "owner") return { error: "forbidden" as const };
  const actor = await queryOne<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [session.userId]);
  if (!actor || !(await verifyPassword(actor.password_hash, password))) return { error: "reauth" as const };
  const confirmed = { ...session, reauthenticatedUntil: Date.now() + 5 * 60 * 1000 };
  if (role === "super_admin" && !can(confirmed, { action: "super_admin.assign" }, Date.now())) {
    return { error: "forbidden" as const };
  }
  const target = await queryOne<{ id: string; role: string }>("SELECT id, role FROM users WHERE id = $1", [userId]);
  if (!target || target.role === "owner") return { error: "forbidden" as const };
  if (target.role === "super_admin" && session.role !== "owner") return { error: "forbidden" as const };
  await query("UPDATE users SET role = $2, updated_at = now() WHERE id = $1", [userId, role]);
  await query("UPDATE sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL", [userId]);
  await audit("role.change", session.userId, { userId, role });
  await security(userId, "role.change", "warning");
  return { ok: true as const };
}

export async function setDisabled(session: LiveSession, input: unknown) {
  if (!can(session, { action: "admin.open" }, Date.now())) return { error: "forbidden" as const };
  if (!input || typeof input !== "object") return { error: "invalid" as const };
  const data = input as Record<string, unknown>;
  const userId = typeof data.userId === "string" ? data.userId : "";
  const password = typeof data.password === "string" ? data.password : "";
  const disabled = data.disabled === true;
  const actor = await queryOne<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [session.userId]);
  if (!actor || !(await verifyPassword(actor.password_hash, password))) return { error: "reauth" as const };
  const target = await queryOne<{ role: string }>("SELECT role FROM users WHERE id = $1", [userId]);
  if (!target || target.role === "owner" || userId === session.userId) return { error: "forbidden" as const };
  await query(
    "UPDATE users SET disabled_at = CASE WHEN $2 THEN now() ELSE NULL END, updated_at = now() WHERE id = $1",
    [userId, disabled],
  );
  if (disabled) await query("UPDATE sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL", [userId]);
  await audit(disabled ? "user.disable" : "user.enable", session.userId, { userId });
  return { ok: true as const };
}
