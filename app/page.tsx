import type { Metadata } from "next";
import { AiScenarios } from "./components/AiScenarios";
import { ContactForm } from "./components/ContactForm";
import { Corporate, Team, WhyUs } from "./components/WhyUs";
import { Directions } from "./components/Directions";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { JsonLd } from "./components/JsonLd";
import { dictionaries } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n/get-locale";
import { getOrganizationJsonLd, getWebSiteJsonLd } from "@/lib/organization-schema";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = dictionaries[await getLocale()];

  return {
    title: {
      absolute: t.meta.homeTitle,
    },
    description: t.meta.homeDescription,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title: t.meta.homeTitle,
      description: t.meta.homeOgDescription,
      url: SITE_URL,
    },
  };
}

export default function Home() {
  return (
    <>
      <JsonLd data={getOrganizationJsonLd()} />
      <JsonLd data={getWebSiteJsonLd()} />
      <Header />
      <main>
        <Hero />
        <WhyUs />
        <Directions />
        <AiScenarios />
        <Corporate />
        <Team />
        <ContactForm />
      </main>
      <Footer />
    </>
  );
}
