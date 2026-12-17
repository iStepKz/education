"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { localeLabel, localeOrder } from "@/lib/i18n";
import { useI18n } from "./LocaleProvider";
import { Button } from "./ui/Button";
import { Container } from "./ui/Container";

export function Header() {
  const { locale, setLocale, t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navLinks = [
    { label: t.nav.home, href: "/#home" },
    { label: t.nav.about, href: "/#about" },
    { label: t.nav.services, href: "/#courses" },
    { label: t.nav.corporate, href: "/#corporate" },
    { label: t.nav.team, href: "/#team" },
    { label: t.nav.contacts, href: "/#contact" },
  ];

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    if (!isOpen) return () => {
      document.body.style.overflow = "";
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isOpen || isScrolled
          ? "border-b border-slate-200/60 bg-white shadow-sm"
          : "bg-white/70 shadow-sm backdrop-blur-md"
      }`}
    >
      <Container>
        <div className="flex h-16 items-center gap-3 sm:h-[4.5rem]">
          <Link
            href="/#home"
            className="relative z-50 inline-flex h-12 min-w-0 shrink items-center justify-center overflow-hidden rounded-lg bg-white px-2 shadow-sm ring-1 ring-slate-100 sm:h-14 sm:shrink-0 sm:px-3"
            onClick={() => setIsOpen(false)}
          >
            <Image
              src="/images/logo.png"
              alt="iStep"
              width={400}
              height={160}
              className="h-9 w-auto max-h-full max-w-[7.25rem] object-contain sm:h-12 sm:max-w-none"
              priority
            />
          </Link>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <nav className="hidden items-center gap-1 xl:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-full px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-brand-navy"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="hidden xl:block">
              <Button href="/#contact" variant="primary" className="px-3 py-1.5 text-xs">
                {t.nav.enroll}
              </Button>
            </div>
            <div
              role="group"
              aria-label={t.languageLabel}
              className="relative z-50 flex items-center rounded-full border border-slate-200 bg-white p-0.5"
            >
              {localeOrder.map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={locale === code}
                  onClick={() => setLocale(code)}
                  className={`rounded-full px-2 py-1 text-[11px] font-semibold tracking-wide transition-colors sm:px-2.5 sm:text-xs ${
                    locale === code ? "bg-brand-navy text-white" : "text-slate-500 hover:text-brand-navy"
                  }`}
                >
                  {localeLabel[code]}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-label={isOpen ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={isOpen}
              className="relative z-50 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-brand-navy transition-colors hover:bg-slate-50 xl:hidden"
              onClick={() => setIsOpen((prev) => !prev)}
            >
            <span className="sr-only">{t.nav.menu}</span>
            <div className="flex w-5 flex-col gap-1.5">
              <span
                className={`block h-0.5 w-full bg-current transition-all duration-300 ${
                  isOpen ? "translate-y-2 rotate-45" : ""
                }`}
              />
              <span
                className={`block h-0.5 w-full bg-current transition-all duration-300 ${
                  isOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`block h-0.5 w-full bg-current transition-all duration-300 ${
                  isOpen ? "-translate-y-2 -rotate-45" : ""
                }`}
              />
            </div>
          </button>
          </div>
        </div>
      </Container>

      <div
        className={`fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto overscroll-contain bg-white sm:top-[4.5rem] xl:hidden ${
          isOpen ? "block" : "hidden"
        }`}
      >
        <Container className="flex flex-col gap-1 py-4 pb-8">
          <nav className="flex flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-xl px-3 py-3 text-lg font-semibold leading-snug text-brand-navy transition-colors hover:bg-brand-blue-light"
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3">
            <Button href="/#contact" variant="primary" className="w-full" onClick={() => setIsOpen(false)}>
              {t.nav.enroll}
            </Button>
          </div>
        </Container>
      </div>
    </header>
  );
}
