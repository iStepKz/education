import type { Metadata } from "next";
import { CoursePage } from "../components/CoursePage";
import { JsonLd } from "../components/JsonLd";
import { dictionaries } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n/get-locale";
import { getOrganizationJsonLd, getOrganizationProviderReference } from "@/lib/organization-schema";
import { SITE_URL } from "@/lib/site";

const pagePath = "/ai-vibe-coding-astana";
const pageUrl = `${SITE_URL}${pagePath}`;

export async function generateMetadata(): Promise<Metadata> {
  const t = dictionaries[await getLocale()];

  return {
    title: {
      absolute: t.meta.courseTitle,
    },
    description: t.meta.courseDescription,
    alternates: {
      canonical: pagePath,
    },
    openGraph: {
      title: t.meta.courseTitle,
      description: t.meta.courseDescription,
      url: pageUrl,
    },
  };
}

export default async function AiVibeCodingAstanaPage() {
  const course = dictionaries[await getLocale()].course;

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.jsonLdName,
    description: course.jsonLdDescription,
    provider: getOrganizationProviderReference(),
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: ["onsite", "online"],
      courseWorkload: "PT6H",
      location: {
        "@type": "Place",
        name: course.placeName,
      },
    },
    offers: {
      "@type": "Offer",
      price: "80000",
      priceCurrency: "KZT",
      description: course.offerDescription,
      url: pageUrl,
    },
  };

  return (
    <>
      <JsonLd data={getOrganizationJsonLd()} />
      <JsonLd data={courseJsonLd} />
      <CoursePage />
    </>
  );
}
