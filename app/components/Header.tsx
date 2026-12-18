"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { htmlLang, localeLabel } from "@/lib/i18n";
import { accountCopy } from "@/lib/i18n/account";
import { navigationLocales } from "@/lib/i18n/navigation";
import { withLocale } from "@/lib/seo";
import { siteName } from "@/lib/site";
import { Accessibility } from "./Accessibility";
import { useI18n } from "./LocaleProvider";
import { Navigation, ProposalLink } from "./Navigation";
import styles from "./Shell.module.css";

export function Header({ accountEnabled = false, signedIn = false }: { accountEnabled?: boolean; signedIn?: boolean }) {
  const { locale, setLocale, t } = useI18n();
  const account = accountCopy[locale];
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={styles.header} data-scrolled={isScrolled}>
      <div className={styles.bar}>
        <Link href={withLocale("/#home", locale)} className={styles.logo} aria-label={`${siteName} — ${t.nav.home}`}>
          <Image src="/images/logo.png" alt={siteName} width={608} height={731} loading="eager" />
        </Link>
        <Navigation />
        <div className={styles.actions}>
          <div role="group" aria-label={t.languageLabel} className={styles.languages}>
            {navigationLocales.map(code => (
              <button
                type="button"
                key={code}
                lang={htmlLang[code]}
                aria-pressed={locale === code}
                onClick={() => setLocale(code)}
              >
                {localeLabel[code]}
              </button>
            ))}
          </div>
          <Accessibility />
          {accountEnabled && (
            <Link href={signedIn ? "/dashboard" : "/login"} className={styles.accountLink}>
              {signedIn ? account.cabinet : account.login}
            </Link>
          )}
          <ProposalLink />
        </div>
      </div>
    </header>
  );
}
