"use client";

import { useEffect, useRef, useState } from "react";
import { diagnosticsCopy } from "@/lib/i18n/tools";
import { choices, diagnose, questions, type Answers } from "@/lib/tools/diagnostics";
import { useI18n } from "./LocaleProvider";
import { DiagnosticReport } from "./tools/DiagnosticReport";
import { Container } from "./ui/Container";
import { ProgressBar } from "./ui/ProgressBar";
import styles from "./tools/Tools.module.css";

export function Diagnostics() {
  const { locale } = useI18n();
  const t = diagnosticsCopy[locale];
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<Answers>>({});
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef(0);
  const key = questions[step];
  const result = step === questions.length ? diagnose(answers) : null;
  const last = step === questions.length - 1;

  useEffect(() => {
    if (step === previous.current) return;
    previous.current = step;
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [step]);

  return (
    <section id="diagnostics" aria-labelledby="diagnostics-title" className={styles.section}>
      <Container>
        <div className={styles.diagnostics}>
          <div>
            <p className={styles.eyebrow}>{t.eyebrow}</p>
            <h2 id="diagnostics-title" className={styles.title}>{t.title}</h2>
            {!result && <p className={styles.intro}>{t.intro}</p>}
          </div>
          <div ref={panel} className={styles.panel} tabIndex={-1} role="group"
            aria-label={result ? t.level : `${t.step} ${step + 1}: ${t.questions[key]}`}>
            {result ? (
              <DiagnosticReport
                result={result} onBack={() => setStep(questions.length - 1)}
                onRestart={() => { setAnswers({}); setStep(0); }}
              />
            ) : (
              <form onSubmit={event => {
                event.preventDefault();
                if (answers[key]) setStep(step + 1);
              }}>
                <div className={styles.progress}>
                  <span>{t.step} {step + 1} / {questions.length}</span>
                  <ProgressBar label={t.step} value={step + 1} max={questions.length} />
                </div>
                <fieldset key={key} className={styles.question}>
                  <legend>{t.questions[key]}</legend>
                  <div className={styles.options}>
                    {choices[key].map(option => (
                      <label key={option}>
                        <input
                          type="radio" name={key} value={option} required
                          checked={answers[key] === option}
                          onChange={() => setAnswers(current => ({ ...current, [key]: option }))}
                        />
                        {t.options[option]}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className={styles.controls}>
                  <button type="button" className={styles.secondary} disabled={step === 0}
                    onClick={() => setStep(step - 1)}>{t.back}</button>
                  <button type="submit" className={styles.primary} disabled={!answers[key]}>
                    {last ? t.finish : t.next}
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
