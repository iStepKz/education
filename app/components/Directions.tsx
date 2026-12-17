"use client";

import Link from "next/link";
import { useI18n } from "./LocaleProvider";
import { Container } from "./ui/Container";
import { SectionHeader } from "./ui/SectionHeader";

const serviceStyle = [
  { number: "01", color: "bg-brand-teal-light text-brand-teal" },
  { number: "02", color: "bg-brand-blue-light text-brand-blue" },
  { number: "03", color: "bg-brand-teal-light text-brand-teal" },
];

export function Directions() {
  const { t } = useI18n();

  return (
    <section id="courses" className="scroll-mt-32 bg-slate-50/80 py-10 sm:py-12 lg:py-14">
      <Container>
        <SectionHeader
          title={t.services.title}
          description={t.services.description}
          className="!mb-8 lg:!mb-10"
        />

        <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
          {t.services.items.map((item, index) => {
            const style = serviceStyle[index];
            return (
            <article
              key={item.title}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-teal/5 lg:rounded-3xl lg:p-6"
            >
              <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 transition-transform duration-500 group-hover:scale-150" />

              <div className="relative mb-3 flex items-start justify-between gap-3">
                <div
                  className={`inline-flex items-center justify-center rounded-xl px-2 font-bold ${style.color} ${
                    style.number === "02"
                      ? "min-h-10 max-w-[6rem] py-1.5 text-[8px] leading-snug text-center sm:text-[9px]"
                      : "h-10 min-w-10 text-[10px] sm:text-xs"
                  }`}
                >
                  {item.icon}
                </div>
                <span className="text-xl font-bold text-brand-blue/15">{style.number}</span>
              </div>

              <h3 className="relative text-base font-bold text-brand-navy lg:text-lg">{item.title}</h3>
              <p className="relative mt-0.5 text-xs font-medium text-brand-teal sm:text-sm">{item.subtitle}</p>
              <p className="relative mt-2 text-xs leading-relaxed text-brand-muted sm:text-sm">
                {item.description}
              </p>

              <ul className="relative mt-3 flex-1 space-y-1.5">
                {item.features.map((feature) => (
                  <li key={feature} className="flex gap-2 text-xs text-brand-muted sm:text-sm">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-teal" />
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="relative mt-4 space-y-2 border-t border-slate-100 pt-4">
                <p className="text-lg font-bold text-brand-navy">{item.priceAmount}</p>
                <p className="text-xs text-brand-muted">{item.priceNote}</p>
              </div>

              {style.number === "01" && (
                <p className="relative mt-3">
                  <Link
                    href="/ai-vibe-coding-astana"
                    className="text-xs font-semibold text-brand-blue transition-colors hover:text-brand-teal sm:text-sm"
                  >
                    {t.services.more}
                  </Link>
                </p>
              )}
            </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
