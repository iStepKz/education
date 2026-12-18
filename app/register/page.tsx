import { notFound } from "next/navigation";
import { AuthForm } from "../account/AuthForm";
import { requireLmsFlag } from "../account/gate";
import { features } from "@/lib/features";
import { accountCopy } from "@/lib/i18n/account";
import { getLocale } from "@/lib/i18n/get-locale";

export default async function RegisterPage() {
  const ready = requireLmsFlag();
  if (!features().registration) notFound();
  if (!ready) {
    const t = accountCopy[await getLocale()];
    return <main className="px-4 py-28"><p>{t.unavailable}</p></main>;
  }
  return <AuthForm mode="register" />;
}
