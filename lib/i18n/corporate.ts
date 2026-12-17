import type { Locale } from "./types";

export const packageNames = ["START", "BUSINESS", "ENTERPRISE"] as const;
export const divisions = ["iStep Academy", "iStep AI Lab", "iStep Consulting", "iStep Online"] as const;

type CorporateCopy = {
  training: {
    label: string;
    title: string;
    stages: [title: string, description: string][];
    benefitsTitle: string;
    benefits: string[];
  };
  packages: {
    title: string;
    recommended: string;
    action: string;
    note: string;
    offers: Record<(typeof packageNames)[number], {
      price: string;
      unit?: string;
      features: string[];
    }>;
  };
  about: {
    label: string;
    title: string;
    description: string;
    course: string;
    divisions: Record<(typeof divisions)[number], string>;
  };
  faq: {
    title: string;
    contact: string;
    items: { question: string; answer: string }[];
  };
};

export const corporate: Record<Locale, CorporateCopy> = {
  ru: {
    training: {
      label: "Корпоративное обучение",
      title: "Обучение, адаптированное под ваш бизнес",
      stages: [
        ["Диагностика потребностей", "Обсуждаем с руководителями, какие задачи отнимают время у команды и что сотрудники уже умеют."],
        ["Разработка индивидуальной программы", "Выбираем темы, инструменты и примеры из вашей отрасли. Согласуем график и критерии оценки."],
        ["Практическое обучение", "Эксперт показывает приём, участники применяют его к своей задаче и получают обратную связь."],
        ["Создание цифровых решений", "Собираем прототип для выбранного процесса — например, помощника для сравнения предложений поставщиков."],
        ["Оценка результатов", "Сверяем итоговую работу с критериями, которые согласовали в начале. Разбираем, что ещё нужно доработать."],
        ["Дополнительное сопровождение", "По договорённости помогаем команде проверить решение в работе и внести изменения после первых испытаний."],
      ],
      benefitsTitle: "Условия обучения",
      benefits: [
        "Живые занятия с экспертами", "Адаптация под отрасль",
        "Практика на ваших задачах", "Онлайн и очно",
        "Выезд в регионы Казахстана", "Обучение на трёх языках",
        "Сертификаты iStep", "Записи по договорённости",
        "Индивидуальный график", "В группе или персонально",
      ],
    },
    packages: {
      title: "Пакеты корпоративного обучения",
      recommended: "Рекомендуем",
      action: "Получить коммерческое предложение",
      note: "Стоимость и продолжительность обучения зависят от количества участников, формата, содержания программы и объёма дополнительных услуг.",
      offers: {
        START: {
          price: "от 80 000 ₸",
          unit: "за участника в базовом онлайн-формате",
          features: ["Базовое обучение", "Обзор возможностей ИИ", "Практические задания", "Учебные материалы", "Сертификат iStep"],
        },
        BUSINESS: {
          price: "По запросу",
          features: [
            "Адаптация под компанию", "Практическое обучение", "Вайб-кодинг", "Создание прототипов",
            "Настройка ИИ-инструментов", "Учебные материалы", "Сертификаты iStep", "Возможность сопровождения",
          ],
        },
        ENTERPRISE: {
          price: "Индивидуальный расчёт",
          features: [
            "Диагностика потребностей", "Индивидуальная программа", "Несколько направлений обучения", "Профильные эксперты",
            "Разработка прототипов", "Рекомендации руководству", "Сопровождение внедрения", "Индивидуальный график",
          ],
        },
      },
    },
    about: {
      label: "О компании",
      title: "Направления iStep",
      description: "iStep — казахстанский центр корпоративного обучения, искусственного интеллекта, цифровой трансформации, управления ИТ и проектами. На занятиях команды создают собственные цифровые решения для повседневной работы.",
      course: "ИИ и вайб-кодинг в Астане",
      divisions: {
        "iStep Academy": "Проводим практические интенсивы и программы повышения квалификации для компаний и отдельных специалистов.",
        "iStep AI Lab": "Разрабатываем веб-приложения и автоматизируем бизнес-процессы. Сайт с SEO-продвижением — от 99 000 ₸, ИИ-ассистенты — по запросу.",
        "iStep Consulting": "Помогаем выбрать, где применять ИИ, как организовать управление ИТ и проектами и с чего начать цифровую трансформацию.",
        "iStep Online": "Развиваем собственную образовательную платформу для самостоятельного обучения и проверки знаний.",
      },
    },
    faq: {
      title: "Частые вопросы",
      contact: "Задать вопрос",
      items: [
        {
          question: "Нужно ли знать программирование?",
          answer: "Для вводных занятий по ИИ и вайб-кодингу писать код не нужно. Для технических программ заранее уточним, какие навыки понадобятся.",
        },
        {
          question: "Можно ли адаптировать программу?",
          answer: "Да. В пакетах BUSINESS и ENTERPRISE подбираем темы, инструменты и задания под вашу отрасль и опыт сотрудников.",
        },
        {
          question: "Проводится ли обучение в регионах?",
          answer: "Да, эксперты выезжают в регионы Казахстана. Укажите город в заявке, чтобы согласовать даты и условия выезда. Занятия также можно провести онлайн.",
        },
        {
          question: "На каких языках проходит обучение?",
          answer: "На казахском, русском и английском. Язык для вашей группы согласуем до начала обучения.",
        },
        {
          question: "Какие инструменты используются?",
          answer: "Зависит от программы. Например, для работы с текстами используем ChatGPT и Claude, для прототипов — Cursor, для анализа данных — Excel и Power BI.",
        },
        {
          question: "Нужны ли платные подписки?",
          answer: "Не всегда. Для некоторых функций нужен платный тариф. До начала занятий уточним, какие доступы нужны и можно ли использовать корпоративные лицензии.",
        },
        {
          question: "Как обеспечивается конфиденциальность?",
          answer: "Заранее согласуем с вами допустимые материалы и сервисы. Для практики можно взять учебные или обезличенные данные. Не загружайте конфиденциальные документы в публичные ИИ-сервисы.",
        },
        {
          question: "Выдаются ли сертификаты?",
          answer: "Да, по завершении обучения участники получают сертификат iStep о прохождении программы.",
        },
        {
          question: "Предоставляются ли записи?",
          answer: "По договорённости. Возможность записи и доступ к ней обсуждаем заранее с учётом согласия участников и правил компании.",
        },
        {
          question: "Можно ли объединить несколько программ?",
          answer: "Да. В пакете ENTERPRISE можно объединить несколько направлений, убрать повторяющиеся темы и составить расписание для разных подразделений.",
        },
        {
          question: "Как рассчитывается стоимость?",
          answer: "Базовое онлайн-обучение стоит от 80 000 ₸ за участника. Итоговая сумма зависит от размера группы, формата, программы и дополнительных услуг.",
        },
        {
          question: "Как получить КП?",
          answer: "Выберите пакет или заполните форму заявки ниже. Укажите интересующие программы, число участников, город и формат. Мы уточним детали и подготовим коммерческое предложение.",
        },
        {
          question: "Чем отличается обучение ITIL от международной сертификации?",
          answer: "На занятиях iStep разбираем принципы ITIL и их применение в управлении ИТ-услугами. Сертификат iStep подтверждает прохождение обучения. Для международной сертификации нужно отдельно сдать официальный экзамен.",
        },
      ],
    },
  },
  kz: {
    training: {
      label: "Корпоративтік оқыту",
      title: "Бизнесіңізге бейімделген оқыту",
      stages: [
        ["Қажеттіліктерді анықтау", "Басшылармен бірге қандай міндеттер көп уақыт алатынын және қызметкерлердің қандай дағдылары бар екенін анықтаймыз."],
        ["Жеке бағдарлама әзірлеу", "Салаңызға сай тақырыптарды, құралдар мен мысалдарды таңдаймыз. Кесте мен бағалау өлшемдерін келісеміз."],
        ["Практикалық оқыту", "Сарапшы әдісті көрсетеді, қатысушылар оны өз жұмысына қолданып, кері байланыс алады."],
        ["Цифрлық шешімдер жасау", "Таңдалған жұмыс үдерісіне арналған прототип жасаймыз. Мысалы, жеткізушілердің ұсыныстарын салыстыратын көмекші құрастырамыз."],
        ["Нәтижелерді бағалау", "Қорытынды жұмысты алдын ала келісілген өлшемдер бойынша бағалап, нені жетілдіру қажет екенін талқылаймыз."],
        ["Қосымша қолдау", "Келісім бойынша шешімді жұмыс барысында сынауға және алғашқы нәтижелерге сүйеніп түзетулер енгізуге көмектесеміз."],
      ],
      benefitsTitle: "Оқыту шарттары",
      benefits: [
        "Сарапшылармен тікелей сабақтар", "Салаңызға бейімделген мазмұн",
        "Өз міндеттеріңізге негізделген тәжірибе", "Онлайн және офлайн",
        "Қазақстан өңірлеріне бару", "Үш тілде оқыту",
        "iStep сертификаттары", "Келісім бойынша сабақ жазбалары",
        "Жеке кесте", "Топтық және жеке сабақтар",
      ],
    },
    packages: {
      title: "Корпоративтік оқыту пакеттері",
      recommended: "Ұсынамыз",
      action: "Коммерциялық ұсыныс алу",
      note: "Оқу құны мен ұзақтығы қатысушылар санына, оқыту форматына, бағдарлама мазмұнына және қосымша қызметтер көлеміне байланысты.",
      offers: {
        START: {
          price: "80 000 ₸-ден бастап",
          unit: "базалық онлайн форматта бір қатысушыға",
          features: ["Базалық оқыту", "ЖИ мүмкіндіктеріне шолу", "Практикалық тапсырмалар", "Оқу материалдары", "iStep сертификаты"],
        },
        BUSINESS: {
          price: "Сұраныс бойынша",
          features: [
            "Компанияға бейімдеу", "Практикалық оқыту", "Вайб-кодинг", "Прототиптер жасау",
            "ЖИ құралдарын баптау", "Оқу материалдары", "iStep сертификаттары", "Қосымша қолдау мүмкіндігі",
          ],
        },
        ENTERPRISE: {
          price: "Жеке есептеледі",
          features: [
            "Қажеттіліктерді анықтау", "Жеке бағдарлама", "Бірнеше оқу бағыты", "Салалық сарапшылар",
            "Прототиптер әзірлеу", "Басшылыққа ұсыныстар", "Енгізу кезінде қолдау", "Жеке кесте",
          ],
        },
      },
    },
    about: {
      label: "Компания туралы",
      title: "iStep бағыттары",
      description: "iStep — корпоративтік оқыту, жасанды интеллект, цифрлық трансформация, АТ және жобаларды басқару салаларындағы қазақстандық орталық. Сабақта командалар күнделікті жұмысына қажетті цифрлық шешімдерді өздері жасайды.",
      course: "Астанадағы ЖИ және вайб-кодинг курсы",
      divisions: {
        "iStep Academy": "Компаниялар мен жеке мамандарға арналған практикалық қарқынды курстар мен біліктілікті арттыру бағдарламаларын өткіземіз.",
        "iStep AI Lab": "Веб-қосымшалар әзірлейміз және бизнес-процестерді автоматтандырамыз. SEO-ілгерілетуі бар сайт — 99 000 ₸-ден бастап, ЖИ көмекшілері — сұраныс бойынша.",
        "iStep Consulting": "ЖИ қолдану бағыттарын таңдауға, АТ мен жобаларды басқаруды ұйымдастыруға және цифрлық трансформацияны бастауға көмектесеміз.",
        "iStep Online": "Өз бетімен білім алуға және білімді тексеруге арналған жеке оқу платформамызды дамытып жатырмыз.",
      },
    },
    faq: {
      title: "Жиі қойылатын сұрақтар",
      contact: "Сұрақ қою",
      items: [
        {
          question: "Бағдарламалауды білу қажет пе?",
          answer: "ЖИ және вайб-кодинг бойынша кіріспе сабақтарда код жаза білу міндетті емес. Техникалық бағдарламаларға қажетті дағдыларды алдын ала нақтылаймыз.",
        },
        {
          question: "Бағдарламаны бейімдеуге бола ма?",
          answer: "Иә. BUSINESS және ENTERPRISE пакеттерінде тақырыптарды, құралдар мен тапсырмаларды салаңызға және қызметкерлердің тәжірибесіне сай таңдаймыз.",
        },
        {
          question: "Өңірлерде оқыту өткізіле ме?",
          answer: "Иә, сарапшылар Қазақстан өңірлеріне барады. Күндер мен сапар шарттарын келісу үшін өтінімде қалаңызды көрсетіңіз. Сабақты онлайн да өткізуге болады.",
        },
        {
          question: "Оқыту қай тілдерде өтеді?",
          answer: "Қазақ, орыс және ағылшын тілдерінде. Топтың оқу тілін сабақ басталғанға дейін келісеміз.",
        },
        {
          question: "Қандай құралдар қолданылады?",
          answer: "Бағдарламаға байланысты. Мысалы, мәтінмен жұмыс істеуге ChatGPT мен Claude, прототип жасауға Cursor, деректерді талдауға Excel мен Power BI қолданамыз.",
        },
        {
          question: "Ақылы жазылымдар қажет пе?",
          answer: "Әрдайым емес. Кейбір функцияларға ақылы тариф қажет. Қандай қолжетімділік керегін және корпоративтік лицензияларды пайдалануға болатынын алдын ала нақтылаймыз.",
        },
        {
          question: "Құпиялылық қалай қамтамасыз етіледі?",
          answer: "Рұқсат етілген материалдар мен сервистерді алдын ала келісеміз. Тәжірибеде оқу деректерін немесе иесіздендірілген деректерді қолдануға болады. Құпия құжаттарды жалпыға қолжетімді ЖИ сервистеріне жүктемеңіз.",
        },
        {
          question: "Сертификаттар беріле ме?",
          answer: "Иә, оқуды аяқтаған қатысушылар бағдарламадан өткенін растайтын iStep сертификатын алады.",
        },
        {
          question: "Сабақ жазбалары беріле ме?",
          answer: "Келісім бойынша. Қатысушылардың келісімі мен компания ережелерін ескере отырып, сабақты жазу және жазбаға қол жеткізу шарттарын алдын ала талқылаймыз.",
        },
        {
          question: "Бірнеше бағдарламаны біріктіруге бола ма?",
          answer: "Иә. ENTERPRISE пакетінде бірнеше бағытты біріктіріп, қайталанатын тақырыптарды алып тастауға және әр бөлімге жеке кесте құруға болады.",
        },
        {
          question: "Оқу құны қалай есептеледі?",
          answer: "Базалық онлайн оқыту бір қатысушыға 80 000 ₸-ден басталады. Жалпы құны топтың көлеміне, форматқа, бағдарлама мен қосымша қызметтерге байланысты.",
        },
        {
          question: "Коммерциялық ұсынысты қалай алуға болады?",
          answer: "Пакетті таңдаңыз немесе төмендегі өтінім нысанын толтырыңыз. Қажетті бағдарламаларды, қатысушылар санын, қаланы және форматты көрсетіңіз. Біз мәліметтерді нақтылап, коммерциялық ұсыныс дайындаймыз.",
        },
        {
          question: "ITIL оқуының халықаралық сертификаттаудан айырмашылығы қандай?",
          answer: "iStep сабақтарында ITIL қағидалары мен оларды АТ қызметтерін басқаруда қолдануды қарастырамыз. iStep сертификаты оқудан өткеніңізді растайды. Халықаралық сертификат алу үшін ресми емтиханды бөлек тапсыру қажет.",
        },
      ],
    },
  },
  en: {
    training: {
      label: "Corporate training",
      title: "Training tailored to your business",
      stages: [
        ["Assess your needs", "We ask managers which tasks take up the most time and what skills the team already has."],
        ["Design a custom program", "We select topics, tools and examples from your industry, then agree on a schedule and criteria for success."],
        ["Practice with an expert", "The trainer demonstrates a technique. Participants try it on a task from their own work and get feedback."],
        ["Build digital solutions", "The team builds a prototype for a specific process, such as an assistant that compares supplier quotes."],
        ["Evaluate results", "We review the final work against the criteria agreed at the start and identify what still needs improvement."],
        ["Arrange follow-up support", "On request, we help the team test the solution at work and refine it after the first trials."],
      ],
      benefitsTitle: "How we work with your team",
      benefits: [
        "Live sessions with experts", "Industry-specific content",
        "Practice on your own tasks", "Online and in person",
        "On-site training across Kazakhstan", "Training in three languages",
        "iStep certificates", "Recordings by agreement",
        "Flexible scheduling", "Group or individual sessions",
      ],
    },
    packages: {
      title: "Corporate training packages",
      recommended: "Recommended",
      action: "Request a proposal",
      note: "The price and duration depend on the number of participants, delivery format, program content and scope of additional services.",
      offers: {
        START: {
          price: "From 80,000 ₸",
          unit: "per participant for basic online training",
          features: ["Core training", "Overview of AI capabilities", "Hands-on exercises", "Learning materials", "iStep certificate"],
        },
        BUSINESS: {
          price: "On request",
          features: [
            "Content tailored to your company", "Hands-on training", "Vibe coding", "Prototyping",
            "AI tool setup", "Learning materials", "iStep certificates", "Optional follow-up support",
          ],
        },
        ENTERPRISE: {
          price: "Custom quote",
          features: [
            "Needs assessment", "Custom program", "Multiple learning tracks", "Subject matter experts",
            "Prototype development", "Recommendations for management", "Implementation support", "Custom schedule",
          ],
        },
      },
    },
    about: {
      label: "About us",
      title: "What we do at iStep",
      description: "iStep is a Kazakhstan-based center for corporate training, artificial intelligence, digital transformation, IT management and project management. In our workshops, teams build their own digital solutions for everyday tasks.",
      course: "AI and vibe coding in Astana",
      divisions: {
        "iStep Academy": "We run hands-on workshops and professional development programs for companies and individual learners.",
        "iStep AI Lab": "We develop web apps and automate business processes. Websites with SEO start at 99,000 ₸. AI assistants are available on request.",
        "iStep Consulting": "We help organizations identify uses for AI, manage IT and projects, and plan the first steps in digital transformation.",
        "iStep Online": "We’re developing our own learning platform for self-paced study and knowledge checks.",
      },
    },
    faq: {
      title: "Frequently asked questions",
      contact: "Ask a question",
      items: [
        {
          question: "Do I need programming experience?",
          answer: "No coding experience is needed for introductory AI and vibe coding sessions. For technical programs, we’ll confirm the skills you need in advance.",
        },
        {
          question: "Can we customize the program?",
          answer: "Yes. With BUSINESS and ENTERPRISE, we adapt the topics, tools and exercises to your industry and your team’s experience.",
        },
        {
          question: "Do you offer training outside Astana?",
          answer: "Yes, our experts travel throughout Kazakhstan. Include your city in the request so we can discuss dates and travel arrangements. Online sessions are also available.",
        },
        {
          question: "Which languages do you teach in?",
          answer: "Kazakh, Russian and English. We’ll confirm the language for your group before training begins.",
        },
        {
          question: "What tools do you use?",
          answer: "It depends on the program. Examples include ChatGPT and Claude for writing, Cursor for prototyping, and Excel and Power BI for data analysis.",
        },
        {
          question: "Do we need paid subscriptions?",
          answer: "Not always. Some features require a paid plan. We’ll confirm what access you need and whether your company’s licenses will work before the sessions begin.",
        },
        {
          question: "How do you handle confidential information?",
          answer: "We agree in advance on which materials and services your company allows. Exercises can use sample or anonymized data. Do not upload confidential documents to public AI services.",
        },
        {
          question: "Do participants receive certificates?",
          answer: "Yes. Participants receive an iStep certificate when they complete the program.",
        },
        {
          question: "Are recordings available?",
          answer: "By prior agreement. We discuss recording and access arrangements in advance, subject to participant consent and company policy.",
        },
        {
          question: "Can we combine several programs?",
          answer: "Yes. With ENTERPRISE, you can combine learning tracks, remove overlapping topics and set different schedules for each department.",
        },
        {
          question: "How is the price calculated?",
          answer: "Basic online training starts at 80,000 ₸ per participant. The final price depends on group size, delivery format, program content and any extra services.",
        },
        {
          question: "How can I get a proposal?",
          answer: "Choose a package or fill in the form below. Include the programs you’re interested in, participant count, city and preferred format. We’ll confirm the details and prepare a proposal.",
        },
        {
          question: "How does ITIL training differ from international certification?",
          answer: "iStep sessions cover ITIL principles and how to apply them in IT service management. An iStep certificate confirms course completion. International certification requires passing a separate official exam.",
        },
      ],
    },
  },
};
