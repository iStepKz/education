"use client";

import Link from "next/link";
import { useState } from "react";
import { corporate, divisions, packageNames } from "@/lib/i18n/corporate";
import { withLocale } from "@/lib/seo";
import { useI18n } from "./LocaleProvider";
import { Accordion } from "./ui/Accordion";
import { Container } from "./ui/Container";
import styles from "./Corporate.module.css";

function CheckList({ items }: { items: string[] }) {
  return (
    <ul className={styles.checkList}>
      {items.map((item) => (
        <li key={item}>
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="m4 10 4 4 8-9" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function Corporate() {
  const { locale } = useI18n();
  const { training } = corporate[locale];
  const [active, setActive] = useState<number | null>(0);

  return (
    <section id="corporate" className={`${styles.section} ${styles.training}`}>
      <Container>
        <p className={styles.label}>{training.label}</p>
        <h2>{training.title}</h2>
        <div className={styles.trainingGrid}>
          <ol className={styles.timeline}>
            {training.stages.map(([title, description], index) => {
              const expanded = index === active;
              const id = `corporate-stage-${index}`;
              return (
                <li key={id}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={id}
                    onClick={() => setActive(expanded ? null : index)}
                  >
                    <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    {title}
                    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  </button>
                  <p id={id} hidden={!expanded}>{description}</p>
                </li>
              );
            })}
          </ol>
          <div className={styles.benefits}>
            <h3>{training.benefitsTitle}</h3>
            <CheckList items={training.benefits} />
          </div>
        </div>
      </Container>
    </section>
  );
}

export function Packages() {
  const { locale } = useI18n();
  const { packages } = corporate[locale];

  return (
    <section id="packages" className={`${styles.section} ${styles.packages}`}>
      <Container>
        <h2>{packages.title}</h2>
        <div className={styles.plans}>
          {packageNames.map((name) => {
            const offer = packages.offers[name];
            const recommended = name === "BUSINESS";
            return (
              <article key={name} className={recommended ? styles.recommended : undefined}>
                <div className={styles.planName}>
                  <h3>{name}</h3>
                  {recommended && <span>{packages.recommended}</span>}
                </div>
                <div className={styles.price}>
                  <strong>{offer.price}</strong>
                  {offer.unit && <p>{offer.unit}</p>}
                </div>
                <CheckList items={offer.features} />
                <a
                  href="#contact"
                  className={styles.action}
                  aria-label={`${packages.action} — ${name}`}
                  onClick={() => window.dispatchEvent(new CustomEvent("istep:package", { detail: name }))}
                >
                  {packages.action}
                </a>
              </article>
            );
          })}
        </div>
        <p className={styles.note}>{packages.note}</p>
      </Container>
    </section>
  );
}

export function Team() {
  const { t: { team } } = useI18n();

  return (
    <section id="team" className={styles.section}>
      <Container>
        <header className={styles.split}>
          <div>
            <p className={styles.label}>{team.label}</p>
            <h2>{team.title}</h2>
          </div>
          <p className={styles.description}>{team.description}</p>
        </header>
        <div className={styles.experts}>
          {team.experts.map((expert) => (
            <article key={expert.role}>
              <h3>{expert.role}</h3>
              <p className={styles.focus}>{expert.focus}</p>
              <p>{expert.summary}</p>
              <h4>{team.competencies}</h4>
              <ul>
                {expert.competencies.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <Accordion
                className="mt-6 text-sm"
                items={[{
                  question: team.certifications,
                  answer: <ul>{expert.certifications.map((item) => <li key={item}>{item}</li>)}</ul>,
                }]}
              />
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

const divisionIcons = {
  "iStep Academy": "m2 9 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7",
  "iStep AI Lab": "M9 3h6M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8",
  "iStep Consulting": "M4 20V10m6 10v-6m6 6V9m-13-4 7 4 10-6m-5 0h5v5",
  "iStep Online": "M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2zM12 17v4m-5 0h10M8 10l3 3 5-5",
};

export function WhyUs() {
  const { locale } = useI18n();
  const { about } = corporate[locale];

  return (
    <section id="about" className={`${styles.section} ${styles.about}`}>
      <Container className={styles.split}>
        <div>
          <p className={styles.label}>{about.label}</p>
          <h2>{about.title}</h2>
          <p className={styles.description}>{about.description}</p>
        </div>
        <div className={styles.divisions}>
          {divisions.map((name) => (
            <article key={name}>
              <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
                <path d={divisionIcons[name]} />
              </svg>
              <div>
                <h3>{name}</h3>
                <p>{about.divisions[name]}</p>
                {name === "iStep Academy" && (
                  <Link className={styles.link} href={withLocale("/ai-vibe-coding-astana", locale)}>{about.course}</Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function FAQ() {
  const { locale } = useI18n();
  const { faq } = corporate[locale];

  return (
    <section id="faq" className={styles.section}>
      <Container className={styles.split}>
        <div>
          <h2>{faq.title}</h2>
          <a className={styles.link} href="#contact">{faq.contact}</a>
        </div>
        <Accordion items={faq.items} className="sm:text-lg" />
      </Container>
    </section>
  );
}
