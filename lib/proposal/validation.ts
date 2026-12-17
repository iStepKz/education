import { getPrograms } from "@/lib/catalog";
import { localeOrder } from "@/lib/i18n/types";

export const packages = ["START", "BUSINESS", "ENTERPRISE"] as const;
export const services = ["training", "website", "assistants", "other"] as const;
export const levels = ["none", "sometimes", "regular"] as const;
export const formats = ["online", "offline", "onsite"] as const;
export const limits = { name: 80, company: 120, city: 80, email: 254, phone: 30, comment: 600 };
export const policyUrl = "/politika-konfidencialnosti.pdf";
// Update with the Git blob ID when the approved PDF changes.
export const policyVersion = "47cb9ad09649";

export function isChoice<T extends string>(choices: readonly T[], value: unknown): value is T {
  return typeof value === "string" && choices.some((choice) => choice === value);
}

function text(value: unknown, max: number, multiline = false) {
  if (typeof value !== "string" || value.length > max) return null;
  const trimmed = value.trim();
  const singleLine = multiline ? trimmed.replace(/\r\n?|\n/g, " ") : trimmed;
  if (/[\p{Cc}\p{Cs}\u2028\u2029\u202a-\u202e\u2066-\u2069]/u.test(singleLine)) return null;
  return singleLine.replace(/\s+/g, " ");
}

export function validateProposal(input: unknown) {
  if (typeof input !== "object" || !input || Array.isArray(input)) return "invalid";
  const data = input as Record<string, unknown>;
  const { locale, service, aiLevel, format, participants, programs, consent, website } = data;
  if (!isChoice(localeOrder, locale) || website !== "" || !isChoice(services, service)) return "invalid";
  const name = text(data.name, limits.name);
  const company = text(data.company, limits.company);
  const city = text(data.city, limits.city);
  const phone = text(data.phone, limits.phone);
  const email = text(data.email, limits.email);
  const comment = text(data.comment, limits.comment, true);
  if (!name || !/\p{L}/u.test(name)) return "name";
  if (company === null || city === null || comment === null) return "invalid";
  if (!phone || !/^\+?[\d ()-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, ""))) {
    return "phone";
  }
  if (email === null || (email && !/^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/.test(email))) {
    return "email";
  }

  const training = service === "training";
  if (typeof participants !== "string" || (training ? !/^[1-9]\d{0,4}$/.test(participants) : participants !== "")) {
    return "participants";
  }
  if (aiLevel !== "" && !isChoice(levels, aiLevel)) return "aiLevel";
  if (training && !aiLevel) return "aiLevel";
  if (format !== "" && !isChoice(formats, format)) return "format";
  if (training !== Boolean(format)) return "format";
  const plan = data.package;
  if (plan !== "" && (!training || !isChoice(packages, plan))) return "invalid";
  const catalog = getPrograms(locale);
  if (
    !Array.isArray(programs) || programs.length > (training ? catalog.length : 0) ||
    new Set(programs).size !== programs.length ||
    !programs.every((slug) => catalog.some((item) => item.slug === slug))
  ) return "invalid";
  if (consent !== true || data.policyVersion !== policyVersion) return "consent";

  return {
    locale, name, company, phone, email, city, service, participants, aiLevel, format,
    programs: catalog.filter((item) => programs.includes(item.slug)).map((item) => item.slug),
    package: plan, comment, consent, policyVersion, website: "",
  };
}

export type Proposal = Exclude<ReturnType<typeof validateProposal>, string>;
