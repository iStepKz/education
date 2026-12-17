import type { Locale } from "./types";

export const navigationLocales: Locale[] = ["ru", "kz", "en"];

const ru = {
  navigation: "Основная навигация",
  company: "О компании",
  team: "Эксперты",
  solutions: "Решения для бизнеса",
  packages: "Пакеты обучения",
  faq: "Частые вопросы",
  legal: "Юридическая информация",
  bin: "БИН",
  backToTop: "Вернуться наверх",
  accessibility: "Настройки для слабовидящих",
  fontSize: "Размер текста",
  contrast: "Повышенный контраст",
  reset: "Сбросить настройки",
  close: "Закрыть",
};

export const navigation: Record<Locale, typeof ru> = {
  ru,
  kz: {
    navigation: "Негізгі навигация",
    company: "Компания туралы",
    team: "Сарапшылар",
    solutions: "Бизнеске арналған шешімдер",
    packages: "Оқыту пакеттері",
    faq: "Жиі қойылатын сұрақтар",
    legal: "Құқықтық ақпарат",
    bin: "БСН",
    backToTop: "Жоғарыға оралу",
    accessibility: "Нашар көретіндерге арналған баптаулар",
    fontSize: "Мәтін өлшемі",
    contrast: "Жоғары контраст",
    reset: "Баптауларды қалпына келтіру",
    close: "Жабу",
  },
  en: {
    navigation: "Main navigation",
    company: "Company",
    team: "Experts",
    solutions: "Business solutions",
    packages: "Training packages",
    faq: "Frequently asked questions",
    legal: "Legal information",
    bin: "BIN",
    backToTop: "Back to top",
    accessibility: "Low vision settings",
    fontSize: "Text size",
    contrast: "High contrast",
    reset: "Reset settings",
    close: "Close",
  },
};
