// Inputs come from the server's current session and resource records, never a request body.
// All timestamps are Unix milliseconds; null explicitly denotes no revocation / no end date.
const ownerOnly = [
  "super_admin.assign", "settings.critical", "finance.delegate", "clients.export", "ownership.transfer",
] as const;
const admin = ["admin.open", "course.manage", "certificate.manage"] as const;
const superAdmin = [...admin, "audit.read", "clients.list"] as const;

const permissions = {
  owner: [...superAdmin, ...ownerOnly],
  super_admin: superAdmin,
  admin,
  author: ["course.edit"],
  instructor: ["submission.grade", "completion.approve"],
  curator: ["progress.read"],
  student: ["course.read", "material.read", "certificate.read", "certificate.download"],
  company_manager: ["employees.manage", "reports.read", "employeeCertificate.download"],
  sales_manager: ["client.read"],
  partner: ["lead.read"],
} as const;

export type Role = keyof typeof permissions;
export type Action = (typeof permissions)[Role][number];
export type Session = {
  userId: string;
  role: Role;
  organizationId?: string | null;
  expiresAt: number;
  revokedAt: number | null;
  mfaVerified: boolean;
  reauthenticatedUntil?: number;
};

export type CourseGrant = {
  studentId: string;
  courseId: string;
  expiresAt: number | null;
  revokedAt: number | null;
} & (
  | { source: "purchase"; paymentStatus: "pending" | "paid" | "cancelled" | "failed" | "refunded" | "partially_refunded"; paymentVerified: boolean }
  | { source: "invitation" }
  | { source: "license"; organizationId: string }
);

export type AccessRequest =
  | { action: (typeof superAdmin)[number] | (typeof ownerOnly)[number] }
  | { action: "course.edit"; authorId: string }
  | { action: "submission.grade" | "completion.approve"; instructorId: string }
  | { action: "progress.read"; curatorId: string }
  | { action: "course.read"; courseId: string; grant: CourseGrant | null }
  | { action: "material.read"; courseId: string; grant: CourseGrant | null; unlocked: boolean }
  | { action: "certificate.read"; studentId: string }
  | { action: "certificate.download"; studentId: string; revokedAt: number | null }
  | { action: "employees.manage" | "reports.read"; organizationId: string }
  | { action: "employeeCertificate.download"; organizationId: string; employeeOrganizationId: string; revokedAt: number | null }
  | { action: "client.read"; managerId: string | null }
  | { action: "lead.read"; allowedPartnerIds: readonly string[] };

export function canSelfRegister(role: unknown): boolean {
  return role === "student";
}

export function requiresMfa(role: Role): boolean {
  return role !== "student";
}

function validId(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function unexpired(end: number | undefined, now: number): boolean {
  return typeof end === "number" && Number.isSafeInteger(end) && end > now;
}

export function hasValidSession(session: Session | null, now: number): boolean {
  return !!session && validId(session.userId) && typeof session.role === "string" &&
    Object.hasOwn(permissions, session.role) && Number.isSafeInteger(now) && now >= 0 &&
    session.revokedAt === null && unexpired(session.expiresAt, now) &&
    (!requiresMfa(session.role) || session.mfaVerified === true);
}

function sameOrganization(session: Session, organizationId: string): boolean {
  return validId(organizationId) && session.organizationId === organizationId;
}

function covers(session: Session, courseId: string, grant: CourseGrant | null, now: number): boolean {
  if (!grant || grant.studentId !== session.userId || !validId(courseId) || grant.courseId !== courseId ||
      grant.revokedAt !== null || !(grant.expiresAt === null || unexpired(grant.expiresAt, now))) return false;

  switch (grant.source) {
    case "purchase": return grant.paymentVerified === true && grant.paymentStatus === "paid";
    case "license": return sameOrganization(session, grant.organizationId);
    case "invitation": return true;
    default: return false;
  }
}

export function can(session: Session | null, request: AccessRequest, now: number): boolean {
  if (!session || !hasValidSession(session, now) || !request) return false;
  const allowed: readonly Action[] = permissions[session.role];
  if (!allowed.includes(request.action)) return false;

  switch (request.action) {
    case "course.edit": return request.authorId === session.userId;
    case "submission.grade":
    case "completion.approve": return request.instructorId === session.userId;
    case "progress.read": return request.curatorId === session.userId;
    case "course.read": return covers(session, request.courseId, request.grant, now);
    case "material.read":
      return request.unlocked === true && covers(session, request.courseId, request.grant, now);
    // Certificate ownership survives the end of the course grant.
    case "certificate.read": return request.studentId === session.userId;
    case "certificate.download": return request.studentId === session.userId && request.revokedAt === null;
    case "employees.manage":
    case "reports.read": return sameOrganization(session, request.organizationId);
    case "employeeCertificate.download":
      return request.revokedAt === null && sameOrganization(session, request.organizationId) &&
        request.employeeOrganizationId === request.organizationId;
    case "client.read": return request.managerId === session.userId;
    case "lead.read":
      return Array.isArray(request.allowedPartnerIds) && request.allowedPartnerIds.includes(session.userId);
    default:
      return superAdmin.some(action => action === request.action) ||
        (ownerOnly.some(action => action === request.action) && unexpired(session.reauthenticatedUntil, now));
  }
}
