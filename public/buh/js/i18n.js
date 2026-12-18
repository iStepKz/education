/**
 * Site i18n: RU (default) | EN | KK (Cyrillic).
 * Persists choice in localStorage under "buh-lang".
 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "buh-lang";
  var DEFAULT_LANG = "ru";
  var SUPPORTED = ["en", "kk", "ru"];

  var dict = {
    ru: {
      "meta.title":
        "Бекенова Гаухар Забкеновна — бухгалтер в Астане | налоговый консультант Казахстан",
      "meta.description":
        "Бухгалтер в Астане и налоговый консультант в Казахстане для ИП и ТОО: учёт, отчётность, аутсорсинг бухгалтерии. Онлайн и в Астане.",
      "meta.keywords":
        "бухгалтер Астана, налоговый консультант Казахстан, бухгалтер ИП, бухгалтер ТОО, аутсорсинг бухгалтерии, налоги Астана",
      "meta.ogTitle":
        "Бекенова Гаухар Забкеновна — бухгалтер в Астане | налоговый консультант",
      "meta.ogDescription":
        "Бухгалтерский учёт и налоговое консультирование для ИП и ТОО в Астане и по Казахстану.",

      "skip": "Перейти к содержанию",
      "logo.aria": "На главную",
      "logo.tag": "Бухгалтер · Казахстан",
      "menu.open": "Открыть меню",
      "menu.close": "Закрыть меню",
      "nav.aria": "Основная навигация",
      "nav.about": "Обо мне",
      "nav.services": "Услуги",
      "nav.pricing": "Тарифы",
      "nav.news": "Новости",
      "nav.contact": "Контакты",
      "nav.calc": "Рассчитать стоимость",

      "hero.aria": "Главный экран",
      "config.role": "Бухгалтер для ИП и ТОО | Налоговый консультант",
      "config.tagline": "Прозрачный учёт и налоговая поддержка для бизнеса в Астане и по Казахстану",
      "hero.cta.consult": "Получить консультацию",
      "hero.cta.services": "Смотреть услуги",
      "hero.scroll": "Листайте",
      "wa.consult":
        "Здравствуйте! Хочу получить консультацию по бухгалтерским/налоговым вопросам.",

      "about.eyebrow": "Обо мне",
      "about.title": "Надёжный партнёр по учёту и налогам",
      "about.intro":
        "Меня зовут <strong>Бекенова Гаухар Забкеновна</strong>. Я бухгалтер и налоговый консультант в Астане: помогаю ИП и ТОО в Казахстане вести учёт, сдавать отчётность и разбираться в налогах.",
      "about.placeholder":
        "Раздел «Обо мне» готов к заполнению: добавьте в <code>js/config.js</code> реальный текст о себе, опыт, образование и сертификаты — без выдуманных данных сайт останется честным.",
      "about.cta.contact": "Связаться",
      "about.cta.calc": "Рассчитать стоимость",
      "about.bio.0":
        "Меня зовут Гаухар Бекенова. Я профессиональный бухгалтер Республики Казахстан с опытом работы главным бухгалтером более 15 лет.",
      "about.bio.1":
        "В работе важны точность и понятное общение. Если нахожу расхождение в учёте, показываю, где оно возникло, как влияет на отчётность и что нужно исправить.",
      "about.fact.0": "Главный бухгалтер — более 15 лет",
      "about.fact.1": "ИП и ТОО, в том числе с НДС",
      "about.fact.2": "1С, зарплата, налоги, отчётность",
      "about.fact.3": "IT, сельское хозяйство, образование, ЧСИ, Astana Hub",

      "services.eyebrow": "Услуги",
      "services.title": "Бухгалтерия для ИП и ТОО",
      "services.lead": "Выберите форму бизнеса — список услуг подстроится под ваши задачи.",
      "services.tabs.aria": "Тип бизнеса",
      "services.tab.ip": "Для ИП",
      "services.tab.too": "Для ТОО",

      "svc.ip.1.title": "Ведение учёта ИП",
      "svc.ip.1.desc": "Первичка, сверки и аккуратное хранение документов.",
      "svc.ip.2.title": "Налоговая отчётность",
      "svc.ip.2.desc": "Подготовка и сдача деклараций и расчётов в сроки, установленные НК РК.",
      "svc.ip.3.title": "Кадровый учёт",
      "svc.ip.3.desc": "Оформление сотрудников, расчёт заработной платы и обязательные отчисления.",
      "svc.ip.4.title": "Сопровождение проверок",
      "svc.ip.4.desc": "Подготовка ответов и документов при запросах уполномоченных органов.",
      "svc.ip.5.title": "Ликвидация ИП",
      "svc.ip.5.desc":
        "Подготовка документов и отчётности для прекращения деятельности ИП, закрытие обязательств перед бюджетом.",
      "svc.ip.6.title": "Восстановление учёта",
      "svc.ip.6.desc":
        "Восстановление бухгалтерского и налогового учёта за прошлые периоды, исправление и досдача отчётности.",

      "svc.too.1.title": "Полный бухучёт ТОО",
      "svc.too.1.desc": "Учёт операций, ОС, запасов, взаиморасчётов и закрытие периодов.",
      "svc.too.2.title": "Финансовая отчётность",
      "svc.too.2.desc": "Баланс, отчёт о прибылях и убытках и другие формы финансовой отчётности ТОО.",
      "svc.too.3.title": "Статистическая отчётность",
      "svc.too.3.desc": "Заполнение и сдача отчётов в агентство статистики РК.",
      "svc.too.4.title": "Налоговая отчётность",
      "svc.too.4.desc": "Подготовка и сдача налоговых форм и деклараций для ТОО в установленные сроки.",
      "svc.too.5.title": "Аутсорсинг бухгалтерии",
      "svc.too.5.desc": "Внешняя бухгалтерская служба вместо штатного сотрудника.",
      "svc.too.6.title": "Налоговое планирование",
      "svc.too.6.desc": "Разбор режимов, обязательств и рисков с опорой на действующее законодательство.",
      "svc.too.7.title": "Ликвидация ТОО",
      "svc.too.7.desc":
        "Подготовка документов и отчётности для ликвидации товарищества, закрытие обязательств перед бюджетом.",
      "svc.too.8.title": "Восстановление учёта",
      "svc.too.8.desc":
        "Восстановление бухгалтерского и налогового учёта за прошлые периоды, исправление и досдача отчётности.",

      "tax.eyebrow": "Налоговое консультирование",
      "tax.title": "Разбираем сложные вопросы спокойно и по делу",
      "tax.lead":
        "Консультации по налогам для предпринимателей и компаний в Казахстане — с фокусом на понятные шаги.",
      "tax.1.title": "Выбор налогового режима",
      "tax.1.desc": "Помощь в понимании режимов для ИП и ТОО и последствий выбора.",
      "tax.2.title": "Сделки и документы",
      "tax.2.desc": "Проверка налоговой логики операций, договоров и первичных документов.",
      "tax.3.title": "Разбор спорных ситуаций",
      "tax.3.desc": "Анализ уведомлений, доначислений и подготовка обоснованной позиции.",

      "benefits.eyebrow": "Преимущества",
      "benefits.title": "Как строится работа",
      "benefits.lead": "Формат сотрудничества — прозрачный и удобный для занятых собственников.",
      "benefits.1.title": "Доверие",
      "benefits.1.desc": "Аккуратная работа с документами и конфиденциальность данных клиента.",
      "benefits.2.title": "Сроки",
      "benefits.2.desc": "Ориентация на календарь отчётности и заранее согласованные дедлайны.",
      "benefits.3.title": "Понятность",
      "benefits.3.desc": "Объяснения без сложной терминологии — вы понимаете, что и зачем делается.",
      "benefits.4.title": "Связь",
      "benefits.4.desc": "Быстрый контакт через WhatsApp по рабочим вопросам.",

      "pricing.eyebrow": "Тарифы",
      "pricing.title": "Тарифы под задачу",
      "pricing.lead":
        "Точная цена зависит от объёма операций и формы бизнеса. Для получения итоговой стоимости заполните форму для расчёта ниже.",
      "price.start.title": "Старт",
      "price.start.price": "Бесплатно",
      "price.start.1": "Разбор текущей ситуации",
      "price.start.2": "Рекомендации по шагам",
      "price.start.cta": "Запросить",
      "price.ip.title": "ИП · ежемесячно",
      "price.onRequest": "По запросу",
      "price.ip.1": "Ведение учёта ИП",
      "price.ip.2": "Налоговая отчётность",
      "price.ip.3": "Поддержка в мессенджере",
      "price.ip.cta": "от 100 000 тг",
      "price.too.title": "ТОО · ежемесячно",
      "price.too.1": "Полный бухучёт",
      "price.too.2": "Отчётность и зарплата",
      "price.too.3": "Сопровождение операций",
      "price.too.cta": "от 150 000 тг",
      "price.once.title": "Разовая задача",
      "price.once.list":
        "Восстановление учёта, подготовка отчёта, налоговая консультация, консультация по 1С, ликвидация, сдача отчёта, ЭАВР, ЭСФ, накладная, СНТ",
      "price.once.cta": "от 10 000 тг",

      "calc.title": "Рассчитать стоимость",
      "calc.lead":
        "Заполните короткую форму — сообщение откроется в WhatsApp с вашими данными. Без серверной отправки.",
      "calc.waTitle": "Запрос расчёта стоимости с сайта",
      "calc.name": "Имя",
      "calc.name.ph": "Как к вам обращаться",
      "calc.phone": "Телефон",
      "calc.phone.ph": "+7…",
      "calc.business": "Форма бизнеса",
      "calc.volume": "Объём операций",
      "calc.staff": "Количество сотрудников",
      "calc.activity": "Вид деятельности",
      "calc.tax": "Режим налогообложения",
      "calc.nonres": "Работа с нерезидентами",
      "calc.note": "Комментарий",
      "calc.note.ph": "Кратко опишите задачу",
      "calc.submit": "Отправить в WhatsApp",
      "calc.legal": "Нажимая кнопку, вы соглашаетесь с",
      "calc.privacy": "политикой конфиденциальности",
      "calc.choose": "Выберите",
      "opt.business.ip": "ИП",
      "opt.business.too": "ТОО",
      "opt.business.other": "Другое",
      "opt.volume.1": "До 20 док./мес",
      "opt.volume.2": "20–100 док./мес",
      "opt.volume.3": "Более 100 док./мес",
      "opt.staff.0": "Нет сотрудников",
      "opt.staff.1": "1–5",
      "opt.staff.2": "6–20",
      "opt.staff.3": "Более 20",
      "opt.act.it": "IT / цифровые услуги",
      "opt.act.trade": "Торговля",
      "opt.act.services": "Услуги",
      "opt.act.agro": "Сельское хозяйство",
      "opt.act.edu": "Образование",
      "opt.act.build": "Строительство",
      "opt.act.prod": "Производство",
      "opt.act.legal": "ЧСИ / юридические услуги",
      "opt.act.hub": "Astana Hub / стартап",
      "opt.act.other": "Другое",
      "opt.tax.simple": "Упрощённый режим",
      "opt.tax.vat": "Общеустановленный режим с НДС",
      "opt.tax.novat": "Общеустановленный режим без НДС",
      "opt.nonres.trade": "Импорт / экспорт",
      "opt.nonres.staff": "Сотрудники-нерезиденты",
      "opt.nonres.all": "Всё вышеперечисленное",
      "opt.nonres.no": "Нет",
      "val.business.other": "Другое / не зарегистрирован",
      "val.volume.1": "До 20 документов/мес",
      "val.volume.2": "20–100 документов/мес",
      "val.volume.3": "Более 100 документов/мес",

      "news.eyebrow": "Новости",
      "news.title": "Последние публикации",
      "news.lead": "Три свежих поста из Instagram — полезные разборы для ИП и ТОО.",
      "news.empty": "Свежие публикации появятся здесь. Пока можно смотреть ленту в Instagram.",
      "news.more": "Смотреть в Instagram",
      "news.fallback": "Публикация в Instagram",
      "news.0":
        "Утро, пора на работу, а у ребёнка температура. В сезон простуд у родителей часто возникает вопрос: можно ли взять больничный, если сыну или дочке уже 15 лет?",
      "news.1":
        "В 1С всё сходилось. Почему я перепроверила каждое списание? Счета закрыты, накладные на месте — разбор перед годовым отчётом на ОУР.",
      "news.2": "Всем хороших выходных! Будни бухгалтера — с юмором и по делу.",
      "month.1": "января",
      "month.2": "февраля",
      "month.3": "марта",
      "month.4": "апреля",
      "month.5": "мая",
      "month.6": "июня",
      "month.7": "июля",
      "month.8": "августа",
      "month.9": "сентября",
      "month.10": "октября",
      "month.11": "ноября",
      "month.12": "декабря",

      "contact.eyebrow": "Контакты",
      "contact.title": "Напишите — отвечу в WhatsApp",
      "contact.lead":
        "Коротко опишите задачу. Пустые поля в настройках скрыты, пока вы их не заполните.",
      "contact.phone": "WhatsApp / телефон",
      "contact.email": "Email",
      "contact.address": "Адрес · 2ГИС",
      "contact.ig": "Instagram",
      "contact.tt": "TikTok",
      "contact.wa": "Написать в WhatsApp",
      "wa.float": "Написать в WhatsApp",
      "back.top": "Наверх",

      "footer.tag": "Бухгалтер · налоговый консультант",
      "footer.blurb":
        "Бухгалтер в Астане и налоговый консультант в Казахстане — учёт и налоги для ИП и ТОО.",
      "seo.geo":
        "Бухгалтерские услуги в Астане · налоговый консультант Казахстан · онлайн по РК",
      "footer.sections": "Разделы",
      "footer.docs": "Документы",
      "footer.privacy": "Политика конфиденциальности",
      "footer.copy": "Разработано",
      "footer.aria": "Подвал",
      "config.city": "Астана"
    },

    en: {
      "meta.title":
        "Bekenova Gaukhar Zabkenovna — accountant in Astana | tax consultant Kazakhstan",
      "meta.description":
        "Accountant in Astana and tax consultant in Kazakhstan for SP and LLP: bookkeeping, reporting, accounting outsourcing. In Astana and online.",
      "meta.keywords":
        "accountant Astana, tax consultant Kazakhstan, SP accountant, LLP accountant, accounting outsourcing Astana",
      "meta.ogTitle":
        "Bekenova Gaukhar Zabkenovna — accountant in Astana | tax consultant",
      "meta.ogDescription":
        "Accounting and tax consulting for SP and LLP in Astana and across Kazakhstan.",

      "skip": "Skip to content",
      "logo.aria": "Back to top",
      "logo.tag": "Accountant · Kazakhstan",
      "menu.open": "Open menu",
      "menu.close": "Close menu",
      "nav.aria": "Primary navigation",
      "nav.about": "About",
      "nav.services": "Services",
      "nav.pricing": "Pricing",
      "nav.news": "News",
      "nav.contact": "Contacts",
      "nav.calc": "Get a quote",

      "hero.aria": "Hero",
      "config.role": "Accountant for SP & LLP | Tax consultant",
      "config.tagline": "Clear accounting and tax support for business in Astana and across Kazakhstan",
      "hero.cta.consult": "Get a consultation",
      "hero.cta.services": "View services",
      "hero.scroll": "Scroll",
      "wa.consult":
        "Hello! I would like a consultation on accounting/tax matters.",

      "about.eyebrow": "About",
      "about.title": "A reliable partner for accounting and taxes",
      "about.intro":
        "My name is <strong>Bekenova Gaukhar Zabkenovna</strong>. I am an accountant and tax consultant in Astana: I help SP and LLP businesses in Kazakhstan keep the books, file reports, and navigate taxes.",
      "about.placeholder":
        "The About section is ready to fill in: add your real bio, experience, education, and certificates in <code>js/config.js</code> — the site stays honest without invented details.",
      "about.cta.contact": "Contact",
      "about.cta.calc": "Get a quote",
      "about.bio.0":
        "My name is Gaukhar Bekenova. I am a professional accountant of the Republic of Kazakhstan with more than 15 years of experience as a chief accountant.",
      "about.bio.1":
        "Accuracy and clear communication matter in my work. If I find a discrepancy in the books, I show where it came from, how it affects reporting, and what needs to be fixed.",
      "about.fact.0": "Chief accountant — 15+ years",
      "about.fact.1": "SP and LLP, including VAT",
      "about.fact.2": "1C, payroll, taxes, reporting",
      "about.fact.3": "IT, agriculture, education, private bailiffs, Astana Hub",

      "services.eyebrow": "Services",
      "services.title": "Accounting for SP and LLP",
      "services.lead": "Choose your business form — the service list adapts to your needs.",
      "services.tabs.aria": "Business type",
      "services.tab.ip": "For SP",
      "services.tab.too": "For LLP",

      "svc.ip.1.title": "SP bookkeeping",
      "svc.ip.1.desc": "Source documents, reconciliations, and careful record keeping.",
      "svc.ip.2.title": "Tax reporting",
      "svc.ip.2.desc": "Preparing and filing declarations and calculations on time under the Tax Code of the RK.",
      "svc.ip.3.title": "HR & payroll",
      "svc.ip.3.desc": "Employee paperwork, payroll calculation, and mandatory contributions.",
      "svc.ip.4.title": "Audit support",
      "svc.ip.4.desc": "Preparing replies and documents for requests from authorized bodies.",
      "svc.ip.5.title": "SP liquidation",
      "svc.ip.5.desc":
        "Documents and reporting to close an SP and settle obligations to the budget.",
      "svc.ip.6.title": "Books restoration",
      "svc.ip.6.desc":
        "Restoring accounting and tax records for past periods, correcting and refiling reports.",

      "svc.too.1.title": "Full LLP accounting",
      "svc.too.1.desc": "Operations, fixed assets, inventory, settlements, and period close.",
      "svc.too.2.title": "Financial statements",
      "svc.too.2.desc": "Balance sheet, P&L, and other financial reporting forms for LLP.",
      "svc.too.3.title": "Statistical reporting",
      "svc.too.3.desc": "Completing and filing reports with the statistics agency of the RK.",
      "svc.too.4.title": "Tax reporting",
      "svc.too.4.desc": "Preparing and filing tax forms and declarations for LLP on schedule.",
      "svc.too.5.title": "Accounting outsourcing",
      "svc.too.5.desc": "An external accounting team instead of an in-house hire.",
      "svc.too.6.title": "Tax planning",
      "svc.too.6.desc": "Review of regimes, obligations, and risks under current law.",
      "svc.too.7.title": "LLP liquidation",
      "svc.too.7.desc":
        "Documents and reporting for company liquidation and settling budget obligations.",
      "svc.too.8.title": "Books restoration",
      "svc.too.8.desc":
        "Restoring accounting and tax records for past periods, correcting and refiling reports.",

      "tax.eyebrow": "Tax consulting",
      "tax.title": "We unpack complex questions calmly and to the point",
      "tax.lead":
        "Tax advice for entrepreneurs and companies in Kazakhstan — focused on clear next steps.",
      "tax.1.title": "Choosing a tax regime",
      "tax.1.desc": "Help understanding SP and LLP regimes and the consequences of the choice.",
      "tax.2.title": "Deals and documents",
      "tax.2.desc": "Checking the tax logic of transactions, contracts, and source documents.",
      "tax.3.title": "Disputed situations",
      "tax.3.desc": "Review of notices, assessments, and preparing a reasoned position.",

      "benefits.eyebrow": "Benefits",
      "benefits.title": "How we work",
      "benefits.lead": "A transparent setup that suits busy business owners.",
      "benefits.1.title": "Trust",
      "benefits.1.desc": "Careful document handling and confidentiality of client data.",
      "benefits.2.title": "Deadlines",
      "benefits.2.desc": "Aligned with the reporting calendar and agreed deadlines.",
      "benefits.3.title": "Clarity",
      "benefits.3.desc": "Explanations without heavy jargon — you know what is done and why.",
      "benefits.4.title": "Connection",
      "benefits.4.desc": "Quick contact via WhatsApp on work matters.",

      "pricing.eyebrow": "Pricing",
      "pricing.title": "Plans for the task",
      "pricing.lead":
        "The exact price depends on transaction volume and business form. Fill in the quote form below for a final figure.",
      "price.start.title": "Start",
      "price.start.price": "Free",
      "price.start.1": "Review of the current situation",
      "price.start.2": "Step-by-step recommendations",
      "price.start.cta": "Request",
      "price.ip.title": "SP · monthly",
      "price.onRequest": "On request",
      "price.ip.1": "SP bookkeeping",
      "price.ip.2": "Tax reporting",
      "price.ip.3": "Messenger support",
      "price.ip.cta": "from 100,000 KZT",
      "price.too.title": "LLP · monthly",
      "price.too.1": "Full accounting",
      "price.too.2": "Reporting and payroll",
      "price.too.3": "Transaction support",
      "price.too.cta": "from 150,000 KZT",
      "price.once.title": "One-off task",
      "price.once.list":
        "Books restoration, report preparation, tax consultation, 1C consultation, liquidation, filing a report, e-AVR, e-invoice, consignment note, SNT",
      "price.once.cta": "from 10,000 KZT",

      "calc.title": "Get a quote",
      "calc.lead":
        "Fill in a short form — a WhatsApp message opens with your details. No server-side submit.",
      "calc.waTitle": "Quote request from the website",
      "calc.name": "Name",
      "calc.name.ph": "How should we address you",
      "calc.phone": "Phone",
      "calc.phone.ph": "+7…",
      "calc.business": "Business form",
      "calc.volume": "Transaction volume",
      "calc.staff": "Number of employees",
      "calc.activity": "Activity type",
      "calc.tax": "Tax regime",
      "calc.nonres": "Work with non-residents",
      "calc.note": "Comment",
      "calc.note.ph": "Briefly describe the task",
      "calc.submit": "Send via WhatsApp",
      "calc.legal": "By clicking the button, you agree to the",
      "calc.privacy": "privacy policy",
      "calc.choose": "Select",
      "opt.business.ip": "SP",
      "opt.business.too": "LLP",
      "opt.business.other": "Other",
      "opt.volume.1": "Up to 20 docs/mo",
      "opt.volume.2": "20–100 docs/mo",
      "opt.volume.3": "More than 100 docs/mo",
      "opt.staff.0": "No employees",
      "opt.staff.1": "1–5",
      "opt.staff.2": "6–20",
      "opt.staff.3": "More than 20",
      "opt.act.it": "IT / digital services",
      "opt.act.trade": "Trade",
      "opt.act.services": "Services",
      "opt.act.agro": "Agriculture",
      "opt.act.edu": "Education",
      "opt.act.build": "Construction",
      "opt.act.prod": "Manufacturing",
      "opt.act.legal": "Private bailiff / legal services",
      "opt.act.hub": "Astana Hub / startup",
      "opt.act.other": "Other",
      "opt.tax.simple": "Simplified regime",
      "opt.tax.vat": "General regime with VAT",
      "opt.tax.novat": "General regime without VAT",
      "opt.nonres.trade": "Import / export",
      "opt.nonres.staff": "Non-resident employees",
      "opt.nonres.all": "All of the above",
      "opt.nonres.no": "No",
      "val.business.other": "Other / not registered",
      "val.volume.1": "Up to 20 documents/mo",
      "val.volume.2": "20–100 documents/mo",
      "val.volume.3": "More than 100 documents/mo",

      "news.eyebrow": "News",
      "news.title": "Latest posts",
      "news.lead": "Three fresh Instagram posts — practical takes for SP and LLP.",
      "news.empty": "Fresh posts will appear here. For now you can follow the Instagram feed.",
      "news.more": "View on Instagram",
      "news.fallback": "Instagram post",
      "news.0":
        "Morning, time for work — and the child has a fever. During cold season parents often ask: can you take sick leave if your son or daughter is already 15?",
      "news.1":
        "Everything matched in 1C. Why did I double-check every write-off? Accounts closed, invoices in place — a review before the year-end report under the general regime.",
      "news.2": "Have a great weekend! An accountant’s weekdays — with humor and to the point.",
      "month.1": "January",
      "month.2": "February",
      "month.3": "March",
      "month.4": "April",
      "month.5": "May",
      "month.6": "June",
      "month.7": "July",
      "month.8": "August",
      "month.9": "September",
      "month.10": "October",
      "month.11": "November",
      "month.12": "December",

      "contact.eyebrow": "Contacts",
      "contact.title": "Message me — I’ll reply on WhatsApp",
      "contact.lead":
        "Briefly describe the task. Empty fields stay hidden until you fill them in settings.",
      "contact.phone": "WhatsApp / phone",
      "contact.email": "Email",
      "contact.address": "Address · 2GIS",
      "contact.ig": "Instagram",
      "contact.tt": "TikTok",
      "contact.wa": "Message on WhatsApp",
      "wa.float": "Message on WhatsApp",
      "back.top": "Back to top",

      "footer.tag": "Accountant · tax consultant",
      "footer.blurb":
        "Accountant in Astana and tax consultant in Kazakhstan — accounting and taxes for SP and LLP.",
      "seo.geo":
        "Accounting services in Astana · tax consultant Kazakhstan · online across the RK",
      "footer.sections": "Sections",
      "footer.docs": "Documents",
      "footer.privacy": "Privacy policy",
      "footer.copy": "Developed by",
      "footer.aria": "Footer",
      "config.city": "Astana"
    },

    kk: {
      "meta.title":
        "Бекенова Гаухар Забкеновна — Астанадағы бухгалтер | Қазақстандағы салық кеңесшісі",
      "meta.description":
        "Астанадағы бухгалтер және Қазақстандағы салық кеңесшісі: ЖК мен ЖШС үшін есеп, есептілік, бухгалтерия аутсорсингі. Астанада және онлайн.",
      "meta.keywords":
        "бухгалтер Астана, салық кеңесшісі Қазақстан, ЖК бухгалтер, ЖШС бухгалтер, бухгалтерия аутсорсингі Астана",
      "meta.ogTitle":
        "Бекенова Гаухар Забкеновна — Астанадағы бухгалтер | салық кеңесшісі",
      "meta.ogDescription":
        "Астана мен Қазақстан бойынша ЖК мен ЖШС үшін бухгалтерлік есеп және салықтық кеңес.",

      "skip": "Мазмұнға өту",
      "logo.aria": "Басты бетке",
      "logo.tag": "Бухгалтер · Қазақстан",
      "menu.open": "Мәзірді ашу",
      "menu.close": "Мәзірді жабу",
      "nav.aria": "Негізгі навигация",
      "nav.about": "Мен туралы",
      "nav.services": "Қызметтер",
      "nav.pricing": "Тарифтер",
      "nav.news": "Жаңалықтар",
      "nav.contact": "Байланыс",
      "nav.calc": "Құнын есептеу",

      "hero.aria": "Басты экран",
      "config.role": "ЖК және ЖШС бухгалтері | Салық кеңесшісі",
      "config.tagline": "Астанадағы және бүкіл Қазақстандағы бизнес үшін ашық есеп және салықтық қолдау",
      "hero.cta.consult": "Консультация алу",
      "hero.cta.services": "Қызметтерді қарау",
      "hero.scroll": "Төмен қарай",
      "wa.consult":
        "Сәлеметсіз бе! Бухгалтерлік/салықтық мәселелер бойынша консультация алғым келеді.",

      "about.eyebrow": "Мен туралы",
      "about.title": "Есеп пен салық бойынша сенімді серіктес",
      "about.intro":
        "Менің атым <strong>Бекенова Гаухар Забкеновна</strong>. Мен Астанадағы бухгалтер және салық кеңесшісімін: Қазақстандағы ЖК мен ЖШС-ке есеп жүргізуге, есептілікті тапсыруға және салықтарды түсінуге көмектесемін.",
      "about.placeholder":
        "«Мен туралы» бөлімі толтыруға дайын: <code>js/config.js</code> файлына өзіңіз туралы нақты мәтін, тәжірибе, білім және сертификаттарды қосыңыз — ойдан шығарылған дерексіз сайт шынайы болып қалады.",
      "about.cta.contact": "Байланысу",
      "about.cta.calc": "Құнын есептеу",
      "about.bio.0":
        "Менің атым Гаухар Бекенова. Мен Қазақстан Республикасының кәсіби бухгалтерімін, бас бухгалтер ретінде 15 жылдан астам тәжірибем бар.",
      "about.bio.1":
        "Жұмыста дәлдік пен түсінікті қарым-қатынас маңызды. Есепте айырмашылық тапсам, ол қайдан шыққанын, есептілікке қалай әсер ететінін және не түзету керектігін көрсетемін.",
      "about.fact.0": "Бас бухгалтер — 15 жылдан астам",
      "about.fact.1": "ЖК және ЖШС, оның ішінде ҚҚС бар",
      "about.fact.2": "1С, жалақы, салықтар, есептілік",
      "about.fact.3": "IT, ауыл шаруашылығы, білім, ЖСИ, Astana Hub",

      "services.eyebrow": "Қызметтер",
      "services.title": "ЖК және ЖШС үшін бухгалтерия",
      "services.lead": "Бизнес нысанын таңдаңыз — қызметтер тізімі міндеттеріңізге бейімделеді.",
      "services.tabs.aria": "Бизнес түрі",
      "services.tab.ip": "ЖК үшін",
      "services.tab.too": "ЖШС үшін",

      "svc.ip.1.title": "ЖК есебін жүргізу",
      "svc.ip.1.desc": "Бастапқы құжаттар, салыстыру және құжаттарды мұқият сақтау.",
      "svc.ip.2.title": "Салық есептілігі",
      "svc.ip.2.desc": "ҚР СК белгілеген мерзімде декларациялар мен есептеулерді дайындау және тапсыру.",
      "svc.ip.3.title": "Кадрлық есеп",
      "svc.ip.3.desc": "Қызметкерлерді рәсімдеу, жалақыны есептеу және міндетті аударымдар.",
      "svc.ip.4.title": "Тексерулерді сүйемелдеу",
      "svc.ip.4.desc": "Уәкілетті органдардың сұрауларына жауаптар мен құжаттарды дайындау.",
      "svc.ip.5.title": "ЖК жою",
      "svc.ip.5.desc":
        "ЖК қызметін тоқтату үшін құжаттар мен есептілікті дайындау, бюджет алдындағы міндеттемелерді жабу.",
      "svc.ip.6.title": "Есепті қалпына келтіру",
      "svc.ip.6.desc":
        "Өткен кезеңдер бойынша бухгалтерлік және салықтық есепті қалпына келтіру, есептілікті түзету және қайта тапсыру.",

      "svc.too.1.title": "ЖШС толық бухучеті",
      "svc.too.1.desc": "Операциялар, НҚ, қорлар, өзара есеп айырысулар және кезеңдерді жабу.",
      "svc.too.2.title": "Қаржылық есептілік",
      "svc.too.2.desc": "Баланс, пайда мен зиян туралы есеп және ЖШС-нің басқа қаржылық есеп нысандары.",
      "svc.too.3.title": "Статистикалық есептілік",
      "svc.too.3.desc": "ҚР статистика агенттігіне есептерді толтыру және тапсыру.",
      "svc.too.4.title": "Салық есептілігі",
      "svc.too.4.desc": "ЖШС үшін салық нысандары мен декларацияларды белгіленген мерзімде дайындау және тапсыру.",
      "svc.too.5.title": "Бухгалтерия аутсорсингі",
      "svc.too.5.desc": "Штаттық қызметкердің орнына сыртқы бухгалтерлік қызмет.",
      "svc.too.6.title": "Салықтық жоспарлау",
      "svc.too.6.desc": "Қолданыстағы заңнамаға сүйене отырып режимдерді, міндеттемелерді және тәуекелдерді талдау.",
      "svc.too.7.title": "ЖШС жою",
      "svc.too.7.desc":
        "Серіктестікті жою үшін құжаттар мен есептілікті дайындау, бюджет алдындағы міндеттемелерді жабу.",
      "svc.too.8.title": "Есепті қалпына келтіру",
      "svc.too.8.desc":
        "Өткен кезеңдер бойынша бухгалтерлік және салықтық есепті қалпына келтіру, есептілікті түзету және қайта тапсыру.",

      "tax.eyebrow": "Салықтық кеңес",
      "tax.title": "Күрделі мәселелерді байсалды әрі нақты талдаймыз",
      "tax.lead":
        "Қазақстандағы кәсіпкерлер мен компанияларға салық бойынша кеңес — түсінікті қадамдарға назар аудара отырып.",
      "tax.1.title": "Салық режимін таңдау",
      "tax.1.desc": "ЖК мен ЖШС режимдерін және таңдау салдарларын түсінуге көмек.",
      "tax.2.title": "Мәмілелер мен құжаттар",
      "tax.2.desc": "Операциялардың, шарттардың және бастапқы құжаттардың салықтық логикасын тексеру.",
      "tax.3.title": "Даулы жағдайларды талдау",
      "tax.3.desc": "Хабарламаларды, қосымша есептеулерді талдау және негізделген ұстанымды дайындау.",

      "benefits.eyebrow": "Артықшылықтар",
      "benefits.title": "Жұмыс қалай құрылады",
      "benefits.lead": "Ынтымақтастық форматы — бос емес иелер үшін ашық әрі ыңғайлы.",
      "benefits.1.title": "Сенім",
      "benefits.1.desc": "Құжаттармен мұқият жұмыс және клиент деректерінің құпиялылығы.",
      "benefits.2.title": "Мерзімдер",
      "benefits.2.desc": "Есептілік күнтізбесіне және алдын ала келісілген дедлайндарға бағдарлау.",
      "benefits.3.title": "Түсініктілік",
      "benefits.3.desc": "Күрделі терминсіз түсіндіру — не және не үшін жасалатынын түсінесіз.",
      "benefits.4.title": "Байланыс",
      "benefits.4.desc": "Жұмыс мәселелері бойынша WhatsApp арқылы жылдам байланыс.",

      "pricing.eyebrow": "Тарифтер",
      "pricing.title": "Міндетке сай тарифтер",
      "pricing.lead":
        "Нақты баға операциялар көлемі мен бизнес нысанына байланысты. Қорытынды құн алу үшін төмендегі есептеу нысанын толтырыңыз.",
      "price.start.title": "Старт",
      "price.start.price": "Тегін",
      "price.start.1": "Ағымдағы жағдайды талдау",
      "price.start.2": "Қадамдық ұсыныстар",
      "price.start.cta": "Сұрау",
      "price.ip.title": "ЖК · ай сайын",
      "price.onRequest": "Сұраныс бойынша",
      "price.ip.1": "ЖК есебін жүргізу",
      "price.ip.2": "Салық есептілігі",
      "price.ip.3": "Мессенджерде қолдау",
      "price.ip.cta": "100 000 тг-ден",
      "price.too.title": "ЖШС · ай сайын",
      "price.too.1": "Толық бухучет",
      "price.too.2": "Есептілік және жалақы",
      "price.too.3": "Операцияларды сүйемелдеу",
      "price.too.cta": "150 000 тг-ден",
      "price.once.title": "Бір реттік міндет",
      "price.once.list":
        "Есепті қалпына келтіру, есеп дайындау, салық консультациясы, 1С бойынша консультация, жою, есеп тапсыру, ЭАВР, ЭСФ, жүкқұжат, СНТ",
      "price.once.cta": "10 000 тг-ден",

      "calc.title": "Құнын есептеу",
      "calc.lead":
        "Қысқа нысанды толтырыңыз — WhatsApp-та деректеріңізбен хабарлама ашылады. Серверлік жіберусіз.",
      "calc.waTitle": "Сайттан құн есептеу сұрауы",
      "calc.name": "Аты",
      "calc.name.ph": "Сізге қалай жүгінейік",
      "calc.phone": "Телефон",
      "calc.phone.ph": "+7…",
      "calc.business": "Бизнес нысаны",
      "calc.volume": "Операциялар көлемі",
      "calc.staff": "Қызметкерлер саны",
      "calc.activity": "Қызмет түрі",
      "calc.tax": "Салық режимі",
      "calc.nonres": "Резидент еместермен жұмыс",
      "calc.note": "Пікір",
      "calc.note.ph": "Міндетті қысқаша сипаттаңыз",
      "calc.submit": "WhatsApp-қа жіберу",
      "calc.legal": "Батырманы басу арқылы сіз келісесіз",
      "calc.privacy": "құпиялылық саясатымен",
      "calc.choose": "Таңдаңыз",
      "opt.business.ip": "ЖК",
      "opt.business.too": "ЖШС",
      "opt.business.other": "Басқа",
      "opt.volume.1": "Айына 20 құжатқа дейін",
      "opt.volume.2": "Айына 20–100 құжат",
      "opt.volume.3": "Айына 100-ден астам құжат",
      "opt.staff.0": "Қызметкерлер жоқ",
      "opt.staff.1": "1–5",
      "opt.staff.2": "6–20",
      "opt.staff.3": "20-дан астам",
      "opt.act.it": "IT / цифрлық қызметтер",
      "opt.act.trade": "Сауда",
      "opt.act.services": "Қызметтер",
      "opt.act.agro": "Ауыл шаруашылығы",
      "opt.act.edu": "Білім",
      "opt.act.build": "Құрылыс",
      "opt.act.prod": "Өндіріс",
      "opt.act.legal": "ЖСИ / заңгерлік қызметтер",
      "opt.act.hub": "Astana Hub / стартап",
      "opt.act.other": "Басқа",
      "opt.tax.simple": "Жеңілдетілген режим",
      "opt.tax.vat": "ҚҚС бар жалпыға бірдей режим",
      "opt.tax.novat": "ҚҚС-сыз жалпыға бірдей режим",
      "opt.nonres.trade": "Импорт / экспорт",
      "opt.nonres.staff": "Резидент емес қызметкерлер",
      "opt.nonres.all": "Жоғарыда аталғандардың бәрі",
      "opt.nonres.no": "Жоқ",
      "val.business.other": "Басқа / тіркелмеген",
      "val.volume.1": "Айына 20 құжатқа дейін",
      "val.volume.2": "Айына 20–100 құжат",
      "val.volume.3": "Айына 100-ден астам құжат",

      "news.eyebrow": "Жаңалықтар",
      "news.title": "Соңғы жарияланымдар",
      "news.lead": "Instagram-дағы үш жаңа пост — ЖК мен ЖШС үшін пайдалы талдаулар.",
      "news.empty": "Жаңа жарияланымдар осында пайда болады. Әзірше Instagram лентасын қараңыз.",
      "news.more": "Instagram-да қарау",
      "news.fallback": "Instagram жарияланымы",
      "news.0":
        "Таңертең, жұмысқа шығу уақыты, ал баланың температурасы бар. Суық тию маусымында ата-аналар жиі сұрайды: ұлына немесе қызына 15 жас толса, ауруханалық алуға бола ма?",
      "news.1":
        "1С-те бәрі сәйкес келді. Неге әрбір есептен шығаруды қайта тексердім? Шоттар жабық, жүкқұжаттар орнында — жалпыға бірдей режимдегі жылдық есеп алдындағы талдау.",
      "news.2": "Баршаңызға жақсы демалыс! Бухгалтердің күнделігі — әзілмен әрі іске қарай.",
      "month.1": "қаңтар",
      "month.2": "ақпан",
      "month.3": "наурыз",
      "month.4": "сәуір",
      "month.5": "мамыр",
      "month.6": "маусым",
      "month.7": "шілде",
      "month.8": "тамыз",
      "month.9": "қыркүйек",
      "month.10": "қазан",
      "month.11": "қараша",
      "month.12": "желтоқсан",

      "contact.eyebrow": "Байланыс",
      "contact.title": "Жазыңыз — WhatsApp-та жауап беремін",
      "contact.lead":
        "Міндетті қысқаша сипаттаңыз. Бос өрістер толтырылғанша жасырылады.",
      "contact.phone": "WhatsApp / телефон",
      "contact.email": "Email",
      "contact.address": "Мекенжай · 2ГИС",
      "contact.ig": "Instagram",
      "contact.tt": "TikTok",
      "contact.wa": "WhatsApp-қа жазу",
      "wa.float": "WhatsApp-қа жазу",
      "back.top": "Жоғары",

      "footer.tag": "Бухгалтер · салық кеңесшісі",
      "footer.blurb":
        "Астанадағы бухгалтер және Қазақстандағы салық кеңесшісі — ЖК мен ЖШС үшін есеп пен салықтар.",
      "seo.geo":
        "Астанадағы бухгалтерлік қызметтер · Қазақстандағы салық кеңесшісі · ҚР бойынша онлайн",
      "footer.sections": "Бөлімдер",
      "footer.docs": "Құжаттар",
      "footer.privacy": "Құпиялылық саясаты",
      "footer.copy": "Әзірлеген",
      "footer.aria": "Төменгі колонтитул",
      "config.city": "Астана"
    }
  };

  var current = DEFAULT_LANG;

  function normalize(lang) {
    if (!lang) return DEFAULT_LANG;
    lang = String(lang).toLowerCase();
    if (lang === "kaz" || lang === "kz") return "kk";
    if (lang === "eng") return "en";
    if (SUPPORTED.indexOf(lang) !== -1) return lang;
    return DEFAULT_LANG;
  }

  function t(key) {
    var pack = dict[current] || dict[DEFAULT_LANG];
    if (pack[key] != null) return pack[key];
    if (dict[DEFAULT_LANG][key] != null) return dict[DEFAULT_LANG][key];
    return "";
  }

  function setAttr(el, name, value) {
    if (value == null || value === "") return;
    el.setAttribute(name, value);
  }

  function applyTextNodes() {
    var nodes = document.querySelectorAll("[data-i18n]");
    Array.prototype.forEach.call(nodes, function (el) {
      var key = el.getAttribute("data-i18n");
      var value = t(key);
      if (!value) return;
      if (el.tagName === "OPTION") {
        el.textContent = value;
        return;
      }
      el.textContent = value;
    });

    var htmlNodes = document.querySelectorAll("[data-i18n-html]");
    Array.prototype.forEach.call(htmlNodes, function (el) {
      var key = el.getAttribute("data-i18n-html");
      var value = t(key);
      if (value) el.innerHTML = value;
    });

    var phNodes = document.querySelectorAll("[data-i18n-placeholder]");
    Array.prototype.forEach.call(phNodes, function (el) {
      var value = t(el.getAttribute("data-i18n-placeholder"));
      if (value) el.setAttribute("placeholder", value);
    });

    var ariaNodes = document.querySelectorAll("[data-i18n-aria]");
    Array.prototype.forEach.call(ariaNodes, function (el) {
      var value = t(el.getAttribute("data-i18n-aria"));
      if (value) el.setAttribute("aria-label", value);
    });

    var labelNodes = document.querySelectorAll("[data-i18n-label]");
    Array.prototype.forEach.call(labelNodes, function (el) {
      var value = t(el.getAttribute("data-i18n-label"));
      if (value) el.setAttribute("data-label", value);
    });

    var valNodes = document.querySelectorAll("[data-i18n-value]");
    Array.prototype.forEach.call(valNodes, function (el) {
      var value = t(el.getAttribute("data-i18n-value"));
      if (value) el.setAttribute("value", value);
    });

    var titleNodes = document.querySelectorAll("[data-i18n-title]");
    Array.prototype.forEach.call(titleNodes, function (el) {
      var value = t(el.getAttribute("data-i18n-title"));
      if (value) el.setAttribute("data-wa-title", value);
    });
  }

  function siteBaseUrl() {
    var cfg = window.SITE_CONFIG || {};
    var base = cfg.siteUrl || "https://gaukharbekenova.github.io/buh/";
    return String(base).replace(/\/?$/, "/");
  }

  function langUrl(lang) {
    return siteBaseUrl() + "?lang=" + normalize(lang);
  }

  function setMetaBySel(sel, attr, value) {
    var el = document.querySelector(sel);
    if (el && value) el.setAttribute(attr, value);
  }

  function syncLangUrl() {
    try {
      var url = new URL(window.location.href);
      url.searchParams.set("lang", current);
      var next = url.pathname + "?" + url.searchParams.toString() + url.hash;
      if (window.history && history.replaceState) {
        history.replaceState(null, "", next);
      }
    } catch (e) {}
  }

  function applyJsonLd() {
    var el = document.getElementById("site-jsonld");
    if (!el) return;
    var cfg = window.SITE_CONFIG || {};
    var desc = t("meta.description") || "";
    var job =
      current === "en"
        ? "Accountant / tax consultant"
        : current === "kk"
          ? "Бухгалтер / салық кеңесшісі"
          : "Бухгалтер / налоговый консультант";
    var data = {
      "@context": "https://schema.org",
      "@type": ["AccountingService", "ProfessionalService", "LocalBusiness"],
      name: cfg.fullName || "Бекенова Гаухар Забкеновна",
      alternateName: cfg.shortName || "Гаухар Бекенова",
      description: desc,
      url: langUrl(current),
      image: siteBaseUrl() + "assets/images/hero.jpg",
      telephone: cfg.phone || "+77021644984",
      email: cfg.email || "Gaukhar8453@gmail.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: cfg.officeAddress || "ул. Куйши Дина, дом 17, офис 614",
        addressLocality: cfg.city || "Astana",
        addressCountry: "KZ"
      },
      areaServed: [
        { "@type": "City", name: "Astana" },
        { "@type": "Country", name: "Kazakhstan" }
      ],
      availableLanguage: ["ru", "en", "kk"],
      priceRange: t("price.onRequest") || "По запросу",
      founder: {
        "@type": "Person",
        name: cfg.fullName || "Бекенова Гаухар Забкеновна",
        jobTitle: job
      },
      sameAs: []
    };
    var ig = String(cfg.instagram || "").replace(/^@/, "").trim();
    var tt = String(cfg.tiktok || "").replace(/^@/, "").trim();
    if (ig) data.sameAs.push("https://www.instagram.com/" + ig + "/");
    if (tt) data.sameAs.push("https://www.tiktok.com/@" + tt);
    if (!data.sameAs.length) delete data.sameAs;
    el.textContent = JSON.stringify(data);
  }

  function applyMeta() {
    var title = t("meta.title");
    if (title) document.title = title;
    var desc = t("meta.description");
    setMetaBySel('meta[name="description"]', "content", desc);
    setMetaBySel('meta[name="keywords"]', "content", t("meta.keywords"));

    var locale = current === "en" ? "en_US" : current === "kk" ? "kk_KZ" : "ru_RU";
    var pageUrl = langUrl(current);
    var ogTitle = t("meta.ogTitle") || title;
    var ogDesc = t("meta.ogDescription") || desc;

    setMetaBySel('meta[property="og:locale"]', "content", locale);
    setMetaBySel('meta[property="og:url"]', "content", pageUrl);
    setMetaBySel('meta[property="og:title"]', "content", ogTitle);
    setMetaBySel('meta[property="og:description"]', "content", ogDesc);
    setMetaBySel('meta[property="og:image"]', "content", siteBaseUrl() + "assets/images/hero.jpg");

    setMetaBySel('meta[name="twitter:title"]', "content", ogTitle);
    setMetaBySel('meta[name="twitter:description"]', "content", ogDesc);
    setMetaBySel('meta[name="twitter:image"]', "content", siteBaseUrl() + "assets/images/hero.jpg");

    setMetaBySel('link[rel="canonical"]', "href", pageUrl);

    var map = { ru: "ru", en: "en", kk: "kk", "x-default": "ru" };
    Object.keys(map).forEach(function (hreflang) {
      var link = document.querySelector('link[rel="alternate"][hreflang="' + hreflang + '"]');
      if (link) link.setAttribute("href", langUrl(map[hreflang]));
    });

    applyJsonLd();
    syncLangUrl();
  }

  function applySwitcher() {
    var buttons = document.querySelectorAll("[data-lang]");
    Array.prototype.forEach.call(buttons, function (btn) {
      var lang = normalize(btn.getAttribute("data-lang"));
      var active = lang === current;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function apply() {
    document.documentElement.setAttribute("lang", current === "kk" ? "kk" : current);
    applyMeta();
    applyTextNodes();
    applySwitcher();
    document.dispatchEvent(
      new CustomEvent("buh:langchange", { detail: { lang: current } })
    );
  }

  function setLang(lang) {
    current = normalize(lang);
    try {
      localStorage.setItem(STORAGE_KEY, current);
    } catch (e) {}
    apply();
  }

  function getLang() {
    return current;
  }

  function readUrlLang() {
    try {
      var url = new URL(window.location.href);
      return url.searchParams.get("lang");
    } catch (e) {
      return null;
    }
  }

  function bindSwitcher() {
    var root = document.querySelector(".lang-switch");
    if (!root) return;
    root.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-lang]");
      if (!btn || !root.contains(btn)) return;
      e.preventDefault();
      setLang(btn.getAttribute("data-lang"));
    });
  }

  function init() {
    var fromUrl = readUrlLang();
    var saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (e) {}
    if (fromUrl) {
      current = normalize(fromUrl);
    } else {
      current = normalize(saved || DEFAULT_LANG);
    }
    try {
      localStorage.setItem(STORAGE_KEY, current);
    } catch (e) {}
    bindSwitcher();
    apply();
  }

  global.I18N = {
    t: t,
    setLang: setLang,
    getLang: getLang,
    init: init,
    apply: apply,
    dict: dict,
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_LANG: DEFAULT_LANG
  };
})(window);
