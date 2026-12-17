"use client";

import { type FormEvent, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { getPrograms } from "@/lib/catalog";
import { proposalCopy } from "@/lib/i18n/proposal";
import { proposalMessage, proposalOptions } from "@/lib/proposal/message";
import {
  isChoice, limits, packages, policyUrl, policyVersion, validateProposal, type Proposal,
} from "@/lib/proposal/validation";
import { WHATSAPP_URL } from "@/lib/site";
import { ContactDetails } from "./ContactDetails";
import { useI18n } from "./LocaleProvider";
import { WhatsAppIcon } from "./WhatsAppLink";
import { Container } from "./ui/Container";
import { Form } from "./ui/Form";
import { Input } from "./ui/Input";
import { Select } from "./ui/Select";
import styles from "./ContactForm.module.css";

type ContactFormProps = {
  sectionId?: string;
  initialProgram?: string;
};

type FormError = keyof typeof proposalCopy.ru.errors;

export function ContactForm({ sectionId = "contact", initialProgram }: ContactFormProps) {
  const { locale, t } = useI18n();
  const formId = useId();
  const copy = proposalCopy[locale];
  const options = proposalOptions(locale);
  const catalog = useMemo(() => getPrograms(locale), [locale]);
  const [programs, setPrograms] = useState<string[]>(() =>
    catalog.filter(({ slug }) => slug === initialProgram).map(({ slug }) => slug),
  );
  const [service, setService] = useState("training");
  const [plan, setPlan] = useState("");
  const [error, setError] = useState<FormError | null>(null);
  const [pending, setPending] = useState(false);
  const [draft, setDraft] = useState<{ data: Proposal; validatedAt: string } | null>(null);
  const active = useRef<AbortController | null>(null);
  const training = service === "training";
  const ready = draft !== null;

  function fieldError(name: FormError) {
    if (error !== name) return {};
    return { "aria-invalid": true, "aria-describedby": `${formId}-error` } as const;
  }

  const invalidate = useCallback(() => {
    active.current?.abort();
    active.current = null;
    setPending(false);
    setDraft(null);
    setError(null);
  }, []);

  useEffect(() => {
    function selectProgram(event: Event) {
      const slug = (event as CustomEvent<string>).detail;
      if (!catalog.some((program) => program.slug === slug)) return;
      invalidate();
      setService("training");
      setPrograms((selected) => selected.includes(slug) ? selected : [...selected, slug]);
    }
    function selectPackage(event: Event) {
      const value = (event as CustomEvent<string>).detail;
      if (!isChoice(packages, value)) return;
      invalidate();
      setService("training");
      setPlan(value);
    }
    window.addEventListener("istep:program", selectProgram);
    window.addEventListener("istep:package", selectPackage);
    return () => {
      window.removeEventListener("istep:program", selectProgram);
      window.removeEventListener("istep:package", selectPackage);
    };
  }, [catalog, invalidate]);

  useEffect(() => () => active.current?.abort(), []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const data = validateProposal({
      ...Object.fromEntries(fields),
      locale, service, policyVersion,
      consent: fields.has("consent"),
      programs: training ? programs : [],
      package: training ? plan : "",
      participants: fields.get("participants") ?? "",
      format: fields.get("format") ?? "",
    });
    if (typeof data === "string") {
      setError(data);
      const field = form.elements.namedItem(data);
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    // A language switch only changes labels. Recheck the actual fields in case
    // autofill changed them without firing a React change event.
    if (draft && JSON.stringify(data) === JSON.stringify({ ...draft.data, locale })) {
      const message = proposalMessage(data, draft.validatedAt);
      window.location.assign(`${WHATSAPP_URL}?text=${encodeURIComponent(message)}`);
      return;
    }

    const controller = new AbortController();
    active.current = controller;
    const timer = window.setTimeout(() => controller.abort(), 12000);
    setError(null);
    setDraft(null);
    setPending(true);
    try {
      const response = await fetch("/api/proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: controller.signal,
        redirect: "error",
      });
      if (!response.ok) {
        if (response.status === 409) setError("duplicate");
        else if (response.status === 429) setError("rate");
        else setError(response.status >= 500 ? "network" : "invalid");
        return;
      }
      const result = await response.json();
      if (result.status !== "validated" || typeof result.validatedAt !== "string") {
        setError("network");
      } else if (active.current === controller) {
        setDraft({ data, validatedAt: result.validatedAt });
      }
    } catch {
      if (active.current === controller) setError("network");
    } finally {
      window.clearTimeout(timer);
      if (active.current === controller) {
        active.current = null;
        setPending(false);
      }
    }
  }

  return (
    <section id={sectionId} aria-labelledby={`${formId}-title`} className={styles.section}>
      <Container>
        <div className={styles.card}>
          <header>
            <h2 id={`${formId}-title`} className="text-2xl font-semibold tracking-tight text-brand-navy sm:text-3xl">
              {copy.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{copy.intro}</p>
          </header>
          <Form action="/api/proposal" method="post" noValidate onSubmit={handleSubmit} aria-labelledby={`${formId}-title`}
            onChange={invalidate} aria-busy={pending} className={styles.form}>
            <fieldset disabled={pending} className={styles.fields}>
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
              <Input label={t.contact.name} name="name" autoComplete="name" required maxLength={limits.name}
                placeholder={t.contact.namePlaceholder} {...fieldError("name")} />
              <Input label={copy.company} name="company" autoComplete="organization" maxLength={limits.company} />
              <Input label={t.contact.phone} type="tel" name="phone" autoComplete="tel" required maxLength={limits.phone}
                placeholder="+7 (___) ___-__-__" {...fieldError("phone")} />
              <Input label={copy.email} type="email" name="email" autoComplete="email" maxLength={limits.email}
                placeholder="email@example.com" {...fieldError("email")} />
              <Input label={copy.city} name="city" autoComplete="address-level2" maxLength={limits.city} />
              <Select label={t.contact.service} name="service" required options={options.service}
                value={service} onChange={(event) => setService(event.target.value)} />
              {training && (
                <details className={styles.picker}>
                  <summary>
                    {copy.programs} · {programs.length || copy.choose}
                    {programs.length > 0 && (
                      <span>{catalog.filter(({ slug }) => programs.includes(slug)).map(({ title }) => title).join(" · ")}</span>
                    )}
                  </summary>
                  <div>
                    {catalog.map(({ slug, title }) => (
                      <label key={slug}>
                        <input type="checkbox" name="programs" value={slug} checked={programs.includes(slug)}
                          onChange={(event) => setPrograms(event.target.checked
                            ? [...programs, slug] : programs.filter((id) => id !== slug))} />
                        {title}
                      </label>
                    ))}
                  </div>
                </details>
              )}
              {training && (
                <Select label={copy.package} name="package" value={plan} onChange={(event) => setPlan(event.target.value)}
                  placeholder={copy.undecided} options={packages.map((item) => ({ value: item, label: item }))} />
              )}
              {training && (
                <Input label={t.contact.participants} name="participants" type="number" inputMode="numeric"
                  required min={1} max={99999} placeholder={t.contact.participantsPlaceholder} {...fieldError("participants")} />
              )}
              <Select label={t.contact.aiLevel} labelClassName={!training ? styles.wide : undefined} name="aiLevel"
                required={training} defaultValue="" options={options.aiLevel}
                placeholder={t.contact.aiLevelPlaceholder} {...fieldError("aiLevel")} />
              {training && (
                <Select label={t.contact.format} name="format" required defaultValue="" options={options.format}
                  placeholder={t.contact.formatPlaceholder} {...fieldError("format")} />
              )}
              <label className={styles.wide}>{t.contact.comment}
                <textarea name="comment" rows={2} maxLength={limits.comment} placeholder={t.contact.commentPlaceholder} />
              </label>
              <label className={styles.consent}>
                <input type="checkbox" name="consent" required {...fieldError("consent")} />
                <span>{copy.consent}{" "}
                  <a href={policyUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                    {t.contact.consentLink}
                  </a>. *
                </span>
              </label>
            </fieldset>
            <p className="text-xs leading-relaxed text-slate-600">{copy.hint}</p>
            {error && <p id={`${formId}-error`} role="alert" className="text-sm font-medium text-red-800">{copy.errors[error]}</p>}
            {ready && <p role="status" className="text-sm font-medium text-teal-800">{copy.ready}</p>}
            <button type="submit" disabled={pending} className={styles.submit}>
              <WhatsAppIcon className="h-5 w-5 shrink-0" />
              {pending ? copy.busy : ready ? copy.open : copy.prepare}
            </button>
          </Form>
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-slate-600">{t.contact.label}</h3>
            <ContactDetails />
          </div>
        </div>
      </Container>
    </section>
  );
}
