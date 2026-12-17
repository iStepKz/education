"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getCatalogLabels, getCategories, getPrograms } from "@/lib/catalog";
import { categoryKeys } from "@/lib/catalog/model";
import type { Locale } from "@/lib/i18n/types";
import { CourseCard } from "../components/CourseCard";
import styles from "../components/Catalog.module.css";

const previewSize = 6;
const defaults = { category: "", level: "", duration: "", expanded: false };

export function CourseGrid({ locale }: { locale: Locale }) {
  const labels = getCatalogLabels(locale);
  const programs = useMemo(() => getPrograms(locale), [locale]);
  const categories = useMemo(() => getCategories(locale), [locale]);
  const [filters, setFilters] = useState(defaults);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function selectCategory(event: Event) {
      const category = (event as CustomEvent<string>).detail;
      if (category === "" || categories.includes(category)) setFilters({ ...defaults, category });
    }

    function readCategory() {
      const key = new URLSearchParams(window.location.search).get("category");
      const index = categoryKeys.findIndex(value => value === key);
      if (index !== -1) setFilters({ ...defaults, category: categories[index] });
    }

    readCategory();
    window.addEventListener("popstate", readCategory);
    window.addEventListener("istep:category", selectCategory);
    return () => {
      window.removeEventListener("popstate", readCategory);
      window.removeEventListener("istep:category", selectCategory);
    };
  }, [categories]);

  const { category, level, duration, expanded } = filters;
  const filtered = programs.filter(program =>
    (!category || program.category === category) &&
    (!level || program.level === level) &&
    (!duration || program.duration === duration)
  );
  const active = Boolean(category || level || duration);
  const visible = active || expanded ? filtered : filtered.slice(0, previewSize);
  const fields = [
    { key: "category", all: labels.anyCategory, options: categories },
    { key: "level", all: labels.anyLevel, options: [...new Set(programs.map(p => p.level))] },
    {
      key: "duration",
      all: labels.anyDuration,
      options: [...new Set([...programs].sort((a, b) => a.hours - b.hours).map(p => p.duration))],
    },
  ] as const;

  return (
    <>
      <div className={styles.filters}>
        {fields.map(({ key, all, options }) => (
          <label key={key}>
            {labels[key]}
            <select
              value={filters[key]}
              onChange={event => setFilters({ ...filters, [key]: event.target.value, expanded: false })}
            >
              <option value="">{all}</option>
              {options.map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className={styles.status}>
        <span role="status">
          {labels.count}: {visible.length} / {programs.length}
        </span>
        {active && (
          <button type="button" onClick={() => setFilters(defaults)}>{labels.reset}</button>
        )}
      </div>
      {visible.length === 0 && <p className={styles.empty}>{labels.empty}</p>}
      <div className={styles.grid} ref={grid}>
        {visible.map(program => <CourseCard key={program.slug} program={program} labels={labels} locale={locale} />)}
      </div>
      {visible.length < filtered.length && (
        <button
          className={styles.showAll}
          type="button"
          onClick={() => {
            setFilters({ ...filters, expanded: true });
            requestAnimationFrame(() => {
              const next = grid.current?.children[previewSize];
              if (next instanceof HTMLElement) next.focus({ preventScroll: true });
            });
          }}
        >
          {labels.showAll}
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M4 7l5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </>
  );
}
