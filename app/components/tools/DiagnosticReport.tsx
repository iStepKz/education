import Link from "next/link";
import { createPortal } from "react-dom";
import { getPrograms, type Program } from "@/lib/catalog";
import { diagnosticsCopy } from "@/lib/i18n/tools";
import type { Diagnosis } from "@/lib/tools/diagnostics";
import { withLocale } from "@/lib/seo";
import { useI18n } from "../LocaleProvider";
import { ProgressBar } from "../ui/ProgressBar";
import styles from "./Tools.module.css";

type Props = {
  result: Diagnosis;
  onBack: () => void;
  onRestart: () => void;
};

export function DiagnosticReport({ result, onBack, onRestart }: Props) {
  const { locale } = useI18n();
  const t = diagnosticsCopy[locale];
  const catalog = getPrograms(locale);
  const programs = result.programs
    .map(slug => catalog.find(program => program.slug === slug))
    .filter((program): program is Program => !!program);

  function selectPrograms() {
    for (const { slug } of programs) {
      window.dispatchEvent(new CustomEvent<string>("istep:program", { detail: slug }));
    }
  }

  const report = (
    <article className={styles.report}>
      <h3>{t.level}</h3>
      <p className={styles.score}>{t.levels[result.level]} · {result.score}%</p>
      <ProgressBar label={t.level} value={result.score} />
      <p className={styles.note}>{t.scoring}</p>
      <h4>{t.priorities}</h4>
      <ol>
        <li>{t.actions[result.next]}</li>
        <li>{t.tasks[result.task]}</li>
        <li>{t.goals[result.goal]}</li>
      </ol>
      <h4>{t.format}</h4>
      <p>{t.formats[result.format]}</p>
      <h4>{t.programs}</h4>
      <ul>
        {programs.map(({ slug, title, duration }) => (
          <li key={slug}>
            <Link href={withLocale(`/courses/${slug}`, locale)} prefetch={false}>
              {title}
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13" /></svg>
            </Link>
            <span>{duration}</span>
          </li>
        ))}
      </ul>
    </article>
  );

  return (
    <>
      {report}
      <div className={styles.actions}>
        <a className={styles.primary} href="#contact" onClick={selectPrograms}>{t.contact}</a>
        <button className={styles.secondary} type="button" onClick={() => window.print()}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z" />
          </svg>
          {t.print}
        </button>
      </div>
      <div className={styles.controls}>
        <button type="button" className={styles.reset} onClick={onBack}>{t.back}</button>
        <button type="button" className={styles.reset} onClick={onRestart}>{t.restart}</button>
      </div>
      {/* This component mounts only after the last answer, in the browser. */}
      {createPortal(
        <div className={styles.paper}>
          <h2>iStep · {t.eyebrow}</h2>
          {report}
        </div>,
        document.body,
      )}
    </>
  );
}
