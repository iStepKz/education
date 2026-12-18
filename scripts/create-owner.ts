import { hashPassword } from "../lib/auth/password";
import { closeDatabase, query, queryOne } from "../lib/db";

async function main() {
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase() ?? "";
  const password = process.env.OWNER_PASSWORD ?? "";
  const fullName = process.env.OWNER_NAME?.trim() || "Владелец iStep";

  if (!email || !password || password.length < 12) {
    console.error("Set OWNER_EMAIL and OWNER_PASSWORD with at least 12 characters.");
    process.exit(1);
  }

  const existing = await queryOne("SELECT id FROM users WHERE role = 'owner'");
  if (existing) {
    console.error("An owner already exists.");
    await closeDatabase();
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);
  await query(
    `INSERT INTO users (email, full_name, password_hash, role, email_verified_at)
     VALUES ($1, $2, $3, 'owner', now())`,
    [email, fullName, passwordHash],
  );
  await query(
    "INSERT INTO audit_logs (action, metadata) VALUES ('owner.create', $1::jsonb)",
    [JSON.stringify({ email })],
  );
  console.log(`Owner created for ${email}.`);
  await closeDatabase();
}

main().catch(async error => {
  console.error(error instanceof Error ? error.message : "owner_create_failed");
  await closeDatabase();
  process.exit(1);
});
