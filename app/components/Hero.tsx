"use client";

import { useEffect, useRef, useState } from "react";
import { achievements, heroCopy } from "@/lib/i18n/hero";
import { CrmAnimation } from "./CrmAnimation";
import { useI18n } from "./LocaleProvider";
import { Container } from "./ui/Container";
import styles from "./Hero.module.css";

function Achievements({ programCount }: { programCount: number }) {
  const { locale } = useI18n();
  const t = heroCopy[locale];
  const list = useRef<HTMLUListElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!list.current || motion.matches || !("IntersectionObserver" in window)) return;

    let frame: number;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const animate = (time: number) => {
        const fraction = motion.matches ? 1 : Math.min(1, Math.max(0, time - start) / 1100);
        setProgress(1 - (1 - fraction) ** 3);
        if (fraction < 1) frame = requestAnimationFrame(animate);
      };
      frame = requestAnimationFrame(animate);
    });
    observer.observe(list.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const metrics = [
    { value: achievements.trainees, plus: true, label: t.trainees },
    { value: achievements.years, plus: true, label: t.years },
    { value: programCount, label: t.programs(programCount) },
    { value: achievements.languages, label: t.trainingLanguages },
  ];

  return (
    <ul ref={list} className={styles.metrics} aria-label={t.stats}>
      {metrics.map(({ value, label, plus }) => (
        <li key={label}>
          <span className="sr-only">{value}{plus && "+"} </span>
          <strong aria-hidden="true">
            {Math.round(value * progress)}{plus && <span>+</span>}
          </strong>
          {label}
        </li>
      ))}
    </ul>
  );
}

export function Hero({ programCount, demosEnabled }: { programCount: number; demosEnabled: boolean }) {
  const { locale } = useI18n();
  const t = heroCopy[locale];

  return (
    <section id="home" className={styles.hero} aria-labelledby="hero-title">
      <Container>
        <div className={styles.layout}>
          <div className={styles.intro}>
            <p className={styles.eyebrow} lang="en">{t.areas.join(" • ")}</p>
            <h1 id="hero-title" className={styles.title}>
              {t.title} <span>{t.bridge}</span> <em>{t.accent}</em>
            </h1>
            <p className={styles.lead}>{t.lead}</p>
            <p className={styles.note}>{t.note}</p>
            <div className={styles.actions}>
              <a href="#contact">
                {t.contact}
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
              </a>
              <a href={demosEnabled ? "#demos" : "#courses"}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                {t.examples}
              </a>
            </div>
            <ul className={styles.meta}>
              <li>
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2" /><path d="M8 21h8m-4-4v4" /></svg>
                {t.format}
              </li>
              <li>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><ellipse cx="12" cy="12" rx="4.5" ry="10" /><path d="M2 12h20" /></svg>
                {t.location}
              </li>
              <li>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h12M8 2v3m3.5 0Q10 14 2 18m2-10q2 5 7 8m1 5 5-12 5 12m-8-4h6" /></svg>
                {t.languages}
              </li>
            </ul>
          </div>
          <CrmAnimation />
        </div>
        <Achievements programCount={programCount} />
      </Container>
    </section>
  );
}
