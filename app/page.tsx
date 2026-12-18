import type { Metadata } from "next";
import { ContactForm } from "./components/ContactForm";
import { Corporate, Packages, Team, WhyUs, FAQ } from "./components/WhyUs";
import { Catalog } from "./components/Catalog";
import { Diagnostics } from "./components/Diagnostics";
import { Demos } from "./components/Demos";
import { getPrograms } from "@/lib/catalog";
import { lmsAvailable } from "@/lib/auth/ready";
import { currentSession } from "@/lib/auth/session";
import { features } from "@/lib/features";
import { pageMetadata } from "@/lib/seo";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { JsonLd } from "./components/JsonLd";
import { dictionaries } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n/get-locale";
import { getCourseListJsonLd, getFaqJsonLd, getOrganizationJsonLd, getWebSiteJsonLd } from "@/lib/organization-schema";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = dictionaries[locale];
  return pageMetadata({
    path: "/",
    locale,
    title: t.meta.homeTitle,
    description: t.meta.homeDescription,
  });
}

export default async function Home() {
  const flags = features();
  const locale = await getLocale();
  const programs = getPrograms(locale);
  const session = flags.lms && lmsAvailable() ? await currentSession() : null;
  return (
    <>
      <JsonLd data={getOrganizationJsonLd(locale)} />
      <JsonLd data={getWebSiteJsonLd()} />
      <JsonLd data={getCourseListJsonLd(locale)} />
      <JsonLd data={getFaqJsonLd(locale)} />
      <Header accountEnabled={flags.lms} signedIn={Boolean(session)} />
      <main>
        <Hero programCount={programs.length} demosEnabled={flags.demos} />
        {flags.demos && <Demos />}
        <Catalog />
        <Corporate />
        <Packages />
        <Team />
        <WhyUs />
        {flags.diagnostics && <Diagnostics />}
        <FAQ />
        <ContactForm />
      </main>
      <Footer />
    </>
  );
}
