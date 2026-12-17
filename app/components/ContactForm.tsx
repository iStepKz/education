"use client";

import { type FormEvent, useId } from "react";
import { WHATSAPP_URL } from "@/lib/site";
import { ContactDetails } from "./ContactDetails";
import { useI18n } from "./LocaleProvider";
import { WhatsAppIcon } from "./WhatsAppLink";
import { Container } from "./ui/Container";

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-brand-navy outline-none transition-all placeholder:text-slate-400 focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/10";
const labelClass = "mb-1.5 block text-sm font-medium text-brand-navy";

type ContactFormProps = {
  sectionId?: string;
};

export function ContactForm({ sectionId = "contact" }: ContactFormProps) {
  const { locale, t } = useI18n();
  const formId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    const lines = [t.contact.messageTitle, ""];
    const fields: { name: string; label: string }[] = [
      { name: "name", label: t.contact.name },
      { name: "phone", label: t.contact.phone },
      { name: "email", label: t.contact.email },
      { name: "service", label: t.contact.service },
      { name: "participants", label: t.contact.participants },
      { name: "aiLevel", label: t.contact.aiLevel },
      { name: "format", label: t.contact.format },
      { name: "comment", label: t.contact.comment },
    ];

    for (const field of fields) {
      const value = String(data.get(field.name) ?? "").trim();
      if (value) lines.push(`${field.label}: ${value}`);
    }
    lines.push(`${t.languageLabel}: ${locale === "en" ? "EN" : locale === "kz" ? "KZ" : "RU"}`);

    const url = `${WHATSAPP_URL}?text=${encodeURIComponent(lines.join("\n"))}`;
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) window.location.href = url;
  }

  return (
    <section id={sectionId} className="scroll-mt-32 py-20 lg:py-28">
      <Container>
        <div className="overflow-hidden rounded-[2rem] border border-slate-300 bg-slate-100 shadow-lg shadow-slate-200/80">
          <div className="grid lg:grid-cols-[22rem_1fr]">
            <div className="p-6 sm:p-8 lg:p-10">
              <div className="mb-8 max-w-xl">
                <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-brand-teal">
                  {t.contact.label}
                </p>
                <p className="text-lg font-normal leading-relaxed text-brand-muted">{t.contact.description}</p>
              </div>

              <ContactDetails />
            </div>

            <div className="border-t border-slate-300 bg-slate-200/70 p-6 sm:p-8 lg:border-t-0 lg:border-l lg:p-10">
              <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${formId}-name`} className={labelClass}>
                    {t.contact.name}
                  </label>
                  <input
                    id={`${formId}-name`}
                    name="name"
                    type="text"
                    required
                    placeholder={t.contact.namePlaceholder}
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor={`${formId}-phone`} className={labelClass}>
                    {t.contact.phone}
                  </label>
                  <input
                    id={`${formId}-phone`}
                    name="phone"
                    type="tel"
                    required
                    placeholder="+7 (___) ___-__-__"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor={`${formId}-email`} className={labelClass}>
                    {t.contact.email}
                  </label>
                  <input
                    id={`${formId}-email`}
                    name="email"
                    type="email"
                    placeholder="email@example.com"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor={`${formId}-service`} className={labelClass}>
                    {t.contact.service}
                  </label>
                  <select
                    id={`${formId}-service`}
                    name="service"
                    required
                    defaultValue=""
                    className={fieldClass}
                  >
                    <option value="" disabled>
                      {t.contact.servicePlaceholder}
                    </option>
                    {t.contact.serviceOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={`${formId}-participants`} className={labelClass}>
                    {t.contact.participants}
                  </label>
                  <input
                    id={`${formId}-participants`}
                    name="participants"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    step={1}
                    required
                    placeholder={t.contact.participantsPlaceholder}
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor={`${formId}-ai-level`} className={labelClass}>
                    {t.contact.aiLevel}
                  </label>
                  <select
                    id={`${formId}-ai-level`}
                    name="aiLevel"
                    required
                    defaultValue=""
                    className={fieldClass}
                  >
                    <option value="" disabled>
                      {t.contact.aiLevelPlaceholder}
                    </option>
                    {t.contact.aiLevelOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={`${formId}-format`} className={labelClass}>
                    {t.contact.format}
                  </label>
                  <select
                    id={`${formId}-format`}
                    name="format"
                    required
                    defaultValue=""
                    className={fieldClass}
                  >
                    <option value="" disabled>
                      {t.contact.formatPlaceholder}
                    </option>
                    {t.contact.formatOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor={`${formId}-comment`} className={labelClass}>
                    {t.contact.comment}
                  </label>
                  <textarea
                    id={`${formId}-comment`}
                    name="comment"
                    rows={2}
                    placeholder={t.contact.commentPlaceholder}
                    className={fieldClass}
                  />
                </div>

                <label className="flex items-start gap-3 text-sm leading-snug text-brand-muted sm:col-span-2">
                  <input
                    type="checkbox"
                    name="consent"
                    required
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-brand-blue focus:ring-brand-blue"
                  />
                  <span>
                    {t.contact.consentBefore}{" "}
                    <a
                      href="/politika-konfidencialnosti.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-brand-blue underline-offset-2 hover:underline"
                    >
                      {t.contact.consentLink}
                    </a>
                    .
                  </span>
                </label>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-teal px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-teal/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#009a93] sm:col-span-2 sm:w-auto"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  {t.contact.submit}
                </button>
              </form>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
