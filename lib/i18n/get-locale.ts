import { cookies } from "next/headers";
import type { Locale } from "./types";

export async function getLocale(): Promise<Locale> {
  const jar = await cookies();
  const value = jar.get("istep-locale")?.value;
  if (value === "en" || value === "kz" || value === "ru") return value;
  return "ru";
}
