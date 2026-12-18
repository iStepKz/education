"use client";

import Link from "next/link";
import { useState } from "react";
import { accountCopy } from "@/lib/i18n/account";
import { useI18n } from "../components/LocaleProvider";
import { fieldClassName } from "../components/ui/Form";
import styles from "../account/account.module.css";

type Overview = {
  account: { fullName: string; email: string; phone: string; company: string; position: string; role: string };
  courses: { slug: string; title: string }[];
  certificates: { registration_number: string; course_name: string }[];
  notifications: { id: string; body: string }[];
  completedLessons: number;
};

const sections = ["home", "myCourses", "catalog", "continue", "homework", "tests", "materials", "certificates", "favorites", "purchases", "notifications", "support", "settings"] as const;

export function DashboardApp({ overview, admin }: { overview: Overview; admin: boolean }) {
  const { locale } = useI18n();
  const t = accountCopy[locale];
  const [section, setSection] = useState<(typeof sections)[number]>("home");
  const [note, setNote] = useState("");

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form.entries())),
    });
    setNote(response.ok ? t.saveProfile : t.invalid);
  }

  async function savePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/account/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form.entries())),
    });
    setNote(response.ok ? t.changePassword : t.invalid);
  }

  async function savePhoto(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/account/avatar", { method: "POST", body: new FormData(event.currentTarget) });
    setNote(response.ok ? t.upload : t.invalid);
  }

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <nav className={styles.nav} aria-label={t.cabinet}>
          <Link href="/">{t.home}</Link>
          {sections.map(id => (
            <button key={id} type="button" aria-current={section === id ? "page" : undefined} onClick={() => setSection(id)}>
              {t[id]}
            </button>
          ))}
          <Link href="/dashboard/security">{t.security}</Link>
          {admin && <Link href="/admin">{t.admin}</Link>}
          <button type="button" onClick={logout}>{t.logout}</button>
        </nav>
        <section className={styles.panel}>
          {section === "home" && (
            <>
              <h1>{t.hello}, {overview.account.fullName}</h1>
              <p className={styles.muted}>{overview.account.email}</p>
              <div className={styles.stats}>
                <div><strong>{overview.courses.length}</strong><p>{t.myCourses}</p></div>
                <div><strong>{overview.completedLessons}</strong><p>{t.completedLessons}</p></div>
                <div><strong>{overview.certificates.length}</strong><p>{t.certificates}</p></div>
              </div>
              <p>{t.laterModules}</p>
            </>
          )}
          {section === "myCourses" && <Empty title={t.myCourses} text={overview.courses.length ? overview.courses.map(course => course.title).join(", ") : t.emptyCourses} />}
          {section === "continue" && <Empty title={t.continue} text={t.emptyContinue} />}
          {section === "certificates" && <Empty title={t.certificates} text={overview.certificates.length ? overview.certificates.map(item => item.registration_number).join(", ") : t.emptyCertificates} />}
          {section === "purchases" && <Empty title={t.purchases} text={t.emptyPurchases} />}
          {section === "notifications" && <Empty title={t.notifications} text={overview.notifications.length ? overview.notifications.map(item => item.body).join(" ") : t.emptyNotifications} />}
          {section === "support" && <Empty title={t.support} text={t.supportText} />}
          {(section === "catalog" || section === "homework" || section === "tests" || section === "materials" || section === "favorites") && (
            <Empty title={t[section]} text={t.emptyLater} />
          )}
          {section === "settings" && (
            <div className={styles.grid}>
              <h1>{t.settings}</h1>
              <form className={styles.grid} onSubmit={saveProfile}>
                <label>{t.fullName}<input className={fieldClassName} name="fullName" defaultValue={overview.account.fullName} required /></label>
                <label>{t.phone}<input className={fieldClassName} name="phone" defaultValue={overview.account.phone} /></label>
                <label>{t.company}<input className={fieldClassName} name="company" defaultValue={overview.account.company} /></label>
                <label>{t.position}<input className={fieldClassName} name="position" defaultValue={overview.account.position} /></label>
                <button type="submit">{t.saveProfile}</button>
              </form>
              <form className={styles.grid} onSubmit={savePassword}>
                <label>{t.currentPassword}<input className={fieldClassName} name="current" type="password" required /></label>
                <label>{t.password}<input className={fieldClassName} name="password" type="password" minLength={12} required /></label>
                <label>{t.confirm}<input className={fieldClassName} name="confirm" type="password" minLength={12} required /></label>
                <button type="submit">{t.changePassword}</button>
              </form>
              <form className={styles.grid} onSubmit={savePhoto}>
                <label>{t.photo}<input className={fieldClassName} name="file" type="file" accept="image/jpeg,image/png,image/webp" required /></label>
                <button type="submit">{t.upload}</button>
              </form>
              {note && <p role="status">{note}</p>}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <>
      <h1>{title}</h1>
      <p>{text}</p>
    </>
  );
}
