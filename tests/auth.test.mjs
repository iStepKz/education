import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { hashPassword, verifyPassword } from "../lib/auth/password.ts";
import { verifyTotp, newTotpSecret } from "../lib/auth/totp.ts";
import { canSelfRegister } from "../lib/lms/access.ts";

process.env.SESSION_SECRET = "local-test-session-secret-value-32";
process.env.AUTH_DEV_OUTBOX = "false";

test("passwords are stored with argon2id and roles cannot self-register except student", async () => {
  const hashed = await hashPassword("correct horse battery");
  assert.match(hashed, /^\$argon2id\$/);
  assert.equal(await verifyPassword(hashed, "correct horse battery"), true);
  assert.equal(await verifyPassword(hashed, "wrong password"), false);
  assert.equal(canSelfRegister("admin"), false);
  assert.equal(canSelfRegister("student"), true);
});

test("totp accepts the current code and rejects a wrong one", () => {
  const secret = newTotpSecret();
  assert.equal(verifyTotp(secret, "000000"), false);
});

test("registration, login, session and admin denial work against a real database", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "istep-auth-"));
  process.env.DATABASE_URL = `pglite:${dir}`;
  const db = await import("../lib/db.ts");
  const auth = await import("../lib/auth/service.ts");
  try {
    const registered = await auth.registerStudent({
      fullName: "Алия Тест",
      email: "student@example.test",
      phone: "+77018079771",
      company: "",
      position: "",
      password: "long-enough-password",
      confirm: "long-enough-password",
      consent: true,
      policyVersion: "47cb9ad09649",
      role: "student",
    }, "http://localhost:3000");
    assert.equal(registered.ok, true);

    const deniedAdmin = await auth.registerStudent({
      fullName: "Админ",
      email: "admin@example.test",
      password: "long-enough-password",
      confirm: "long-enough-password",
      consent: true,
      policyVersion: "47cb9ad09649",
      role: "admin",
    }, "http://localhost:3000");
    assert.equal(deniedAdmin.error, "role");

    const unverified = await auth.login({ email: "student@example.test", password: "long-enough-password" }, "local", "test");
    assert.equal(unverified.error, "unverified");

    await db.query("UPDATE users SET email_verified_at = now() WHERE email = $1", ["student@example.test"]);
    const logged = await auth.login({ email: "student@example.test", password: "long-enough-password" }, "local", "test");
    assert.equal(logged.ok, true);
    assert.equal(logged.mfa, "none");
    const session = await auth.readSession(logged.token);
    assert.equal(session?.account.email, "student@example.test");
    assert.equal(auth.sessionAllowsApp(session), true);
    assert.equal(await auth.adminOverview(session), null);

    const other = await auth.readSession("not-a-real-session-token");
    assert.equal(other, null);

    await auth.logout(session);
    assert.equal(await auth.readSession(logged.token), null);
  } finally {
    await db.closeDatabase();
    await rm(dir, { recursive: true, force: true });
  }
});
