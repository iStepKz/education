import type { Answers, Diagnosis, Question } from "../tools/diagnostics";
import type { Locale } from "./types";

type DiagnosticsCopy = {
  eyebrow: string;
  title: string;
  intro: string;
  step: string;
  back: string;
  next: string;
  finish: string;
  restart: string;
  questions: Record<Question, string>;
  options: Record<Answers[Question], string>;
  level: string;
  levels: Record<Diagnosis["level"], string>;
  scoring: string;
  priorities: string;
  actions: Record<Diagnosis["next"], string>;
  tasks: Record<Answers["task"], string>;
  goals: Record<Answers["goal"], string>;
  format: string;
  formats: Record<Diagnosis["format"], string>;
  programs: string;
  contact: string;
  print: string;
};

export const diagnosticsCopy: Record<Locale, DiagnosticsCopy> = {
  ru: {
    eyebrow: "Диагностика готовности к ИИ",
    title: "Насколько ваша компания готова к внедрению ИИ?",
    intro: "Ответьте на 7 вопросов и получите план обучения. Ответы остаются в браузере, контакты не нужны.",
    step: "Вопрос", back: "Назад", next: "Далее", finish: "Показать результат", restart: "Пройти заново",
    questions: {
      size: "Сколько сотрудников в компании?", industry: "В какой сфере вы работаете?",
      usage: "Как команда использует ИИ?", policy: "Есть ли в компании правила работы с ИИ?",
      task: "Что вы хотите автоматизировать в первую очередь?",
      skills: "Какие цифровые навыки есть у большинства сотрудников?",
      goal: "Что для вас важнее всего на следующем этапе?",
    },
    options: {
      small: "До 20 человек", medium: "21–100 человек", large: "101–500 человек", enterprise: "Более 500 человек",
      finance: "Финансы и учёт", legal: "Юридические услуги", tech: "ИТ и разработка", retail: "Торговля и маркетинг",
      public: "Госсектор и образование", other: "Другая сфера",
      none: "Пока нет", trial: "Пробуем отдельные инструменты", regular: "Регулярно решаем задачи", integrated: "ИИ встроен в процессы",
      draft: "Правила в разработке", approved: "Утверждены и доступны всем", reviewed: "Обучаем и проверяем соблюдение",
      documents: "Документы и переписку", reports: "Отчётность и анализ данных", content: "Маркетинг и контент",
      hr: "Подбор и адаптацию персонала", workflow: "Обработку обращений", development: "Создание приложений",
      basic: "Почта и поиск информации", office: "Документы и таблицы", data: "Аналитика и дашборды", advanced: "Код и интеграции",
      productivity: "Сократить рутинную работу", safety: "Защитить данные", analytics: "Принимать решения на основе данных", scale: "Расширить применение ИИ",
    },
    level: "Предварительный уровень готовности",
    levels: { start: "Первые шаги", pilot: "Пилотный этап", growth: "Развитие практики", mature: "Системное применение" },
    scoring: "Оценка в равных долях учитывает применение ИИ, корпоративные правила и цифровые навыки.",
    priorities: "Приоритетные направления",
    actions: {
      rules: "Определите допустимые данные и правила проверки ответов ИИ.",
      basics: "Проведите практикум по составлению запросов и проверке фактов.",
      pilot: "Назначьте владельца пилота и проведите пробный запуск в одном отделе.",
      measure: "Сравните качество и затраты времени до и после внедрения ИИ.",
    },
    tasks: {
      documents: "Соберите шаблоны писем и резюме документов.", reports: "Проверьте автоматическую сводку на знакомом отчёте.",
      content: "Подготовьте контент-план с проверкой редактором.", hr: "Составьте план адаптации нового сотрудника.",
      workflow: "Протестируйте сортировку обезличенных обращений.", development: "Создайте прототип внутреннего приложения.",
    },
    goals: {
      productivity: "Замерьте экономию минут на одной повторяющейся задаче.", safety: "Согласуйте список разрешённых инструментов.",
      analytics: "Выберите показатели и сверяйте выводы с первичными данными.", scale: "Подготовьте наставников для других отделов.",
    },
    format: "Рекомендуемый формат",
    formats: {
      workshop: "Практикум для всей команды на одной общей задаче.",
      team: "Серия занятий по ролям с разбором кейсов вашей компании.",
      groups: "Обучение по отделам с пилотным проектом и обменом опытом.",
      trainers: "Подготовка внутренних тренеров и поэтапное обучение подразделений.",
    },
    programs: "Рекомендованные программы", contact: "Обсудить результаты с экспертом", print: "Печать / Сохранить в PDF",
  },
  kz: {
    eyebrow: "ЖИ-ге дайындық диагностикасы",
    title: "Компанияңыз ЖИ енгізуге қаншалықты дайын?",
    intro: "7 сұраққа жауап беріп, оқу жоспарын алыңыз. Жауаптар браузерде қалады, байланыс деректері қажет емес.",
    step: "Сұрақ", back: "Артқа", next: "Келесі", finish: "Нәтижені көру", restart: "Қайта өту",
    questions: {
      size: "Компанияда қанша қызметкер бар?", industry: "Қай салада жұмыс істейсіз?",
      usage: "Командаңыз ЖИ-ді қалай қолданады?", policy: "Компанияда ЖИ қолдану ережелері бар ма?",
      task: "Алдымен нені автоматтандырғыңыз келеді?",
      skills: "Қызметкерлердің көпшілігі қандай цифрлық дағдыларды меңгерген?",
      goal: "Келесі кезеңде сіз үшін не маңызды?",
    },
    options: {
      small: "20 адамға дейін", medium: "21–100 адам", large: "101–500 адам", enterprise: "500 адамнан астам",
      finance: "Қаржы және есеп", legal: "Заң қызметтері", tech: "АТ және бағдарламалау", retail: "Сауда және маркетинг",
      public: "Мемлекеттік сектор және білім", other: "Басқа сала",
      none: "Әзірге жоқ", trial: "Жеке құралдарды сынап жүрміз", regular: "Жұмыста тұрақты қолданамыз", integrated: "ЖИ үдерістерге енгізілген",
      draft: "Ережелер әзірленуде", approved: "Бекітілген және барлығына қолжетімді", reviewed: "Оқытып, сақталуын тексереміз",
      documents: "Құжаттар мен хат алмасуды", reports: "Есеп беру мен деректерді талдауды", content: "Маркетинг пен контентті",
      hr: "Кадрларды іріктеу және бейімдеуді", workflow: "Өтініштерді өңдеуді", development: "Қосымша жасауды",
      basic: "Пошта және ақпарат іздеу", office: "Құжаттар мен кестелер", data: "Талдау және дашбордтар", advanced: "Код және интеграциялар",
      productivity: "Қайталанатын жұмысты азайту", safety: "Деректерді қорғау", analytics: "Деректерге сүйеніп шешім қабылдау", scale: "ЖИ қолдану аясын кеңейту",
    },
    level: "Дайындық деңгейінің алдын ала бағасы",
    levels: { start: "Алғашқы қадамдар", pilot: "Сынақ кезеңі", growth: "Тәжірибені дамыту", mature: "Жүйелі қолдану" },
    scoring: "Бағалауда ЖИ қолдану, корпоративтік ережелер және цифрлық дағдылар бірдей ескеріледі.",
    priorities: "Басым бағыттар",
    actions: {
      rules: "Қандай деректерді қолдануға болатынын және ЖИ жауабын тексеру ережелерін анықтаңыз.",
      basics: "Сұрау құрастыру және фактілерді тексеру бойынша практикум өткізіңіз.",
      pilot: "Жобаға жауапты адамды тағайындап, бір бөлімде сынақ өткізіңіз.",
      measure: "ЖИ енгізгенге дейінгі және кейінгі сапа мен уақыт шығынын салыстырыңыз.",
    },
    tasks: {
      documents: "Хаттар мен құжат түйіндемелерінің үлгілерін жинаңыз.", reports: "Автоматты қорытындыны таныс есеппен салыстырыңыз.",
      content: "Редактор тексеретін контент жоспарын жасаңыз.", hr: "Жаңа қызметкерді бейімдеу жоспарын жасаңыз.",
      workflow: "Дербес деректері жойылған өтініштерді сұрыптап көріңіз.", development: "Ішкі қосымшаның прототипін жасаңыз.",
    },
    goals: {
      productivity: "Қайталанатын тапсырмада үнемделген уақытты өлшеңіз.", safety: "Рұқсат етілген құралдар тізімін бекітіңіз.",
      analytics: "Көрсеткіштерді таңдап, қорытындыларды бастапқы деректермен салыстырыңыз.", scale: "Басқа бөлімдер үшін тәлімгерлер дайындаңыз.",
    },
    format: "Ұсынылатын оқу форматы",
    formats: {
      workshop: "Бүкіл командаға ортақ бір тапсырма бойынша практикум.",
      team: "Компания мысалдарын талдайтын рөлдер бойынша сабақтар.",
      groups: "Бөлімдер бойынша оқыту, пилоттық жоба және тәжірибе алмасу.",
      trainers: "Ішкі жаттықтырушыларды дайындау және бөлімдерді кезең-кезеңімен оқыту.",
    },
    programs: "Ұсынылатын бағдарламалар", contact: "Нәтижелерді сарапшымен талқылау", print: "Басып шығару / PDF ретінде сақтау",
  },
  en: {
    eyebrow: "AI readiness assessment",
    title: "How ready is your company for AI?",
    intro: "Answer 7 questions for a tailored training plan. Your answers stay in this browser. No contact details needed.",
    step: "Question", back: "Back", next: "Next", finish: "See results", restart: "Start over",
    questions: {
      size: "How many people work at your company?", industry: "What industry are you in?",
      usage: "Does your team use AI?", policy: "Do you have a company AI policy?",
      task: "What would you automate first?", skills: "Which digital skills do most employees have?",
      goal: "What is your next priority?",
    },
    options: {
      small: "Up to 20 people", medium: "21–100 people", large: "101–500 people", enterprise: "Over 500 people",
      finance: "Finance and accounting", legal: "Legal services", tech: "IT and software", retail: "Retail and marketing",
      public: "Public sector and education", other: "Another industry",
      none: "Not yet", trial: "Trying individual tools", regular: "Using AI regularly", integrated: "AI is part of our workflows",
      draft: "Policy in progress", approved: "Approved and shared", reviewed: "Training and compliance checks in place",
      documents: "Documents and emails", reports: "Reporting and data analysis", content: "Marketing and content",
      hr: "Hiring and onboarding", workflow: "Handling requests", development: "App development",
      basic: "Email and web searches", office: "Documents and spreadsheets", data: "Analytics and dashboards", advanced: "Coding and integrations",
      productivity: "Reduce repetitive work", safety: "Protect data", analytics: "Make data-informed decisions", scale: "Expand AI adoption",
    },
    level: "Preliminary readiness level",
    levels: { start: "Getting started", pilot: "Pilot stage", growth: "Expanding use", mature: "Established practice" },
    scoring: "The score gives equal weight to AI adoption, company policy and digital skills.",
    priorities: "Priority areas",
    actions: {
      rules: "Define which data is safe to use and how to review AI output.",
      basics: "Run a workshop on prompting and fact-checking.",
      pilot: "Assign a pilot lead and run a trial in one department.",
      measure: "Compare quality and time spent before and after introducing AI.",
    },
    tasks: {
      documents: "Build templates for emails and document summaries.", reports: "Test automated summaries against a familiar report.",
      content: "Draft a content plan for editorial review.", hr: "Create an onboarding plan for a new hire.",
      workflow: "Test sorting anonymized requests.", development: "Build a prototype of an internal app.",
    },
    goals: {
      productivity: "Measure minutes saved on one recurring task.", safety: "Agree on a list of approved tools.",
      analytics: "Choose metrics and check conclusions against source data.", scale: "Train mentors for other departments.",
    },
    format: "Suggested training format",
    formats: {
      workshop: "A whole-team workshop focused on one shared task.",
      team: "Role-based sessions using case studies from your company.",
      groups: "Department workshops with a pilot project and shared lessons.",
      trainers: "Train internal instructors and roll out training in stages.",
    },
    programs: "Recommended programs", contact: "Discuss results with an expert", print: "Print / Save as PDF",
  },
};
