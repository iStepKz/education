import { htmlLang, type Locale } from "@/lib/i18n/types";
import { INSTAGRAM_URL, SITE_URL, siteName } from "@/lib/site";
import { getCategories, getPrograms } from "@/lib/catalog";
import { corporate } from "@/lib/i18n/corporate";
import { withLocale } from "@/lib/seo";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const organizationContact = {
  email: "info@istep.kz",
  telephone: "+7-701-807-97-71",
  streetAddress: "ул. Мухамедханова, 6",
  addressLocality: "Астана",
  addressCountry: "KZ",
} as const;

export function getOrganizationJsonLd(locale: Locale = "ru") {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    additionalType: "https://schema.org/EducationalOrganization",
    "@id": ORGANIZATION_ID,
    name: siteName,
    legalName: 'ТОО «iStep»',
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo.png`,
    email: organizationContact.email,
    telephone: organizationContact.telephone,
    sameAs: [INSTAGRAM_URL],
    address: {
      "@type": "PostalAddress",
      streetAddress: organizationContact.streetAddress,
      addressLocality: organizationContact.addressLocality,
      addressCountry: organizationContact.addressCountry,
    },
    areaServed: [
      { "@type": "City", name: organizationContact.addressLocality },
      { "@type": "Country", name: "Kazakhstan" },
      { "@type": "Place", name: "Worldwide online" },
    ],
    availableLanguage: ["kk", "ru", "en"],
    knowsAbout: getCategories(locale),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      telephone: organizationContact.telephone,
      email: organizationContact.email,
      areaServed: "KZ",
      availableLanguage: ["kk", "ru", "en"],
    },
  };
}

export function getWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: siteName,
    alternateName: "istep.kz",
    url: SITE_URL,
    inLanguage: ["ru", "kk", "en"],
    publisher: {
      "@id": ORGANIZATION_ID,
    },
  };
}

export function getCourseListJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "iStep",
    inLanguage: htmlLang[locale],
    numberOfItems: getPrograms(locale).length,
    itemListElement: getPrograms(locale).map((program, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: program.title,
      url: `${SITE_URL}${withLocale(`/courses/${program.slug}`, locale)}`,
    })),
  };
}

export function getFaqJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: htmlLang[locale],
    mainEntity: corporate[locale].faq.items.map(item => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function getOrganizationProviderReference() {
  return {
    "@id": ORGANIZATION_ID,
  };
}
