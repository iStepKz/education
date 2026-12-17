import Link from "next/link";
import type { Program } from "@/lib/catalog";
import type { CatalogDictionary } from "@/lib/catalog/model";
import type { Locale } from "@/lib/i18n/types";
import { withLocale } from "@/lib/seo";
import { CourseArt } from "../courses/CourseArt";
import { Badge } from "./ui/Badge";
import styles from "./Catalog.module.css";

type CardProps = {
  program: Program;
  labels: CatalogDictionary["labels"];
  locale: Locale;
};

export function CourseCard({ program, labels, locale }: CardProps) {
  const { slug, title } = program;
  const facts = [
    { key: "duration", icon: <><circle cx="10" cy="10" r="8" /><path d="M10 5v5l3 2" /></> },
    { key: "level", icon: <path d="M4 16v-4m6 4V8m6 8V4" strokeWidth="2.5" /> },
    { key: "format", icon: <><rect x="2" y="3" width="16" height="11" rx="2" /><path d="M7 17h6m-3-3v3" /></> },
  ] as const;

  return (
    <article className={styles.card} tabIndex={-1} aria-labelledby={`course-${slug}`}>
      <CourseArt slug={slug} />
      <div className={styles.body}>
        <Badge className={styles.category}>{program.category}</Badge>
        <h3 id={`course-${slug}`}>{title}</h3>
        <p className={styles.description}>{program.description}</p>
        <dl className={styles.facts}>
          {facts.map(({ key, icon }) => (
            <div key={key}>
              <dt className="sr-only">{labels[key]}</dt>
              <dd>
                <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none"
                  stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  {icon}
                </svg>
                {program[key]}
              </dd>
            </div>
          ))}
        </dl>
        <div className={styles.result}>
          <strong>{labels.result}</strong>
          <p>{program.result}</p>
        </div>
        <div className={styles.actions}>
          <Link href={withLocale(`/courses/${slug}`, locale)} aria-label={`${labels.details}: ${title}`}>
            {labels.details}
          </Link>
          <a
            href="#contact"
            aria-label={`${labels.proposal}: ${title}`}
            onClick={() => window.dispatchEvent(new CustomEvent("istep:program", { detail: slug }))}
          >
            {labels.proposal}
          </a>
        </div>
      </div>
    </article>
  );
}
