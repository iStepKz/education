"use client";

import Link from "next/link";
import { useState } from "react";
import { accountCopy } from "@/lib/i18n/account";
import { policyUrl, policyVersion } from "@/lib/proposal/validation";
import { useI18n } from "../components/LocaleProvider";
import { fieldClassName } from "../components/ui/Form";
import styles from "./account.module.css";

type Mode = "login" | "register" | "forgot" | "reset" | "verify" | "mfa";

export function AuthForm({ mode, token = "" }: { mode: Mode; token?: string }) {
  const { locale } = useI18n();
  const t = accountCopy[locale];
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const payload: Record<string, unknown> = Object.fromEntries(form.entries());
    if (mode === "register") {
      payload.consent = form.get("consent") === "on";
      payload.policyVersion = policyVersion;
      payload.role = "student";
    }
    if (mode === "verify" || mode === "reset") payload.token = token || String(form.get("token") ?? "");
    const path = {
      login: "/api/auth/login",
      register: "/api/auth/register",
      forgot: "/api/auth/forgot",
      reset: "/api/auth/reset",
      verify: "/api/auth/verify",
      mfa: "/api/auth/mfa",
    }[mode];
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({})) as { error?: string; mail?: boolean; mfa?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error === "locked" ? t.locked : data.error === "unverified" ? t.unverified : t.invalid);
      return;
    }
    if (mode === "login") {
      window.location.href = data.mfa === "challenge" ? "/login/mfa" : data.mfa === "setup" ? "/dashboard/security" : "/dashboard";
      return;
    }
    if (mode === "mfa") {
      window.location.href = "/dashboard";
      return;
    }
    if (mode === "register") setMessage(data.mail ? t.mailLocal : `${t.registered} ${t.mailSent}`);
    if (mode === "forgot") setMessage(t.mailSent);
    if (mode === "verify") setMessage(t.verified);
    if (mode === "reset") setMessage(t.resetDone);
  }

  const title = {
    login: t.login,
    register: t.register,
    forgot: t.forgotTitle,
    reset: t.resetTitle,
    verify: t.verifyTitle,
    mfa: t.mfaTitle,
  }[mode];

  return (
    <main className={styles.page}>
      <form className={`${styles.card} ${styles.grid}`} onSubmit={onSubmit}>
        <p><Link href="/">{t.home}</Link></p>
        <h1>{title}</h1>
        {mode === "register" && <label>{t.fullName}<input className={fieldClassName} name="fullName" required maxLength={80} /></label>}
        {(mode === "login" || mode === "register" || mode === "forgot") && (
          <label>{t.email}<input className={fieldClassName} name="email" type="email" required maxLength={254} /></label>
        )}
        {mode === "register" && (
          <>
            <label>{t.phone}<input className={fieldClassName} name="phone" maxLength={30} /></label>
            <label>{t.company}<input className={fieldClassName} name="company" maxLength={120} /></label>
            <label>{t.position}<input className={fieldClassName} name="position" maxLength={80} /></label>
          </>
        )}
        {(mode === "login" || mode === "register" || mode === "reset") && (
          <label>{t.password}<input className={fieldClassName} name="password" type="password" required minLength={mode === "login" ? 1 : 12} maxLength={128} /></label>
        )}
        {(mode === "register" || mode === "reset") && (
          <label>{t.confirm}<input className={fieldClassName} name="confirm" type="password" required minLength={12} maxLength={128} /></label>
        )}
        {mode === "register" && (
          <label>
            <input name="consent" type="checkbox" required /> {t.consent}{" "}
            <a href={policyUrl}>{policyUrl}</a>
          </label>
        )}
        {mode === "mfa" && <label>{t.mfaCode}<input className={fieldClassName} name="code" required maxLength={16} /></label>}
        {mode === "verify" && !token && <label>Token<input className={fieldClassName} name="token" required /></label>}
        <button type="submit" disabled={pending}>
          {mode === "login" ? t.submitLogin : mode === "register" ? t.submitRegister : mode === "forgot" ? t.forgotAction : mode === "reset" ? t.resetAction : mode === "verify" ? t.verifyAction : t.mfaAction}
        </button>
        {error && <p className={styles.error} role="alert">{error}</p>}
        {message && <p className={styles.ok} role="status">{message}</p>}
        {mode === "login" && <p><Link href="/forgot-password">{t.forgot}</Link> · <Link href="/register">{t.noAccount}</Link></p>}
        {mode === "register" && <p><Link href="/login">{t.hasAccount}</Link></p>}
      </form>
    </main>
  );
}
