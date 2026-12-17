import type { Metadata } from "next";
import { ogLocale, type Locale } from "./i18n/types";
import { SITE_URL, siteName } from "./site";

export function alternates(path: string, locale: Locale) {
  const base = `${SITE_URL}${path}`;
  const urls = { ru: base, kz: `${base}?lang=kk`, en: `${base}?lang=en` };
  return {
    canonical: urls[locale],
    languages: { ru: urls.ru, kk: urls.kz, en: urls.en, "x-default": base },
  };
}

export function withLocale(href: string, locale: Locale) {
  if (locale === "ru" || !href.startsWith("/") || href.startsWith("//")) return href;
  const hashIndex = href.indexOf("#");
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : "";
  const path = hashIndex >= 0 ? href.slice(0, hashIndex) || "/" : href;
  const lang = locale === "kz" ? "kk" : "en";
  const joiner = path.includes("?") ? "&" : "?";
  return `${path}${joiner}lang=${lang}${hash}`;
}

export function pageMetadata({
  path,
  locale,
  title,
  description,
}: {
  path: string;
  locale: Locale;
  title: string;
  description: string;
}): Metadata {
  const urls = alternates(path, locale);
  const localeCode = ogLocale[locale];

  return {
    title: { absolute: title },
    description,
    alternates: urls,
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: urls.canonical,
      type: "website",
      siteName,
      locale: localeCode,
      alternateLocale: Object.values(ogLocale).filter(item => item !== localeCode),
      images: [{ url: "/images/logo.png", alt: siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/logo.png"],
    },
  };
}
