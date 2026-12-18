import { AuthForm } from "../account/AuthForm";
import { requireLmsFlag } from "../account/gate";

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  if (!requireLmsFlag()) return null;
  const { token } = await searchParams;
  return <AuthForm mode="verify" token={token ?? ""} />;
}
