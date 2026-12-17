"use client";

import { useId, useRef, useState } from "react";
import { demoCopy, type DemoId } from "@/lib/i18n/demos";
import { useI18n } from "./LocaleProvider";
import { Container } from "./ui/Container";
import { Tabs } from "./ui/Tabs";
import { Crm, Dashboard } from "./demos/Sales";
import { Assistant, Hr, Legal, Mail } from "./demos/Assistants";
import { Accounting } from "./demos/Accounting";
import { Studio } from "./demos/Studio";
import s from "./demos/Demos.module.css";

const demos = {
  crm: Crm, legal: Legal, mail: Mail, hr: Hr, dashboard: Dashboard, accounting: Accounting, assistant: Assistant, video: Studio,
};

const paths: Record<DemoId, string> = {
  crm: "M3 5h18v14H3zM9 5v14m6-14v14M5.5 9h1m5 3h1m5-3h1",
  legal: "M12 3v17m-5 1h10M3 6h18M6 6l-4 9a5 5 0 0 0 8 0L6 6m12 0-4 9a5 5 0 0 0 8 0l-4-9",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
  hr: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0",
  dashboard: "M3 4v16h18M8 16v-5m5 5V5m5 11V8",
  accounting: "M6 3h9l5 5v13H6zM15 3v5h5M9 13h8M9 17h5",
  assistant: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  video: "M3 5h13v14H3zM16 10l6-4v12l-6-4",
};

function Icon({ path }: { path: string }) {
  return (
    <svg className={s.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function Showcase({ id, position }: { id: DemoId; position: number }) {
  const { locale } = useI18n();
  const t = demoCopy[locale];
  const [, title, description] = t.gallery[id];
  const Demo = demos[id];
  const total = String(Object.keys(demos).length).padStart(2, "0");
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const [session, setSession] = useState(0);
  const [open, setOpen] = useState(false);

  return (
    <div className={s.showcase}>
      <div className={s.pitch}>
        <span className={s.mode}>{t.mode} · {String(position).padStart(2, "0")} / {total}</span>
        <h3>{title}</h3>
        <p>{description}</p>
        <button
          type="button"
          className={s.primary}
          aria-haspopup="dialog"
          onClick={() => {
            setOpen(true);
            dialog.current?.showModal();
          }}
        >
          {t.launch} <Icon path="M4 12h16m-7-7 7 7-7 7" />
        </button>
      </div>
      <div className={s.preview} aria-hidden="true">
        <div className={s.window}>
          <div className={s.chrome}><i /><i /><i /><span>{title}</span></div>
          <Demo t={t} preview />
        </div>
      </div>
      <dialog
        ref={dialog}
        className={s.dialog}
        aria-labelledby={heading}
        onClose={() => setOpen(false)}
      >
        <header className={s.toolbar}>
          <div>
            <span className={s.mode}>{t.mode}</span>
            <h3 id={heading}>{title}</h3>
          </div>
          <button
            type="button"
            className={s.secondary}
            onClick={() => {
              setSession((value) => value + 1);
              dialog.current?.scrollTo(0, 0);
            }}
          >
            <Icon path="M3 5v6h6M3 11a9 9 0 1 1 2 7" /> {t.reset}
          </button>
          <button type="button" className={s.secondary} aria-label={t.close} onClick={() => dialog.current?.close()}>
            <Icon path="m6 6 12 12M6 18 18 6" />
          </button>
        </header>
        <div className={s.workspace}>
          <p className={s.muted}>{t.note}</p>
          {open && <Demo key={`${locale}-${session}`} t={t} />}
        </div>
      </dialog>
    </div>
  );
}

export function Demos() {
  const { locale } = useI18n();
  const t = demoCopy[locale];

  return (
    <section id="demos" aria-labelledby="demos-title" className={s.section}>
      <Container>
        <h2 id="demos-title">{t.title}</h2>
        <Tabs
          label={t.title}
          items={(Object.keys(demos) as DemoId[]).map((id, index) => ({
            id,
            label: <><Icon path={paths[id]} />{t.gallery[id][0]}</>,
            content: <Showcase id={id} position={index + 1} />,
          }))}
        />
      </Container>
    </section>
  );
}
