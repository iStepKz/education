"use client";

import { useState } from "react";
import type { DemoCopy } from "@/lib/i18n/demos";
import s from "./Demos.module.css";

type Props = { t: DemoCopy; preview?: boolean };

export function Accounting({ t, preview }: Props) {
  const a = t.accounting;
  const [selected, setSelected] = useState(0);
  const [read, setRead] = useState(!!preview);
  const [confirmed, setConfirmed] = useState(!!preview);
  const [posted, setPosted] = useState(!!preview);
  const document = a.documents[selected];
  const [kind, title, supplier, number, date, amount, vat, account, entry, text] = document;
  const suggestedDate = "08.03.2026";
  const resolvedDate = date || (confirmed ? suggestedDate : "");
  const values = [kind, number, resolvedDate || "—", supplier, amount, vat, account];

  function choose(index: number) {
    if (index === selected) return;
    setSelected(index);
    setRead(false);
    setConfirmed(false);
    setPosted(false);
  }

  const inbox = (
    <div className={s.stack}>
      <h4>{a.inbox}</h4>
      {a.documents.map(([type, name, party], index) => {
        const summary = (
          <>
            <span className={s.muted}>{type}</span>
            <strong>{name}</strong>
            <span>{party}</span>
          </>
        );
        return preview ? <div className={s.summary} key={name}>{summary}</div> : (
          <button
            key={name}
            className={s.summary}
            type="button"
            aria-pressed={index === selected}
            onClick={() => choose(index)}
          >
            {summary}
          </button>
        );
      })}
    </div>
  );

  const card = (
    <article className={`${s.card} ${s.stack}`}>
      <span className={s.muted}>{a.source}</span>
      <h4>{title}</h4>
      <p>{text}</p>
      {!preview && !read && (
        <button type="button" className={s.primary} onClick={() => setRead(true)}>{a.recognize}</button>
      )}
      {read && (
        <div className={s.response} role="status">
          <strong>{a.fields}</strong>
          <dl className={s.stack}>
            {a.labels.map((label, index) => (
              <div key={label}>
                <dt className={s.muted}>{label}</dt>
                <dd>{values[index]}</dd>
              </div>
            ))}
          </dl>
          <p>{resolvedDate ? a.ready : a.missing}</p>
          {!preview && !resolvedDate && (
            <button type="button" className={s.secondary} onClick={() => setConfirmed(true)}>{a.confirm}</button>
          )}
          {!preview && resolvedDate && !posted && (
            <button type="button" className={s.primary} onClick={() => setPosted(true)}>{a.post}</button>
          )}
        </div>
      )}
      {posted && (
        <div className={s.card} role="status">
          <span className={s.badge}>{a.posted}</span>
          <h4>{a.journal}</h4>
          <p>{entry} · {title} · {supplier} · {amount}</p>
          <p className={s.muted}>{a.note}</p>
        </div>
      )}
    </article>
  );

  if (preview) return <div className={s.stack}>{inbox}{card}</div>;
  return <div className={s.columns}>{inbox}{card}</div>;
}
