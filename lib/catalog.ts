import type { Locale } from "./i18n/types";
import { categoryKeys, records, type CatalogDictionary, type Slug } from "./catalog/model";
import { ru } from "./catalog/ru";
import { kz } from "./catalog/kz";
import { en } from "./catalog/en";

const translations: Record<Locale, CatalogDictionary> = { ru, kz, en };

export function getCategories(locale: Locale): string[] {
  return categoryKeys.map(key => translations[locale].categories[key]);
}

export function getCatalogLabels(locale: Locale) {
  return translations[locale].labels;
}

function formatDuration(hours: number, locale: Locale) {
  if (locale === "kz") return `${hours} сағ`;
  if (locale === "en") return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  const mod10 = hours % 10;
  const mod100 = hours % 100;
  const word = mod10 === 1 && mod100 !== 11
    ? "час"
    : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
      ? "часа"
      : "часов";
  return `${hours} ${word}`;
}

export function getPrograms(locale: Locale) {
  const t = translations[locale];

  return (Object.keys(records) as Slug[])
    .filter(slug => records[slug].published)
    .map(slug => {
      const { category, level, hours } = records[slug];
      return {
        slug,
        ...t.programs[slug],
        category: t.categories[category],
        level: t.levels[level],
        hours,
        duration: formatDuration(hours, locale),
        format: t.format,
      };
    });
}

export type Program = ReturnType<typeof getPrograms>[number];
