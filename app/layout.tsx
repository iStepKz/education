import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { LocaleProvider } from "./components/LocaleProvider";
import { WhatsAppFloat } from "./components/WhatsAppLink";
import { dictionaries, htmlLang, ogLocale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n/get-locale";
import { SITE_URL, siteName } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = dictionaries[locale];

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t.meta.homeTitle,
      template: `%s — ${siteName}`,
    },
    icons: {
      icon: [{ url: "/images/logo.png", type: "image/png" }],
      apple: [{ url: "/images/logo.png", type: "image/png" }],
    },
    description: t.meta.layoutDescription,
    openGraph: {
      type: "website",
      locale: ogLocale[locale],
      siteName,
      images: [{ url: "/images/logo.png", alt: "iStep" }],
    },
    twitter: {
      card: "summary_large_image",
      images: ["/images/logo.png"],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html lang={htmlLang[locale]} className={`${geistSans.variable} ${geistMono.variable} scroll-smooth antialiased`}>
      <body className="min-h-screen bg-white font-sans text-brand-navy">
        <LocaleProvider locale={locale}>
          {children}
          <WhatsAppFloat />
        </LocaleProvider>
      </body>
    </html>
  );
}
