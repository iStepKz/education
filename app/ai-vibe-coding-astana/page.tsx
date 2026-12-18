import type { Metadata } from "next";
import { CoursePage } from "../components/CoursePage";
import { JsonLd } from "../components/JsonLd";
import { lmsAvailable } from "@/lib/auth/ready";
import { currentSession } from "@/lib/auth/session";
import { features } from "@/lib/features";
import { dictionaries } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n/get-locale";
import { getOrganizationJsonLd, getOrganizationProviderReference } from "@/lib/organization-schema";
import { alternates, pageMetadata } from "@/lib/seo";
import { htmlLang } from "@/lib/i18n/types";

const pagePath = "/ai-vibe-coding-astana";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = dictionaries[locale];
  return pageMetadata({
    path: pagePath,
    locale,
    title: t.meta.courseTitle,
    description: t.meta.courseDescription,
  });
}

export default async function AiVibeCodingAstanaPage() {
  const locale = await getLocale();
  const course = dictionaries[locale].course;
  const pageUrl = alternates(pagePath, locale).canonical;

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.jsonLdName,
    description: course.jsonLdDescription,
    url: pageUrl,
    inLanguage: htmlLang[locale],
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
      <JsonLd data={getOrganizationJsonLd(locale)} />
      <JsonLd data={courseJsonLd} />
      <CoursePage accountEnabled={features().lms} signedIn={Boolean(features().lms && lmsAvailable() ? await currentSession() : null)} />
    </>
  );
}
