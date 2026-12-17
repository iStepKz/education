import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

const sql = await readFile(new URL("../db/migrations/001_foundation.sql", import.meta.url), "utf8");

test("foundation schema applies to an empty isolated database", async () => {
  const db = new PGlite();
  try {
    await db.exec(sql);
    const roles = await db.query("SELECT code FROM roles ORDER BY code");
    assert.deepEqual(roles.rows.map(row => row.code), [
      "admin", "author", "company_manager", "curator", "instructor",
      "owner", "partner", "sales_manager", "student", "super_admin",
    ]);
    const ownerOnly = await db.query(
      "SELECT permission FROM role_permissions WHERE owner_only ORDER BY permission",
    );
    assert.deepEqual(ownerOnly.rows.map(row => row.permission), [
      "clients.authorize_full_export",
      "finance.delegate",
      "ownership.transfer",
      "settings.critical",
      "super_admin.assign",
    ]);
    const nonOwner = await db.query(
      "SELECT role FROM role_permissions WHERE owner_only AND role <> 'owner'",
    );
    assert.equal(nonOwner.rows.length, 0);
    const tables = await db.query(`
      SELECT tablename FROM pg_tables
      WHERE schemaname = 'public'
      ORDER BY tablename
    `);
    for (const name of [
      "users", "sessions", "certificates", "orders", "payments", "enrollments",
      "organizations", "leads", "deals", "audit_logs", "security_events", "consents",
    ]) {
      assert.ok(tables.rows.some(row => row.tablename === name), name);
    }
  } finally {
    await db.close();
  }
});
