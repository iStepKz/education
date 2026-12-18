"use client";

import Link from "next/link";
import { useState } from "react";
import { accountCopy } from "@/lib/i18n/account";
import { useI18n } from "../../components/LocaleProvider";
import { fieldClassName } from "../../components/ui/Form";
import styles from "../../account/account.module.css";

export function SecurityPanel({
  needsSetup,
  canManage,
  sessions,
}: {
  needsSetup: boolean;
  canManage: boolean;
  sessions: { id: string; userAgent: string; current: boolean }[];
}) {
  const { locale } = useI18n();
  const t = accountCopy[locale];
  const [secret, setSecret] = useState("");
  const [uri, setUri] = useState("");
  const [recovery, setRecovery] = useState<string[]>([]);
  const [error, setError] = useState("");

  async function start() {
    const response = await fetch("/api/account/mfa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start" }),
    });
    const data = await response.json() as { secret?: string; uri?: string };
    if (!response.ok || !data.secret) {
      setError(t.invalid);
      return;
    }
    setSecret(data.secret);
    setUri(data.uri ?? "");
  }

  async function confirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code") ?? "");
    const response = await fetch("/api/account/mfa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const data = await response.json() as { recovery?: string[] };
    if (!response.ok) {
      setError(t.invalid);
      return;
    }
    setRecovery(data.recovery ?? []);
  }

  async function revoke(sessionId: string) {
    await fetch("/api/account/sessions", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    });
    window.location.reload();
  }

  return (
    <main className={styles.page}>
      <section className={`${styles.card} ${styles.grid}`} style={{ maxWidth: "40rem" }}>
        <p><Link href="/">{t.home}</Link></p>
        <h1>{t.security}</h1>
        {needsSetup && <p>{t.setupMfa}</p>}
        {needsSetup && !secret && <button type="button" onClick={start}>{t.setupMfa}</button>}
        {secret && (
          <form className={styles.grid} onSubmit={confirm}>
            <p>{t.mfaSecret}: <code>{secret}</code></p>
            <p className={styles.muted}>{uri}</p>
            <label>{t.mfaCode}<input className={fieldClassName} name="code" required /></label>
            <button type="submit">{t.mfaAction}</button>
          </form>
        )}
        {recovery.length > 0 && (
          <div>
            <p>{t.recovery}</p>
            <ul>{recovery.map(code => <li key={code}>{code}</li>)}</ul>
            <Link href="/dashboard">{t.cabinet}</Link>
          </div>
        )}
        {canManage && (
          <div>
            <h2>{t.sessions}</h2>
            <ul>
              {sessions.map(item => (
                <li key={item.id}>
                  {item.current ? "● " : ""}{item.userAgent || item.id}{" "}
                  <button type="button" onClick={() => revoke(item.id)}>{t.revoke}</button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {error && <p className={styles.error}>{error}</p>}
        <Link href="/dashboard">{t.cabinet}</Link>
      </section>
    </main>
  );
}
