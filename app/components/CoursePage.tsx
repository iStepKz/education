"use client";

import Link from "next/link";
import { ContactForm } from "./ContactForm";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { withLocale } from "@/lib/seo";
import { useI18n } from "./LocaleProvider";
import { Container } from "./ui/Container";
import { SectionHeader } from "./ui/SectionHeader";

export function CoursePage({ accountEnabled = false, signedIn = false }: { accountEnabled?: boolean; signedIn?: boolean }) {
  const { locale, t } = useI18n();
  const course = t.course;

  return (
    <>
      <Header accountEnabled={accountEnabled} signedIn={signedIn} />
      <main>
        <section className="bg-gradient-to-b from-brand-blue-light/40 to-white pt-28 pb-12 sm:pt-32 sm:pb-16">
          <Container>
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-brand-teal">
              {course.eyebrow}
            </p>
            <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight text-brand-navy sm:text-4xl lg:text-[2.75rem]">
              {course.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-brand-muted">{course.lead}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="#contact"
                className="inline-flex items-center justify-center rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-all hover:bg-[#0066dd]"
              >
                {course.enroll}
              </Link>
              <Link
                href={withLocale("/", locale)}
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-brand-navy transition-all hover:border-brand-blue/30"
              >
                {course.allServices}
              </Link>
            </div>
          </Container>
        </section>

        <section className="py-12 sm:py-16">
          <Container>
            <SectionHeader
              title={course.audienceTitle}
              description={course.audienceDescription}
              align="left"
              className="!mb-8"
            />
            <ul className="grid gap-3 sm:grid-cols-2">
              {course.audience.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 text-sm leading-relaxed text-brand-muted"
                >
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-teal" />
                  {item}
                </li>
              ))}
            </ul>
          </Container>
        </section>

        <section className="bg-slate-50/80 py-12 sm:py-16">
          <Container>
            <SectionHeader
              title={course.tasksTitle}
              description={course.tasksDescription}
              align="left"
              className="!mb-8"
            />
            <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-100 bg-white">
              {course.tasks.map((row) => (
                <li key={row.department} className="grid gap-2 px-5 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
                  <p className="text-sm font-semibold text-brand-navy">{row.department}</p>
                  <p className="text-sm text-brand-muted">{row.text}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        <section className="py-12 sm:py-16">
          <Container>
            <SectionHeader
              title={course.programTitle}
              description={course.programDescription}
              align="left"
              className="!mb-8"
            />
            <div className="grid gap-6 lg:grid-cols-3">
              {course.program.map((block) => (
                <article key={block.title} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-brand-navy">{block.title}</h3>
                  <ul className="mt-4 space-y-2">
                    {block.items.map((item) => (
                      <li key={item} className="flex gap-2 text-sm text-brand-muted">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-blue" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </Container>
        </section>

        <section className="bg-brand-navy py-12 text-white sm:py-16">
          <Container>
            <SectionHeader
              title={course.outcomesTitle}
              description={course.outcomesDescription}
              align="left"
              className="!mb-8 [&_h2]:text-white [&_p]:text-slate-300"
            />
            <ul className="grid gap-4 sm:grid-cols-2">
              {course.outcomes.map((item) => (
                <li
                  key={item}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm leading-relaxed text-slate-200"
                >
                  {item}
                </li>
              ))}
            </ul>
          </Container>
        </section>

        <section className="py-12 sm:py-16">
          <Container>
            <SectionHeader title={course.formatTitle} align="left" className="!mb-6" />
            <div className="max-w-3xl space-y-4 text-brand-muted">
              <p className="leading-relaxed">
                <strong className="text-brand-navy">{course.durationLabel}:</strong> {course.duration}
              </p>
              <p className="leading-relaxed">
                <strong className="text-brand-navy">{course.formatLabel}:</strong> {course.format}
              </p>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-5">
                <p className="text-lg font-bold text-brand-navy">{course.price}</p>
                <p className="mt-1 text-sm text-brand-muted">{course.priceNote}</p>
                <p className="mt-4 text-sm leading-relaxed text-brand-muted">{course.priceDetails}</p>
              </div>
            </div>
          </Container>
        </section>

        <section className="bg-slate-50/80 py-12 sm:py-16">
          <Container>
            <SectionHeader
              title={course.teachersTitle}
              description={course.teachersDescription}
              align="left"
              className="!mb-8"
            />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {course.teachers.map((person) => (
                <article key={person.role} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <h3 className="font-bold text-brand-navy">{person.role}</h3>
                  <p className="mt-1 text-sm text-brand-teal">{person.focus}</p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-sm text-brand-muted">
              <Link href={withLocale("/#team", locale)} className="font-semibold text-brand-blue hover:text-brand-teal">
                {course.teachersLink}
              </Link>
            </p>
          </Container>
        </section>

        <section className="py-12 sm:py-16">
          <Container>
            <SectionHeader title={course.faqTitle} align="left" className="!mb-8" />
            <dl className="space-y-4">
              {course.faq.map((item) => (
                <div key={item.question} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <dt className="font-semibold text-brand-navy">{item.question}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-brand-muted">{item.answer}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </section>

        <ContactForm sectionId="contact" />
      </main>
      <Footer />
    </>
  );
}
