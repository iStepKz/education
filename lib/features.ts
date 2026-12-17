import "server-only";

// Private features default to off. A flag never substitutes for authorization.
export function features() {
  return {
    lms: process.env.LMS_ENABLED === "true",
    registration: process.env.REGISTRATION_ENABLED === "true",
    onlineCourses: process.env.ONLINE_COURSES_ENABLED === "true",
    payments: process.env.PAYMENTS_ENABLED === "true",
    certificates: process.env.CERTIFICATES_ENABLED === "true",
    corporate: process.env.CORPORATE_ACCOUNTS_ENABLED === "true",
    crm: process.env.CRM_ENABLED === "true",
    demos: process.env.AI_DEMOS_ENABLED !== "false",
    diagnostics: process.env.DIAGNOSTICS_ENABLED !== "false",
  };
}
