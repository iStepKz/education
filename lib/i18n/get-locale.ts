import { cookies, headers } from "next/headers";
import type { Locale } from "./types";

export async function getLocale(): Promise<Locale> {
  const [jar, request] = await Promise.all([cookies(), headers()]);
  const value = request.get("x-istep-locale") ?? jar.get("istep-locale")?.value;
  if (value === "en" || value === "kz" || value === "ru") return value;
  return "ru";
}
