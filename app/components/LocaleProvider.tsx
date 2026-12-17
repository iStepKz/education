"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { dictionaries, htmlLang, type Dictionary, type Locale } from "@/lib/i18n";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Dictionary;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  locale: initialLocale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState(initialLocale);

  useEffect(() => {
    setLocaleState(initialLocale);
  }, [initialLocale]);

  const t = dictionaries[locale];

  useEffect(() => {
    document.documentElement.lang = htmlLang[locale];
    const isCourse = window.location.pathname.startsWith("/ai-vibe-coding-astana");
    document.title = isCourse ? t.meta.courseTitle : t.meta.homeTitle;
  }, [locale, t]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      t,
      setLocale: (next) => {
        if (next === locale) return;
        document.cookie = `istep-locale=${next};path=/;max-age=31536000;SameSite=Lax`;
        setLocaleState(next);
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
