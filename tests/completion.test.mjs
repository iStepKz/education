import assert from "node:assert/strict";
import test from "node:test";
import { canIssueCertificate, publicVerification } from "../lib/lms/completion.ts";

const rules = {
  courseId: "course", requiredLessonIds: ["one", "two"], minWatchPercent: 80,
  test: { minScorePercent: 70 }, requiredHomeworkIds: ["project"], requireInstructorApproval: true,
};
const progress = {
  courseId: "course", studentId: "learner", completedLessonIds: ["two", "one", "extra"],
  watchedPercent: 80, testCompleted: true, scorePercent: 70, completedHomeworkIds: ["project"],
  instructorApproved: true,
};

test("issuance checks all mandatory conditions for the same course, thresholds inclusive", () => {
  assert.ok(canIssueCertificate(rules, progress));
  for (const patch of [
    { courseId: "other" }, { studentId: "" }, { completedLessonIds: ["one", "one", "extra"] },
    { watchedPercent: 79.999 }, { testCompleted: false }, { scorePercent: 69.999 },
    { scorePercent: null }, { completedHomeworkIds: ["other"] }, { instructorApproved: false },
  ]) {
    assert.equal(canIssueCertificate(rules, { ...progress, ...patch }), false);
  }
});

test("disabled criteria are optional, but an empty policy cannot issue certificates", () => {
  const optional = {
    ...rules, requiredLessonIds: [], minWatchPercent: null, test: null,
    requiredHomeworkIds: [], requireInstructorApproval: false,
  };
  const incomplete = {
    ...progress, completedLessonIds: [], watchedPercent: 0, testCompleted: false,
    scorePercent: null, completedHomeworkIds: [], instructorApproved: false,
  };
  assert.equal(canIssueCertificate(optional, incomplete), false);
  assert.equal(canIssueCertificate({ ...optional, minWatchPercent: 0 }, incomplete), false);
  const testOnly = { ...optional, test: { minScorePercent: null } };
  assert.equal(canIssueCertificate(testOnly, incomplete), false);
  assert.ok(canIssueCertificate(testOnly, { ...incomplete, testCompleted: true }));
  assert.ok(canIssueCertificate({ ...optional, requireInstructorApproval: true }, {
    ...incomplete, instructorApproved: true,
  }));
});

test("invalid percentages and incomplete policies fail closed", () => {
  for (const value of [-1, 101, NaN, Infinity, "80", undefined]) {
    assert.equal(canIssueCertificate({ ...rules, minWatchPercent: value }, progress), false);
    assert.equal(canIssueCertificate({ ...rules, test: { minScorePercent: value } }, progress), false);
    assert.equal(canIssueCertificate(rules, { ...progress, watchedPercent: value }), false);
    assert.equal(canIssueCertificate(rules, { ...progress, scorePercent: value }), false);
  }
  assert.equal(canIssueCertificate({ ...rules, test: undefined }, progress), false);
  assert.equal(canIssueCertificate({ ...rules, requiredLessonIds: [""] }, progress), false);
  assert.equal(canIssueCertificate(rules, { ...progress, completedHomeworkIds: "project" }), false);
});

const publicFields = {
  registrationNumber: "ISTEP-2026-000001", program: "AI", hours: 12,
  issuedOn: "2026-12-17", organization: "iStep",
};
const record = {
  ...publicFields, revokedAt: null, fullName: "Тест Тестов", publishName: true,
  email: "private@example.test", phone: "private", studentId: "learner", qrToken: "private",
  signature: "private", storageKey: "private",
};

test("verification uses an explicit allowlist and requires opt-in to show the name", () => {
  assert.deepEqual(publicVerification(record), { status: "valid", ...publicFields, fullName: record.fullName });
  for (const publishName of [false, undefined, "true"]) {
    assert.deepEqual(publicVerification({ ...record, publishName }), { status: "valid", ...publicFields });
  }
  assert.deepEqual(publicVerification({ ...record, organization: { email: "private" } }), { status: "not_found" });
});

test("revoked and missing records are distinct and do not expose personal data", () => {
  for (const revokedAt of [0, 1_800_000_000_000]) {
    assert.deepEqual(publicVerification({ ...record, revokedAt }), {
      status: "revoked", registrationNumber: record.registrationNumber,
    });
  }
  assert.deepEqual(publicVerification(null), { status: "not_found" });
  assert.deepEqual(publicVerification({ ...record, revokedAt: undefined }), { status: "not_found" });
});
