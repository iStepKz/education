import { getPrograms } from "@/lib/catalog";
import { dictionaries, localeLabel, type Locale } from "@/lib/i18n";
import { proposalCopy } from "@/lib/i18n/proposal";
import { formats, levels, services, type Proposal } from "./validation";

// The original contact dictionaries use translated values as IDs. Keep stable
// values across language switches, and display the same labels in WhatsApp.
export function proposalOptions(locale: Locale) {
  const { contact } = dictionaries[locale];
  return {
    service: services.map((value, i) => ({
      value,
      label: value === "training" ? proposalCopy[locale].training : contact.serviceOptions[i].label,
    })),
    aiLevel: levels.map((value, i) => ({ value, label: contact.aiLevelOptions[i].label })),
    format: formats.map((value, i) => ({ value, label: contact.formatOptions[i].label })),
  };
}

export function proposalMessage(data: Proposal, validatedAt: string) {
  const t = dictionaries[data.locale];
  const copy = proposalCopy[data.locale];
  const options = proposalOptions(data.locale);
  const programs = getPrograms(data.locale)
    .filter(({ slug }) => data.programs.includes(slug))
    .map(({ title }) => title);
  const fields = [
    [t.contact.name, data.name],
    [copy.company, data.company],
    [t.contact.phone, data.phone],
    [copy.email, data.email],
    [copy.city, data.city],
    [t.contact.service, options.service.find(({ value }) => value === data.service)?.label],
    [copy.programs, programs.join("; ")],
    [copy.package, data.package],
    [t.contact.participants, data.participants],
    [t.contact.aiLevel, options.aiLevel.find(({ value }) => value === data.aiLevel)?.label],
    [t.contact.format, options.format.find(({ value }) => value === data.format)?.label],
    [t.contact.comment, data.comment],
    [t.languageLabel, localeLabel[data.locale]],
    [copy.consentRecord, `${data.policyVersion}, ${validatedAt}`],
  ];
  const lines = fields.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
  return [t.contact.messageTitle, "", ...lines].join("\n");
}
