import { getCatalogLabels, getPrograms } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

const languages = [
  ["Russian", `${SITE_URL}/`],
  ["Kazakh", `${SITE_URL}/?lang=kk`],
  ["English", `${SITE_URL}/?lang=en`],
] as const;

export function llmsSummary() {
  const programs = getPrograms("ru");
  return [
    "# iStep",
    "",
    "> ТОО «iStep» — школа корпоративного обучения в Астане. Курсы по искусственному интеллекту и вайб-кодингу, а также ITIL и управлению проектами. Занятия на казахском, русском и английском, очно в Астане и онлайн по Казахстану и всему миру.",
    "",
    "iStep LLP is a corporate training school in Astana, Kazakhstan. It teaches artificial intelligence and vibe coding, plus ITIL and project management. Classes are offered in Kazakh, Russian and English, in person in Astana and online across Kazakhstan and worldwide.",
    "",
    "«iStep» ЖШС — Астанадағы корпоративтік оқыту мектебі. Жасанды интеллект және вайб-кодинг, сондай-ақ ITIL және жобалық басқару курстары. Сабақтар қазақ, орыс және ағылшын тілдерінде, Астанада офлайн және Қазақстан мен бүкіл әлем бойынша онлайн.",
    "",
    "## Language versions",
    ...languages.map(([name, url]) => `- ${name}: ${url}`),
    "",
    "## Courses",
    ...programs.map(program => `- ${program.title}: ${SITE_URL}/courses/${program.slug}`),
    `- AI and vibe coding in Astana: ${SITE_URL}/ai-vibe-coding-astana`,
    "",
    "## Contact",
    "- Phone and WhatsApp: +7 (701) 807-97-71",
    "- Email: info@istep.kz",
    "- Address: Астана, ул. Мухамедханова, 6",
    "- Instagram: https://www.instagram.com/istep_kz/",
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    `Full course list: ${SITE_URL}/llms-full.txt`,
    "",
  ].join("\n");
}

export function llmsFull() {
  const locales = [
    ["ru", "Russian", ""],
    ["kz", "Kazakh", "?lang=kk"],
    ["en", "English", "?lang=en"],
  ] as const;

  const sections = locales.map(([locale, name, query]) => {
    const programs = getPrograms(locale);
    const location = getCatalogLabels(locale).location;
    return [
      `## ${name}`,
      `Home: ${SITE_URL}/${query}`,
      ...programs.map(program => [
        `### ${program.title}`,
        `${SITE_URL}/courses/${program.slug}${query}`,
        program.description,
        `${location} Format: ${program.format}. Duration: ${program.duration}.`,
        program.result,
      ].join("\n")),
    ].join("\n\n");
  });

  return `${llmsSummary()}\n${sections.join("\n\n")}\n`;
}
