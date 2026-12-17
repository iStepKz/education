"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { getCatalogLabels, getCategories, getPrograms } from "@/lib/catalog";
import { categoryKeys } from "@/lib/catalog/model";
import { navigation } from "@/lib/i18n/navigation";
import { withLocale } from "@/lib/seo";
import { useI18n } from "./LocaleProvider";
import styles from "./Shell.module.css";

export function ProposalLink({ onNavigate }: { onNavigate?: () => void }) {
  const { locale } = useI18n();
  const pathname = usePathname();
  const course = pathname.startsWith("/courses/") || pathname === "/ai-vibe-coding-astana";

  return (
    <Link href={course ? "#contact" : withLocale("/#contact", locale)} onNavigate={onNavigate} className={styles.proposal}>
      {getCatalogLabels(locale).proposal}
    </Link>
  );
}

export function CategoryLink({ index, onNavigate }: { index?: number; onNavigate?: () => void }) {
  const { locale } = useI18n();
  const home = usePathname() === "/";
  const category = index === undefined ? "" : getCategories(locale)[index];
  const href = withLocale(home || index === undefined ? "/#courses" : `/?category=${categoryKeys[index]}#courses`, locale);

  return (
    <Link
      href={href}
      prefetch={false}
      onNavigate={() => {
        if (home) window.dispatchEvent(new CustomEvent("istep:category", { detail: category }));
        onNavigate?.();
      }}
    >
      {category || getCatalogLabels(locale).showAll}
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M2 8h11m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}

function ProgramMenu({ close }: { close: () => void }) {
  const { locale } = useI18n();
  const programs = useMemo(() => getPrograms(locale), [locale]);

  return (
    <>
      <div className={styles.allPrograms}>
        <CategoryLink onNavigate={close} />
      </div>
      <div className={styles.categories}>
        {getCategories(locale).map((category, index) => (
          <section key={categoryKeys[index]} className={styles.category}>
            <h3><CategoryLink index={index} onNavigate={close} /></h3>
            <ul>
              {programs.filter(program => program.category === category).map(({ slug, title }) => (
                <li key={slug}>
                  <Link href={withLocale(`/courses/${slug}`, locale)} prefetch={false} onNavigate={close}>{title}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

export function Navigation() {
  const { locale, t } = useI18n();
  const copy = navigation[locale];
  const menuId = useId();
  const programsId = useId();
  const nav = useRef<HTMLElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [programsOpen, setProgramsOpen] = useState(false);

  function close() {
    setMobileOpen(false);
    setProgramsOpen(false);
  }

  useEffect(() => {
    if (!mobileOpen && !programsOpen) return;

    function dismiss(event: Event) {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) close();
    }

    function onEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (programsOpen) {
        setProgramsOpen(false);
        trigger.current?.focus();
      } else {
        close();
        burger.current?.focus();
      }
    }

    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", onEscape);
    };
  }, [mobileOpen, programsOpen]);

  return (
    <nav ref={nav} className={styles.navigation} aria-label={copy.navigation}>
      <button
        type="button"
        ref={burger}
        className={styles.burger}
        aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
        aria-expanded={mobileOpen}
        aria-controls={menuId}
        onClick={() => mobileOpen ? close() : setMobileOpen(true)}
      >
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d={mobileOpen ? "M5 5l14 14M19 5 5 19" : "M3 5h18M3 12h18M3 19h18"}
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <div id={menuId} className={styles.links} data-open={mobileOpen}>
        <Link href={withLocale("/#home", locale)} onNavigate={close}>{t.nav.home}</Link>
        <div
          className={styles.programs}
          onBlur={event => {
            // Keep the inline mobile list in place until the next link receives its click.
            if (!mobileOpen && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
              setProgramsOpen(false);
            }
          }}
        >
          <button
            type="button"
            ref={trigger}
            aria-expanded={programsOpen}
            aria-controls={programsId}
            onClick={() => setProgramsOpen(open => !open)}
          >
            {getCatalogLabels(locale).catalog}
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div id={programsId} className={styles.mega} hidden={!programsOpen}>
            <ProgramMenu close={close} />
          </div>
        </div>
        <Link href={withLocale("/#corporate", locale)} onNavigate={close}>{t.nav.corporate}</Link>
        <Link href={withLocale("/#demos", locale)} onNavigate={close}>{copy.solutions}</Link>
        <Link href={withLocale("/#team", locale)} onNavigate={close}>{copy.team}</Link>
        <Link href={withLocale("/#about", locale)} onNavigate={close}>{t.nav.about}</Link>
        <Link href={withLocale("/#contact", locale)} onNavigate={close}>{t.nav.contacts}</Link>
        <ProposalLink onNavigate={close} />
      </div>
    </nav>
  );
}
