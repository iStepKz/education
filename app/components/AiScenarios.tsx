"use client";

import { useI18n } from "./LocaleProvider";
import { Container } from "./ui/Container";
import { SectionHeader } from "./ui/SectionHeader";

export function AiScenarios() {
  const { t } = useI18n();

  return (
    <section className="py-10 sm:py-12 lg:py-14">
      <Container>
        <SectionHeader
          label={t.scenarios.label}
          title={t.scenarios.title}
          description={t.scenarios.description}
          className="!mb-6 lg:!mb-8"
        />

        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="hidden grid-cols-[1fr_1.2fr_1fr] gap-4 border-b border-slate-100 bg-slate-50/80 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-brand-navy sm:grid lg:px-6">
            <span>{t.scenarios.department}</span>
            <span>{t.scenarios.practice}</span>
            <span>{t.scenarios.check}</span>
          </div>
          <ul className="divide-y divide-slate-100">
            {t.scenarios.rows.map((row) => (
              <li
                key={row.department}
                className="grid gap-2 px-4 py-4 sm:grid-cols-[1fr_1.2fr_1fr] sm:gap-4 lg:px-6"
              >
                <p className="text-sm font-semibold text-brand-navy">{row.department}</p>
                <p className="text-sm text-brand-muted">{row.practice}</p>
                <p className="text-sm text-brand-muted">{row.check}</p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
