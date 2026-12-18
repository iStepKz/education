"use client";

import Link from "next/link";
import { useState } from "react";
import { accountCopy } from "@/lib/i18n/account";
import { useI18n } from "../components/LocaleProvider";
import { fieldClassName } from "../components/ui/Form";
import styles from "../account/account.module.css";

type UserRow = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  disabled_at: string | null;
};

const assignableRoles = ["student", "author", "instructor", "curator", "admin", "company_manager", "sales_manager", "partner", "super_admin"] as const;

function tenge(minor: number) {
  return `${(minor / 100).toLocaleString("ru-RU")} ₸`;
}

export function AdminApp({
  overview,
  users,
  audit,
  security,
}: {
  overview: Record<string, number>;
  users: UserRow[];
  audit: { id: string; action: string; email: string | null; created_at: string }[];
  security: { id: string; event_type: string; severity: string; email: string | null }[];
}) {
  const { locale } = useI18n();
  const t = accountCopy[locale];
  const [note, setNote] = useState("");
  const paidOrders = overview.paidOrders ?? 0;
  const revenueMinor = overview.revenueMinor ?? 0;
  const averageMinor = paidOrders > 0 ? Math.round(revenueMinor / paidOrders) : 0;

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  async function update(event: React.FormEvent<HTMLFormElement>, userId: string) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        role: form.get("role"),
        password: form.get("password"),
        action: form.get("action"),
        disabled: form.get("action") === "disable",
      }),
    });
    setNote(response.ok ? t.saveProfile : t.invalid);
    if (response.ok) window.location.reload();
  }

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <nav className={styles.nav}>
          <Link href="/">{t.home}</Link>
          <Link href="/dashboard">{t.cabinet}</Link>
          <Link href="/admin" aria-current="page">{t.overview}</Link>
          <button type="button" onClick={logout}>{t.logout}</button>
        </nav>
        <section className={styles.panel}>
          <h1>{t.admin}</h1>
          <p className={styles.muted}>{t.laterModules}</p>
          <div className={styles.stats}>
            <div><strong>{overview.users}</strong><p>{t.users}</p></div>
            <div><strong>{overview.activeStudents}</strong><p>{t.activeStudents}</p></div>
            <div><strong>{overview.publishedCourses}</strong><p>{t.publishedCourses}</p></div>
            <div><strong>{paidOrders}</strong><p>{t.sales}</p></div>
            <div><strong>{tenge(revenueMinor)}</strong><p>{t.revenue}</p></div>
            <div><strong>{tenge(averageMinor)}</strong><p>{t.averageCheck}</p></div>
            <div><strong>{overview.certificates}</strong><p>{t.issuedCertificates}</p></div>
          </div>
          <h2>{t.users}</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>{t.email}</th><th>{t.role}</th><th>{t.settings}</th></tr></thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.full_name}<br />{user.email}</td>
                    <td>{user.role}{user.disabled_at ? " · off" : ""}</td>
                    <td>
                      {user.role === "owner" ? (
                        <p className={styles.muted}>{t.protectedAccount}</p>
                      ) : (
                        <div className={styles.grid}>
                          <form className={styles.grid} onSubmit={event => update(event, user.id)}>
                            <select className={fieldClassName} name="role" defaultValue={user.role}>
                              {assignableRoles.map(role => (
                                <option key={role}>{role}</option>
                              ))}
                            </select>
                            <input type="hidden" name="action" value="role" />
                            <input className={fieldClassName} name="password" type="password" placeholder={t.reauth} required />
                            <button type="submit">{t.saveProfile}</button>
                          </form>
                          <form className={styles.grid} onSubmit={event => update(event, user.id)}>
                            <input type="hidden" name="action" value={user.disabled_at ? "enable" : "disable"} />
                            <input className={fieldClassName} name="password" type="password" placeholder={t.reauth} required />
                            <button type="submit">{user.disabled_at ? t.enable : t.disable}</button>
                          </form>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {note && <p>{note}</p>}
          <h2>{t.audit}</h2>
          <ul>{audit.map(row => <li key={row.id}>{row.action} · {row.email ?? "—"}</li>)}</ul>
          <h2>{t.security}</h2>
          <ul>{security.map(row => <li key={row.id}>{row.event_type} · {row.severity} · {row.email ?? "—"}</li>)}</ul>
        </section>
      </div>
    </main>
  );
}
