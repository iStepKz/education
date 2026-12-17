export type Locale = "ru" | "en" | "kz";

export const localeOrder: Locale[] = ["en", "ru", "kz"];

export const localeLabel: Record<Locale, "EN" | "RU" | "KZ"> = {
  en: "EN",
  ru: "RU",
  kz: "KZ",
};

export const htmlLang: Record<Locale, string> = {
  en: "en",
  ru: "ru",
  kz: "kk",
};

export const ogLocale: Record<Locale, string> = {
  en: "en_US",
  ru: "ru_KZ",
  kz: "kk_KZ",
};

export type Dictionary = {
  languageLabel: string;
  meta: {
    homeTitle: string;
    homeDescription: string;
    homeOgDescription: string;
    layoutDescription: string;
    courseTitle: string;
    courseDescription: string;
  };
  nav: {
    home: string;
    about: string;
    services: string;
    corporate: string;
    team: string;
    contacts: string;
    enroll: string;
    openMenu: string;
    closeMenu: string;
    menu: string;
  };
  hero: {
    badge: string;
    title: string;
    lead: string;
    cta: string;
    live: string;
  };
  why: {
    label: string;
    title: string;
    description: string;
    reasons: { title: string; description: string }[];
  };
  services: {
    title: string;
    description: string;
    more: string;
    items: {
      icon: string;
      title: string;
      subtitle: string;
      description: string;
      features: string[];
      priceAmount: string;
      priceNote: string;
    }[];
  };
  scenarios: {
    label: string;
    title: string;
    description: string;
    department: string;
    practice: string;
    check: string;
    rows: { department: string; practice: string; check: string }[];
  };
  corporate: {
    title: string;
    description: string;
    chips: string[];
  };
  team: {
    label: string;
    title: string;
    description: string;
    stat: string;
    competencies: string;
    certifications: string;
    experts: {
      role: string;
      focus: string;
      summary: string;
      competencies: string[];
      certifications: string[];
    }[];
  };
  contact: {
    label: string;
    title: string;
    description: string;
    phone: string;
    email: string;
    addressLabel: string;
    address: string;
    instagram: string;
    name: string;
    namePlaceholder: string;
    service: string;
    servicePlaceholder: string;
    serviceOptions: { value: string; label: string }[];
    participants: string;
    participantsPlaceholder: string;
    aiLevel: string;
    aiLevelPlaceholder: string;
    aiLevelOptions: { value: string; label: string }[];
    format: string;
    formatPlaceholder: string;
    formatOptions: { value: string; label: string }[];
    comment: string;
    commentPlaceholder: string;
    consentBefore: string;
    consentLink: string;
    messageTitle: string;
    submit: string;
  };
  footer: {
    about: string;
    legalName: string;
    contacts: string;
    social: string;
    rights: string;
    privacy: string;
  };
  whatsapp: string;
  course: {
    eyebrow: string;
    title: string;
    lead: string;
    enroll: string;
    allServices: string;
    audienceTitle: string;
    audienceDescription: string;
    audience: string[];
    tasksTitle: string;
    tasksDescription: string;
    tasks: { department: string; text: string }[];
    programTitle: string;
    programDescription: string;
    program: { title: string; items: string[] }[];
    outcomesTitle: string;
    outcomesDescription: string;
    outcomes: string[];
    formatTitle: string;
    durationLabel: string;
    duration: string;
    formatLabel: string;
    format: string;
    price: string;
    priceNote: string;
    priceDetails: string;
    teachersTitle: string;
    teachersDescription: string;
    teachers: { role: string; focus: string }[];
    teachersLink: string;
    faqTitle: string;
    faq: { question: string; answer: string }[];
    formSubject: string;
    jsonLdName: string;
    jsonLdDescription: string;
    offerDescription: string;
    placeName: string;
  };
};
