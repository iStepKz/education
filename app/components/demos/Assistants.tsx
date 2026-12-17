import { useState } from "react";
import type { DemoCopy } from "@/lib/i18n/demos";
import s from "./Demos.module.css";

type Props = { t: DemoCopy; preview?: boolean };

export function Legal({ t, preview }: Props) {
  const l = t.legal;
  const [highlight, setHighlight] = useState(!!preview);
  const [compare, setCompare] = useState(!!preview);
  const [draft, setDraft] = useState(false);

  return (
    <div className={s.stack}>
      {!preview && (
        <div className={s.row}>
          <button type="button" className={s.secondary} aria-pressed={highlight} onClick={() => setHighlight(!highlight)}>{l.analyze}</button>
          <button type="button" className={s.secondary} aria-pressed={compare} onClick={() => setCompare(!compare)}>{l.compare}</button>
          <button type="button" className={s.primary} aria-pressed={draft} onClick={() => setDraft(!draft)}>{l.draft}</button>
        </div>
      )}
      {draft && (
        <div className={s.response} role="status">
          <h4>{l.result}</h4>
          {l.clauses.map(([name, , risk]) => <p key={name}><strong>{name}:</strong> {risk}</p>)}
          <p>{l.advice}</p>
        </div>
      )}
      <article className={`${s.stack} ${s.card}`}>
        <h4>{l.title}</h4>
        {!preview && <p>{l.intro}</p>}
        {l.clauses.slice(0, preview ? 1 : undefined).map(([name, text, risk, revision], i) => (
          <div className={s.clause} key={name}>
            <strong>{i + 1}. {name}</strong>
            <div className={compare ? s.split : s.stack}>
              <div>
                {compare && <p className={s.muted}>{l.original}</p>}
                {highlight ? <><mark>{text}</mark><p className={s.risk}>{risk}</p></> : text}
              </div>
              {compare && <div><p className={s.muted}>{l.proposal}</p><ins>{revision}</ins></div>}
            </div>
          </div>
        ))}
      </article>
    </div>
  );
}

export function Mail({ t, preview }: Props) {
  const m = t.mail;
  const [classified, setClassified] = useState(!!preview);
  const [selected, setSelected] = useState(0);
  const [tones, setTones] = useState<Record<number, number>>({});
  const [sender, subject, body, , , formal, friendly] = m.messages[selected];
  const tone = tones[selected];
  const chooseTone = (value: number) => setTones({ ...tones, [selected]: value });

  return (
    <div className={preview ? s.stack : s.columns}>
      <div className={s.stack}>
        <h4>{m.inbox} · {m.messages.length}</h4>
        {!preview && (
          <button type="button" className={s.secondary} aria-pressed={classified} onClick={() => setClassified(!classified)}>
            {m.classify}
          </button>
        )}
        {m.messages.map(([from, title, , category, priority], index) => {
          const summary = (
            <>
              <span className={s.muted}>{from}</span>
              <strong>{title}</strong>
              {classified && <span className={s.badge} data-priority={index}>{category} · {priority}</span>}
            </>
          );
          return preview ? <div className={s.summary} key={title}>{summary}</div> : (
            <button
              key={title}
              className={s.summary}
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
            >
              {summary}
            </button>
          );
        })}
      </div>
      {!preview && (
        <article className={`${s.card} ${s.stack}`}>
          <span className={s.muted}>{sender}</span>
          <h4>{subject}</h4>
          <p>{body}</p>
          {tone === undefined ? (
            <button type="button" className={s.primary} onClick={() => chooseTone(0)}>{m.reply}</button>
          ) : (
            <div className={s.response}>
              <strong>{m.draft}</strong>
              <div className={s.row}>
                {m.tones.map((label, i) => (
                  <button type="button" key={label} className={s.secondary} aria-pressed={i === tone} onClick={() => chooseTone(i)}>
                    {label}
                  </button>
                ))}
              </div>
              <p aria-live="polite">{tone ? friendly : formal}</p>
            </div>
          )}
        </article>
      )}
    </div>
  );
}

export function Hr({ t, preview }: Props) {
  const h = t.hr;
  const [selected, setSelected] = useState(0);
  const [step, setStep] = useState(preview ? 1 : 0);
  const profile = h.profiles[selected];
  const name = `${h.candidate} 0${selected + 1}`;
  return (
    <div className={s.stack}>
      {!preview && (
        <div className={s.row}>
          {h.profiles.map((_, i) => (
            <button
              type="button"
              key={i}
              className={s.secondary}
              aria-pressed={i === selected}
              onClick={() => {
                if (i !== selected) setStep(0);
                setSelected(i);
              }}
            >
              {h.candidate} 0{i + 1}
            </button>
          ))}
        </div>
      )}
      <div className={preview || !step ? s.stack : s.split}>
        {!preview && (
          <article className={`${s.stack} ${s.card}`}>
            <h4>{h.resume} · {name}</h4>
            <p>{profile[0]}</p>
            {!step && <button type="button" className={s.primary} onClick={() => setStep(1)}>{h.parse}</button>}
          </article>
        )}
        {step > 0 && (
          <div className={`${s.stack} ${s.card}`}>
            <div className={s.row}><span className={s.avatar}>0{selected + 1}</span><h4>{name}</h4></div>
            <dl className={s.stack}>
              {h.fields.map((label, i) => (
                <div key={label}><dt className={s.muted}>{label}</dt><dd>{profile[i + 1]}</dd></div>
              ))}
            </dl>
            {!preview && step === 1 && <button type="button" className={s.primary} onClick={() => setStep(2)}>{h.interview}</button>}
          </div>
        )}
      </div>
      {step === 2 && (
        <div className={s.response} role="status">
          <h4>{h.questions}</h4>
          <p>1. {profile[4]}</p>
          <p>2. {profile[5]}</p>
        </div>
      )}
    </div>
  );
}

export function Assistant({ t, preview }: Props) {
  const a = t.assistant;
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<number | null>(preview ? 0 : null);
  const source = result === null ? null : a.docs[result];

  function search() {
    const words = query.toLowerCase().split(/[^\p{L}]+/u);
    const scores = a.docs.map(([, keywords]) =>
      keywords.split(" ").filter((keyword) => words.some((word) => word.startsWith(keyword))).length,
    );
    const max = Math.max(...scores);
    setResult(max > 0 ? scores.indexOf(max) : -1);
  }

  return (
    <div className={s.stack}>
      {preview ? <p className={s.bubble}>{a.docs[0][0]}</p> : (
        <>
          <form className={s.row} onSubmit={(event) => { event.preventDefault(); search(); }}>
            <label>{a.question}
              <input
                type="search"
                maxLength={150}
                autoComplete="off"
                placeholder={a.placeholder}
                value={query}
                onChange={(event) => { setQuery(event.target.value); setResult(null); }}
              />
            </label>
            <button className={s.primary} type="submit" disabled={!query.trim()}>{a.search}</button>
          </form>
          <div className={s.row}>
            {a.docs.map(([question], index) => (
              <button
                key={question}
                type="button"
                className={s.secondary}
                onClick={() => { setQuery(question); setResult(index); }}
              >
                {question}
              </button>
            ))}
          </div>
        </>
      )}
      <div aria-live="polite">
        {source && (
          <div className={s.response}>
            <strong>{a.answer}</strong>
            <p>{source[2]}</p>
            {preview ? <span className={s.badge}>{a.source}: {source[3]}</span> : (
              <details key={source[3]}>
                <summary>{a.source}: {source[3]}</summary>
                <blockquote>{source[4]}</blockquote>
              </details>
            )}
          </div>
        )}
        {result === -1 && <p className={s.muted}>{a.missing}</p>}
      </div>
      {!preview && (
        <div className={s.card}>
          <h4>{a.library}</h4>
          {a.docs.map(([, , , title, text]) => (
            <details key={title}><summary>{title}</summary><p>{text}</p></details>
          ))}
        </div>
      )}
    </div>
  );
}
