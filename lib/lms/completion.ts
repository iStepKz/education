export type CompletionRules = {
  courseId: string;
  requiredLessonIds: readonly string[];
  minWatchPercent: number | null;
  test: { minScorePercent: number | null } | null;
  requiredHomeworkIds: readonly string[];
  requireInstructorApproval: boolean;
};

export type CourseProgress = {
  courseId: string;
  studentId: string;
  completedLessonIds: readonly string[];
  watchedPercent: number;
  testCompleted: boolean;
  scorePercent: number | null;
  completedHomeworkIds: readonly string[];
  instructorApproved: boolean;
};

function nonempty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function meets(actual: number | null, minimum: number | null): boolean {
  return minimum === null || (Number.isFinite(minimum) && minimum >= 0 &&
    actual !== null && Number.isFinite(actual) && actual >= minimum && actual <= 100);
}

function completed(required: readonly string[], done: readonly string[]): boolean {
  if (!Array.isArray(required) || !Array.isArray(done)) return false;
  const ids = new Set(done);
  return required.every(id => nonempty(id) && ids.has(id));
}

// Evaluate a single learner's server-side progress. Empty rules must not auto-issue.
export function canIssueCertificate(rules: CompletionRules, progress: CourseProgress): boolean {
  if (!rules || !progress || !nonempty(progress.studentId) || !nonempty(rules.courseId) ||
      rules.courseId !== progress.courseId || typeof rules.requireInstructorApproval !== "boolean" ||
      !completed(rules.requiredLessonIds, progress.completedLessonIds) ||
      !completed(rules.requiredHomeworkIds, progress.completedHomeworkIds) ||
      !meets(progress.watchedPercent, rules.minWatchPercent)) return false;

  if (rules.test !== null && (!rules.test || progress.testCompleted !== true ||
      !meets(progress.scorePercent, rules.test.minScorePercent))) return false;
  if (rules.requireInstructorApproval && progress.instructorApproved !== true) return false;

  return rules.requiredLessonIds.length > 0 || rules.requiredHomeworkIds.length > 0 ||
    (rules.minWatchPercent ?? 0) > 0 || rules.test !== null || rules.requireInstructorApproval;
}

export type CertificateRecord = {
  registrationNumber: string;
  fullName: string;
  publishName: boolean;
  program: string;
  hours: number;
  issuedOn: string;
  organization: string;
  revokedAt: number | null;
};

export type PublicVerification =
  | { status: "not_found" }
  | { status: "revoked"; registrationNumber: string }
  | { status: "valid"; registrationNumber: string; fullName?: string; program: string;
      hours: number; issuedOn: string; organization: string };

// Project one record found by the server; never expose the underlying row or QR token.
export function publicVerification(record: CertificateRecord | null): PublicVerification {
  if (!record || !nonempty(record.registrationNumber)) return { status: "not_found" };
  const { registrationNumber, fullName, program, hours, issuedOn, organization, revokedAt } = record;
  if (Number.isSafeInteger(revokedAt)) return { status: "revoked", registrationNumber };
  if (revokedAt !== null || !nonempty(program) || !Number.isFinite(hours) || hours <= 0 ||
      !nonempty(issuedOn) || !nonempty(organization)) return { status: "not_found" };
  return {
    status: "valid", registrationNumber, program, hours, issuedOn, organization,
    ...(record.publishName === true && nonempty(fullName) ? { fullName } : {}),
  };
}
