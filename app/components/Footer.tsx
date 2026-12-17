"use client";

import Image from "next/image";
import Link from "next/link";
import { getCatalogLabels, getCategories } from "@/lib/catalog";
import { navigation } from "@/lib/i18n/navigation";
import { policyUrl } from "@/lib/proposal/validation";
import { EMAIL, INSTAGRAM_HANDLE, INSTAGRAM_URL, PHONE_DISPLAY, SITE_URL, siteName } from "@/lib/site";
import { htmlLang } from "@/lib/i18n";
import { withLocale } from "@/lib/seo";
import { usePathname } from "next/navigation";
import { useI18n } from "./LocaleProvider";
import { CategoryLink, ProposalLink } from "./Navigation";
import { WhatsAppLink } from "./WhatsAppLink";
import { Container } from "./ui/Container";
import styles from "./Shell.module.css";

export function Footer() {
  const { locale, t } = useI18n();
  const copy = navigation[locale];
  const pathname = usePathname();
  const languageLinks = [
    { locale: "ru" as const, label: "Русский" },
    { locale: "kz" as const, label: "Қазақша" },
    { locale: "en" as const, label: "English" },
  ];

  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.footerTop}>
          <Link href={withLocale("/#home", locale)} className={styles.footerLogo} aria-label={`${siteName} — ${t.nav.home}`}>
            <Image src="/images/logo.png" alt={siteName} width={608} height={731} />
          </Link>
          <button
            type="button"
            className={styles.up}
            onClick={() => {
              document.querySelector<HTMLElement>(`.${styles.logo}`)?.focus({ preventScroll: true });
              window.scrollTo({ top: 0 });
            }}
          >
            {copy.backToTop}
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none">
              <path d="M10 17V3m-6 6 6-6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div className={styles.columns}>
          <nav aria-label={copy.company}>
            <h2>{copy.company}</h2>
            <Link href={withLocale("/#about", locale)}>{t.nav.about}</Link>
            <Link href={withLocale("/#team", locale)}>{copy.team}</Link>
            <Link href={withLocale("/#faq", locale)}>{copy.faq}</Link>
            <Link href={withLocale("/#contact", locale)}>{t.nav.contacts}</Link>
          </nav>
          <nav aria-label={getCatalogLabels(locale).catalog}>
            <h2>{getCatalogLabels(locale).catalog}</h2>
            {getCategories(locale).map((category, index) => (
              <CategoryLink key={category} index={index} />
            ))}
            <CategoryLink />
          </nav>
          <nav aria-label={copy.solutions}>
            <h2>{copy.solutions}</h2>
            <Link href={withLocale("/#demos", locale)}>{copy.solutions}</Link>
            <Link href={withLocale("/#corporate", locale)}>{t.nav.corporate}</Link>
            <Link href={withLocale("/#packages", locale)}>{copy.packages}</Link>
            <ProposalLink />
          </nav>
          <section>
            <h2>{t.footer.contacts}</h2>
            <address>
              <a href={`tel:${PHONE_DISPLAY.replace(/[^\d+]/g, "")}`}>{PHONE_DISPLAY}</a>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <WhatsAppLink showLabel />
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                {t.contact.instagram} {INSTAGRAM_HANDLE}
              </a>
              <p>{t.contact.address}</p>
            </address>
          </section>
          <section>
            <h2>{copy.legal}</h2>
            <p>{t.footer.legalName}</p>
            <p>{copy.bin} 260740041381</p>
            <a href={policyUrl} target="_blank" rel="noopener noreferrer" hrefLang="ru">
              {t.footer.privacy} (PDF)
            </a>
          </section>
        </div>

        <nav className={styles.languagesFooter} aria-label={t.languageLabel}>
          {languageLinks.map(item => (
            <a
              key={item.locale}
              href={withLocale(pathname, item.locale)}
              hrefLang={htmlLang[item.locale]}
              aria-current={item.locale === locale ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className={styles.copyright}>
          <p>&copy; {new Date().getFullYear()} {t.footer.legalName}. {t.footer.rights}</p>
          <a href={SITE_URL}>{new URL(SITE_URL).hostname}</a>
        </div>
      </Container>
    </footer>
  );
}
