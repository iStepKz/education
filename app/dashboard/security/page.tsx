import { redirect } from "next/navigation";
import { requireLmsFlag } from "../../account/gate";
import { SecurityPanel } from "./SecurityPanel";
import { listSessions, sessionAllowsApp } from "@/lib/auth/service";
import { currentSession } from "@/lib/auth/session";
import { requiresMfa } from "@/lib/lms/access";

export default async function SecurityPage() {
  if (!requireLmsFlag()) return null;
  const session = await currentSession();
  if (!session) redirect("/login");
  const sessions = sessionAllowsApp(session) ? await listSessions(session) : [];
  return (
    <SecurityPanel
      needsSetup={requiresMfa(session.role) && !session.account.totpEnabled}
      canManage={sessionAllowsApp(session)}
      sessions={sessions.map(item => ({
        id: item.id,
        userAgent: item.user_agent ?? "",
        current: Boolean(item.current),
      }))}
    />
  );
}
