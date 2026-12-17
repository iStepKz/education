"use client";

import Image from "next/image";
import { SITE_URL } from "@/lib/site";
import { useI18n } from "./LocaleProvider";
import { Container } from "./ui/Container";

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-slate-200 bg-brand-navy text-white">
      <Container className="py-16">
        <div>
          <Image
            src="/images/logo.png"
            alt="iStep"
            width={320}
            height={128}
            className="h-28 w-auto rounded-xl bg-white px-4 py-3 lg:h-32"
          />
          <p className="mt-4 text-sm font-semibold text-white">{t.footer.legalName}</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">{t.footer.about}</p>
          <p className="mt-3 text-sm">
            <a href={SITE_URL} className="font-medium text-brand-teal transition-colors hover:text-white">
              istep.kz
            </a>
          </p>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
          <p className="text-sm text-slate-500">
            &copy; {new Date().getFullYear()} {t.footer.legalName}. {t.footer.rights}
          </p>
          <div className="flex gap-6 text-sm text-slate-500">
            <a
              href="/politika-konfidencialnosti.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              {t.footer.privacy}
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
