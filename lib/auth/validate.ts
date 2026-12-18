const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function cleanText(value: unknown, max: number) {
  if (typeof value !== "string" || value.length > max) return null;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (!trimmed || /[\p{Cc}\p{Cs}]/u.test(trimmed)) return null;
  return trimmed;
}

export function cleanEmail(value: unknown) {
  const email = cleanText(value, 254)?.toLowerCase() ?? null;
  return email && emailPattern.test(email) ? email : null;
}

export function cleanPhone(value: unknown) {
  if (value == null || value === "") return "";
  const phone = cleanText(value, 30);
  if (!phone || !/^\+?[\d ()-]+$/.test(phone)) return null;
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15 ? phone : null;
}

export function cleanPassword(value: unknown) {
  if (typeof value !== "string" || value.length < 12 || value.length > 128) return null;
  if (/[\p{Cc}\p{Cs}]/u.test(value)) return null;
  return value;
}

export function cleanOptional(value: unknown, max: number) {
  if (value == null || value === "") return "";
  return cleanText(value, max);
}
