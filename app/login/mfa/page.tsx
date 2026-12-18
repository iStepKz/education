import { redirect } from "next/navigation";
import { AuthForm } from "../../account/AuthForm";
import { requireLmsFlag } from "../../account/gate";
import { currentSession } from "@/lib/auth/session";

export default async function MfaPage() {
  if (!requireLmsFlag()) return null;
  const session = await currentSession();
  if (!session) redirect("/login");
  return <AuthForm mode="mfa" />;
}
