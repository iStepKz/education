"use client";

import { useI18n } from "./LocaleProvider";
import { Container } from "./ui/Container";
import { SectionHeader } from "./ui/SectionHeader";

const reasonIcons = [
  (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
        <path
          d="M12 2a5 5 0 015 5c0 2.5-1.5 4.5-3.5 5.5V14a2 2 0 002 2h1a2 2 0 012 2v1H6v-1a2 2 0 012-2h1a2 2 0 002-2v-1.5C8.5 11.5 7 9.5 7 7a5 5 0 015-5z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    ),
  (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
        <path
          d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
  (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
        <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3 10h18M8 2v4M16 2v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
        <path
          d="M12 15l-2 5 2-1 2 1-2-5zM7 4h10a2 2 0 012 2v8a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 012-2z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
];

export function WhyUs() {
  const { t } = useI18n();

  return (
    <section id="about" className="bg-slate-50/80 py-20 lg:py-28">
      <Container>
        <SectionHeader label={t.why.label} title={t.why.title} description={t.why.description} />

        <div className="grid gap-6 lg:grid-cols-4">
          {t.why.reasons.map((item, index) => (
            <div key={item.title} className="flex flex-col gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-blue to-brand-teal text-white shadow-lg shadow-brand-blue/20">
                {reasonIcons[index]}
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-navy">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Corporate() {
  const { t } = useI18n();

  return (
    <section
      id="corporate"
      className="scroll-mt-32 py-10 sm:py-12 lg:flex lg:min-h-[calc(100svh-8rem)] lg:items-center lg:py-10"
    >
      <Container className="w-full lg:-translate-y-3">
        <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-navy via-brand-navy to-brand-blue p-8 sm:p-12 lg:p-16">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-brand-teal">
                B2B
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{t.corporate.title}</h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-300">{t.corporate.description}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {t.corporate.chips.map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm font-medium text-white backdrop-blur-sm"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function Team() {
  const { t } = useI18n();

  return (
    <section
      id="team"
      className="scroll-mt-32 py-10 sm:py-12 lg:flex lg:min-h-[calc(100svh-8rem)] lg:items-center lg:py-10"
    >
      <Container>
        <SectionHeader
          label={t.team.label}
          title={t.team.title}
          description={t.team.description}
          className="!mb-5 lg:!mb-6"
        />

        <div className="mb-6">
          <div className="rounded-2xl border border-brand-teal/20 bg-brand-teal-light/40 px-6 py-4 text-center sm:px-8">
            <p className="text-xl font-bold text-brand-navy sm:text-2xl">&gt; 270</p>
            <p className="mt-1 text-sm text-brand-muted">{t.team.stat}</p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
          {t.team.experts.map((expert) => (
            <article
              key={expert.role}
              className="flex flex-col rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-blue/5 lg:p-7"
            >
              <div className="mb-4">
                <h3 className="text-lg font-bold text-brand-navy">{expert.role}</h3>
                <p className="mt-1 text-sm leading-snug text-brand-teal">{expert.focus}</p>
              </div>

              <p className="text-sm leading-snug text-brand-muted">{expert.summary}</p>

              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand-navy">
                  {t.team.competencies}
                </p>
                <ul className="space-y-0.5">
                  {expert.competencies.map((item) => (
                    <li key={item} className="flex gap-2 text-sm leading-snug text-brand-muted">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-blue" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand-navy">
                  {t.team.certifications}
                </p>
                <ul className="space-y-1">
                  {expert.certifications.map((item) => (
                    <li key={item} className="flex gap-2 text-sm leading-snug text-brand-muted">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-teal" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
