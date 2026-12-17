import { localeOrder, type Locale } from "./types";

export const achievements = {
  trainees: 270,
  years: 15,
  languages: localeOrder.length,
};

const shared = {
  areas: ["AI", "IT MANAGEMENT", "DIGITAL TRANSFORMATION"],
  languages: "RU / KZ / EN",
  assistant: "iStep AI",
  product: "CRM",
  indicator: "KPI",
};

const ruPlurals = new Intl.PluralRules("ru");

const ru = {
  ...shared,
  title: "Курсы ИИ и вайб-кодинга",
  bridge: "в Астане",
  accent: "и онлайн",
  lead: "ТОО «iStep» проводит корпоративное обучение искусственному интеллекту и вайб-кодингу для команд и руководителей. Занятия проходят в Астане и онлайн по Казахстану и всему миру.",
  note: "Практические программы с адаптацией под задачи вашей компании.",
  contact: "Получить программу и стоимость",
  examples: "Посмотреть примеры решений",
  format: "Очно и онлайн",
  location: "Казахстан и другие страны",
  stats: "iStep в цифрах",
  trainees: "сотрудников корпоративного сектора прошли обучение у нашей команды",
  years: "лет профессионального опыта ведущих экспертов",
  programs: (count: number): string => {
    switch (ruPlurals.select(count)) {
      case "one": return "образовательная программа";
      case "few": return "образовательные программы";
      default: return "образовательных программ";
    }
  },
  trainingLanguages: "языка обучения",
  crm: {
    description: "Демонстрация: ИИ создаёт CRM по запросу, подключает аналитику и показывает продажи выбранного менеджера. Данные вымышлены.",
    pause: "Приостановить анимацию",
    resume: "Продолжить анимацию",
    demo: "Демо",
    stages: ["Запрос к ИИ", "Создание CRM", "Сборка дашборда", "Анализ продаж", "Учебный прототип готов"],
    prompt: "Создай CRM-систему для отдела продаж на 14 менеджеров. Добавь учёт клиентов, контроль продаж, KPI, план-факт и аналитику для руководителя.",
    checks: ["Структура данных создана", "Интерфейс разработан", "Роли пользователей настроены", "Аналитика подключена"],
    overview: "Отдел продаж",
    sales: "Продажи",
    clients: "Клиенты",
    deals: "Сделки",
    target: "План",
    chart: "Динамика продаж",
    funnel: "Воронка продаж",
    ranking: "Рейтинг менеджеров",
    details: "Сделки менеджера",
    managers: ["Алия С.", "Арман К.", "Дана Т."],
    accounts: ["Астана", "Алматы", "Атырау"],
    months: ["Янв", "Фев", "Мар", "Апр", "Май", "Июн"],
    million: "млн",
  },
};

const kz: typeof ru = {
  ...shared,
  title: "ЖИ және вайб-кодинг",
  bridge: "Астанада",
  accent: "және онлайн",
  lead: "«iStep» ЖШС командалар мен басшыларға жасанды интеллект және вайб-кодинг бойынша корпоративтік оқыту өткізеді. Сабақтар Астанада және Қазақстан мен бүкіл әлем бойынша онлайн өтеді.",
  note: "Практикалық бағдарламаларды компанияңыздың міндеттеріне бейімдейміз.",
  contact: "Бағдарлама мен бағасын алу",
  examples: "Шешімдер мысалдарын көру",
  format: "Офлайн және онлайн",
  location: "Қазақстан және басқа елдер",
  stats: "iStep сандармен",
  trainees: "корпоративтік сектор қызметкері біздің командадан білім алды",
  years: "жыл — жетекші сарапшылардың кәсіби тәжірибесі",
  programs: () => "білім беру бағдарламасы",
  trainingLanguages: "оқыту тілі",
  crm: {
    description: "Демо: ЖИ сұрау бойынша CRM жасайды, аналитиканы қосып, таңдалған менеджердің сатылымдарын көрсетеді. Деректер ойдан шығарылған.",
    pause: "Анимацияны кідірту",
    resume: "Анимацияны жалғастыру",
    demo: "Демо",
    stages: ["ЖИ-ге сұрау", "CRM жасау", "Дашборд құрастыру", "Сатылымды талдау", "Оқу прототипі дайын"],
    prompt: "14 менеджері бар сату бөліміне CRM жүйесін жаса. Клиенттерді есепке алуды, сатылымды бақылауды, KPI, жоспар мен нақты нәтижені салыстыруды және басшыға арналған аналитиканы қос.",
    checks: ["Деректер құрылымы жасалды", "Интерфейс әзірленді", "Пайдаланушы рөлдері бапталды", "Аналитика қосылды"],
    overview: "Сату бөлімі",
    sales: "Сатылым",
    clients: "Клиенттер",
    deals: "Мәмілелер",
    target: "Жоспар",
    chart: "Сатылым динамикасы",
    funnel: "Сату құйғышы",
    ranking: "Менеджерлер рейтингі",
    details: "Менеджер мәмілелері",
    managers: ["Әлия С.", "Арман Қ.", "Дана Т."],
    accounts: ["Астана", "Алматы", "Атырау"],
    months: ["Қаң", "Ақп", "Нау", "Сәу", "Мам", "Мау"],
    million: "млн",
  },
};

const en: typeof ru = {
  ...shared,
  title: "AI and vibe coding courses",
  bridge: "in Astana",
  accent: "and online",
  lead: "iStep provides corporate artificial intelligence and vibe coding training for teams and managers. Sessions run in Astana and online across Kazakhstan and worldwide.",
  note: "Hands-on training tailored to your company’s needs.",
  contact: "Get the program and pricing",
  examples: "Explore sample solutions",
  format: "In person and online",
  location: "Kazakhstan and beyond",
  stats: "iStep in numbers",
  trainees: "corporate employees trained by our team",
  years: "years of professional experience among our leading experts",
  programs: (count) => count === 1 ? "training program" : "training programs",
  trainingLanguages: "languages of instruction",
  crm: {
    description: "Demo: AI builds a CRM from a prompt, adds analytics and displays sales for a selected manager. All data is fictional.",
    pause: "Pause animation",
    resume: "Resume animation",
    demo: "Demo",
    stages: ["AI prompt", "Creating CRM", "Building dashboard", "Sales analysis", "Training prototype ready"],
    prompt: "Create a CRM for a sales team of 14. Add customer records, sales tracking, KPIs, actuals vs. targets and analytics for the team lead.",
    checks: ["Data structure created", "Interface built", "User roles configured", "Analytics connected"],
    overview: "Sales team",
    sales: "Sales",
    clients: "Clients",
    deals: "Deals",
    target: "Target",
    chart: "Sales trend",
    funnel: "Sales funnel",
    ranking: "Manager rankings",
    details: "Manager’s deals",
    managers: ["Aliya S.", "Arman K.", "Dana T."],
    accounts: ["Astana", "Almaty", "Atyrau"],
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    million: "M",
  },
};

export const heroCopy: Record<Locale, typeof ru> = { ru, kz, en };
export type CrmCopy = typeof ru.crm;
