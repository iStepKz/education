import { redirect } from "next/navigation";
import { AdminApp } from "./AdminApp";
import { requireLmsFlag } from "../account/gate";
import { adminAudit, adminOverview, adminSecurity, adminUsers, sessionAllowsApp } from "@/lib/auth/service";
import { currentSession } from "@/lib/auth/session";
import { can, requiresMfa } from "@/lib/lms/access";

export default async function AdminPage() {
  if (!requireLmsFlag()) return null;
  const session = await currentSession();
  if (!session) redirect("/login");
  if (requiresMfa(session.role) && !session.account.totpEnabled) redirect("/dashboard/security");
  if (!sessionAllowsApp(session)) redirect("/login/mfa");
  if (!can(session, { action: "admin.open" }, session.expiresAt - 1)) redirect("/dashboard");
  const [overview, users, audit, security] = await Promise.all([
    adminOverview(session),
    adminUsers(session),
    adminAudit(session),
    adminSecurity(session),
  ]);
  if (!overview || !users || !audit || !security) redirect("/dashboard");
  return (
    <AdminApp
      overview={overview}
      users={users as { id: string; email: string; full_name: string; role: string; disabled_at: string | null }[]}
      audit={audit as { id: string; action: string; email: string | null; created_at: string }[]}
      security={security as { id: string; event_type: string; severity: string; email: string | null }[]}
    />
  );
}
