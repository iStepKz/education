import { en } from "./en";
import { kz } from "./kz";
import { ru } from "./ru";
import type { Dictionary, Locale } from "./types";

export const dictionaries: Record<Locale, Dictionary> = { ru, en, kz };

export type { Dictionary, Locale } from "./types";
export { htmlLang, localeLabel, localeOrder, ogLocale } from "./types";
