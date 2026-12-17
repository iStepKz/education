"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo } from "react";
import { dictionaries, htmlLang, type Dictionary, type Locale } from "@/lib/i18n";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Dictionary;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const t = dictionaries[locale];

  useEffect(() => {
    document.documentElement.lang = htmlLang[locale];
    document.cookie = `istep-locale=${locale};path=/;max-age=31536000;SameSite=Lax`;
  }, [locale]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      t,
      setLocale: (next) => {
        if (next === locale) return;
        const url = new URL(window.location.href);
        if (next === "ru") url.searchParams.delete("lang");
        else url.searchParams.set("lang", htmlLang[next]);
        const search = url.searchParams.toString();
        const href = `${url.pathname}${search ? `?${search}` : ""}${url.hash}`;
        const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        document.cookie = `istep-locale=${next};path=/;max-age=31536000;SameSite=Lax`;
        if (href !== current) router.replace(href, { scroll: false });
        // Locale lives in a cookie and a request header, so the cached server tree
        // must be refetched even when the visible URL changes.
        router.refresh();
      },
    }),
    [locale, router, t],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useI18n() {
  const value = useContext(LocaleContext);
  if (!value) {
    throw new Error("useI18n must be used within LocaleProvider");
  }
  return value;
}
