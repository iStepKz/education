import assert from "node:assert/strict";
import test from "node:test";
import { can, canSelfRegister, hasValidSession, requiresMfa } from "../lib/lms/access.ts";

const roles = [
  "owner", "super_admin", "admin", "author", "instructor", "curator", "student",
  "company_manager", "sales_manager", "partner",
];
const now = 1_800_000_000_000;
const session = role => ({
  userId: "u", role, organizationId: "org", expiresAt: now + 60_000, revokedAt: null,
  mfaVerified: role !== "student", reauthenticatedUntil: now + 1000,
});
const student = session("student");
const grant = {
  studentId: "u", courseId: "c", expiresAt: now + 1, revokedAt: null,
  source: "purchase", paymentStatus: "paid", paymentVerified: true,
};
const course = { action: "course.read", courseId: "c", grant };
const material = { ...course, action: "material.read", unlocked: true };

test("only students can self-register or use a session without MFA", () => {
  for (const role of roles) {
    assert.equal(canSelfRegister(role), role === "student");
    assert.equal(requiresMfa(role), role !== "student");
    assert.ok(hasValidSession(session(role), now));
    assert.equal(hasValidSession({ ...session(role), mfaVerified: false }, now), role === "student");
  }
  for (const role of ["root", "constructor", "__proto__", null]) {
    assert.equal(canSelfRegister(role), false);
    assert.equal(hasValidSession(session(role), now), false);
  }
});

test("closed files require a live session, matching grant and unlocked lesson", () => {
  assert.ok(can(student, material, now));
  for (const invalid of [null, { ...student, expiresAt: now }, { ...student, revokedAt: 0 },
    { ...student, expiresAt: Infinity }, { ...student, userId: " " }]) {
    assert.equal(can(invalid, material, now), false);
  }
  assert.equal(can(student, material, NaN), false);
  assert.equal(can(student, { ...material, unlocked: false }, now), false);
  assert.equal(can(student, { ...material, courseId: "other" }, now), false);
  assert.equal(can(student, { action: "unknown" }, now), false);
});

test("a purchase needs server-confirmed payment and a current personal course grant", () => {
  for (const request of [course, material]) {
    assert.ok(can(student, request, now));
    assert.equal(can(student, { ...request, grant: null }, now), false);
    for (const patch of [
      { studentId: "other" }, { courseId: "other" }, { expiresAt: now }, { revokedAt: now },
      { paymentVerified: false }, { paymentVerified: "true" }, { source: "unknown" },
      ...["pending", "cancelled", "failed", "refunded", "partially_refunded"].map(paymentStatus => ({ paymentStatus })),
    ]) {
      assert.equal(can(student, { ...request, grant: { ...grant, ...patch } }, now), false);
    }
  }
});

test("only an issued invitation or a license in the learner's organization substitutes for payment", () => {
  const invitation = { source: "invitation", courseId: "c", studentId: "u", expiresAt: null, revokedAt: null };
  const license = { ...invitation, source: "license", organizationId: "org" };
  assert.ok(can(student, { ...course, grant: invitation }, now));
  assert.ok(can(student, { ...course, grant: license }, now));
  assert.equal(can(student, { ...course, grant: { ...license, organizationId: "other" } }, now), false);
});

test("own certificates survive grant expiry but not session expiry; revoked documents cannot be downloaded", () => {
  const later = now + 2;
  assert.equal(can(student, course, later), false);
  for (const action of ["certificate.read", "certificate.download"]) {
    const request = { action, studentId: "u", revokedAt: null };
    assert.ok(can(student, request, later));
    assert.equal(can(student, { ...request, studentId: "other" }, later), false);
    assert.equal(can(student, request, student.expiresAt), false);
    assert.equal(can({ ...student, revokedAt: now }, request, later), false);
    assert.equal(can(student, { ...request, revokedAt: now }, later), action === "certificate.read");
  }
});

test("company resources and employee certificates cannot cross organization boundaries", () => {
  const manager = session("company_manager");
  for (const action of ["employees.manage", "reports.read", "employeeCertificate.download"]) {
    const request = { action, organizationId: "org", employeeOrganizationId: "org", revokedAt: null };
    assert.ok(can(manager, request, now));
    assert.equal(can(student, request, now), false);
    assert.equal(can(manager, { ...request, organizationId: "other" }, now), false);
    for (const organizationId of [null, undefined, " "]) {
      assert.equal(can({ ...manager, organizationId }, { ...request, organizationId }, now), false);
    }
    if (action === "employeeCertificate.download") {
      assert.equal(can(manager, { ...request, employeeOrganizationId: "other" }, now), false);
      assert.equal(can(manager, { ...request, revokedAt: now }, now), false);
    }
  }
});

test("teaching and sales staff can access only their assignments", () => {
  for (const [role, action, field] of [
    ["author", "course.edit", "authorId"], ["instructor", "submission.grade", "instructorId"],
    ["instructor", "completion.approve", "instructorId"], ["curator", "progress.read", "curatorId"],
    ["sales_manager", "client.read", "managerId"],
  ]) {
    for (const candidate of roles) {
      assert.equal(can(session(candidate), { action, [field]: "u" }, now), candidate === role);
    }
    assert.equal(can(session(role), { action, [field]: "other" }, now), false);
    assert.equal(can(session(role), { action }, now), false);
  }
});

test("partners see only explicitly assigned leads, not client records or lists", () => {
  const partner = session("partner");
  assert.ok(can(partner, { action: "lead.read", allowedPartnerIds: ["u"] }, now));
  for (const allowedPartnerIds of [[], ["other"], "u", null]) {
    assert.equal(can(partner, { action: "lead.read", allowedPartnerIds }, now), false);
  }
  assert.equal(can(partner, { action: "clients.list" }, now), false);
  assert.equal(can(partner, { action: "client.read", managerId: "u" }, now), false);
});

test("administrative roles are distinct; only a reauthenticated owner can perform critical actions", () => {
  for (const role of roles) {
    const actor = session(role);
    assert.equal(can(actor, { action: "admin.open" }, now), ["owner", "super_admin", "admin"].includes(role));
    assert.equal(can(actor, { action: "audit.read" }, now), ["owner", "super_admin"].includes(role));
    for (const action of ["super_admin.assign", "settings.critical", "finance.delegate", "clients.export", "ownership.transfer"]) {
      assert.equal(can(actor, { action }, now), role === "owner");
      assert.equal(can(actor, { action }, actor.reauthenticatedUntil), false);
      assert.equal(can({ ...actor, mfaVerified: false }, { action }, now), false);
    }
  }
});
