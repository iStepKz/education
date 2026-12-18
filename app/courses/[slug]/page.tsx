import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactForm } from "@/app/components/ContactForm";
import { Footer } from "@/app/components/Footer";
import { Header } from "@/app/components/Header";
import { JsonLd } from "@/app/components/JsonLd";
import { Container } from "@/app/components/ui/Container";
import { lmsAvailable } from "@/lib/auth/ready";
import { currentSession } from "@/lib/auth/session";
import { features } from "@/lib/features";
import { getCatalogLabels, getPrograms } from "@/lib/catalog";
import { getCurriculum } from "@/lib/catalog/curriculum";
import { getLocale } from "@/lib/i18n/get-locale";
import { htmlLang } from "@/lib/i18n/types";
import { getOrganizationJsonLd, getOrganizationProviderReference } from "@/lib/organization-schema";
import { SITE_URL, siteName } from "@/lib/site";
import { alternates, pageMetadata, withLocale } from "@/lib/seo";
import { CourseArt } from "../CourseArt";
import styles from "./course.module.css";

type PageProps = { params: Promise<{ slug: string }> };

async function getCourse({ params }: PageProps) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const programs = getPrograms(locale);
  const program = programs.find(item => item.slug === slug);
  if (!program) notFound();
  const path = `/courses/${program.slug}`;
  return { program, programs, locale, labels: getCatalogLabels(locale), path, url: alternates(path, locale).canonical };
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { program, labels, locale, path } = await getCourse(props);
  const place = { ru: "в Астане", kz: "Астанада", en: "in Astana" }[locale];
  const title = `${program.title} ${place} — ${siteName}`;
  const description = `${program.description} ${labels.location}`;
  return pageMetadata({ path, locale, title, description });
}

export default async function CoursePage(props: PageProps) {
  const { program, programs, locale, labels, url } = await getCourse(props);
  const { slug, title, category, description, hours, level, duration, format, result } = program;
  const { topics, tools, related: relatedSlugs } = getCurriculum(locale, slug);
  const breadcrumbs = [
    { name: labels.home, href: withLocale("/", locale) },
    { name: labels.catalog, href: withLocale("/#courses", locale) },
    { name: title, href: withLocale(`/courses/${slug}`, locale) },
  ];
  const related = programs.filter(item => relatedSlugs.includes(item.slug));

  const course = {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${url}#course`,
    url,
    name: title,
    description,
    provider: { ...getOrganizationProviderReference(), "@type": "Organization", name: siteName },
    inLanguage: htmlLang[locale],
    availableLanguage: ["kk", "ru", "en"],
    educationalLevel: level,
    about: category,
    teaches: topics,
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: ["onsite", "online"],
      courseWorkload: `PT${hours}H`,
      location: {
        "@type": "Place",
        name: labels.location,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Астана",
          addressCountry: "KZ",
        },
      },
    },
  };
  const breadcrumbList = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map(({ name, href }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: href.startsWith("http") ? href : `${SITE_URL}${href}`,
    })),
  };

  return (
    <>
      <JsonLd data={getOrganizationJsonLd(locale)} />
      <JsonLd data={course} />
      <JsonLd data={breadcrumbList} />
      <Header accountEnabled={features().lms} signedIn={Boolean(features().lms && lmsAvailable() ? await currentSession() : null)} />
      <main>
        <section className={styles.hero} aria-labelledby="course-title">
          <Container>
            <nav aria-label={labels.breadcrumbs}>
              <ol className={styles.breadcrumbs}>
                {breadcrumbs.map(({ name, href }, index) => (
                  <li key={href}>
                    {index === breadcrumbs.length - 1
                      ? <span aria-current="page">{name}</span>
                      : <Link href={href}>{name}</Link>}
                  </li>
                ))}
              </ol>
            </nav>
            <div className={styles.columns}>
              <div>
                <p className={styles.category}>{category}</p>
                <h1 id="course-title">{title}</h1>
                <p className={styles.lead}>{description}</p>
                <p className={styles.location}>{labels.location}</p>
                <a className={styles.cta} href="#contact">{labels.proposal}</a>
              </div>
              <div className={styles.summary}>
                <CourseArt slug={slug} />
                <dl>
                  <div><dt>{labels.duration}</dt><dd>{duration}</dd></div>
                  <div><dt>{labels.level}</dt><dd>{level}</dd></div>
                  <div><dt>{labels.format}</dt><dd>{format}</dd></div>
                </dl>
                <p>{labels.durationNote}</p>
              </div>
            </div>
          </Container>
        </section>
        <Container className={styles.content}>
          <div className={styles.columns}>
            <section>
              <h2>{labels.topics}</h2>
              <ul className={styles.topics}>
                {topics.map(topic => <li key={topic}>{topic}</li>)}
              </ul>
              {tools && (
                <>
                  <h3>{labels.tools}</h3>
                  <ul className={styles.tools}>
                    {tools.map(tool => <li key={tool}>{tool}</li>)}
                  </ul>
                </>
              )}
            </section>
            <section className={styles.result}>
              <h2>{labels.result}</h2>
              <p>{result}</p>
              {slug === "itil" && <p className={styles.disclaimer}>{labels.itilNote}</p>}
            </section>
          </div>
          {related.length > 0 && (
            <section className={styles.related}>
              <h2>{labels.related}</h2>
              <ul>
                {related.map(item => (
                  <li key={item.slug}>
                    <Link href={withLocale(`/courses/${item.slug}`, locale)}>
                      {item.title}<span aria-hidden="true">↗</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </Container>
        <ContactForm key={slug} initialProgram={slug} />
      </main>
      <Footer />
    </>
  );
}
