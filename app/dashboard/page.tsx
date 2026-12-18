import { redirect } from "next/navigation";
import { requireLmsFlag } from "../account/gate";
import { DashboardApp } from "./DashboardApp";
import { sessionAllowsApp, studentOverview } from "@/lib/auth/service";
import { currentSession } from "@/lib/auth/session";
import { can, requiresMfa } from "@/lib/lms/access";
import { accountCopy } from "@/lib/i18n/account";
import { getLocale } from "@/lib/i18n/get-locale";

export default async function DashboardPage() {
  if (!requireLmsFlag()) {
    const t = accountCopy[await getLocale()];
    return <main className="px-4 py-28"><p>{t.unavailable}</p></main>;
  }
  const session = await currentSession();
  if (!session) redirect("/login");
  if (requiresMfa(session.role) && !session.account.totpEnabled) redirect("/dashboard/security");
  if (!sessionAllowsApp(session)) redirect("/login/mfa");
  const overview = await studentOverview(session);
  return (
    <DashboardApp
      admin={can(session, { action: "admin.open" }, session.expiresAt - 1)}
      overview={{
        account: session.account,
        courses: overview.courses as { slug: string; title: string }[],
        certificates: overview.certificates as { registration_number: string; course_name: string }[],
        notifications: overview.notifications as { id: string; body: string }[],
        completedLessons: overview.completedLessons,
      }}
    />
  );
}
