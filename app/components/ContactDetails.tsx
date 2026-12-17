"use client";

import { type ReactNode } from "react";
import { EMAIL, INSTAGRAM_HANDLE, INSTAGRAM_URL, PHONE_DISPLAY, WHATSAPP_URL } from "@/lib/site";
import { useI18n } from "./LocaleProvider";
import { WhatsAppIcon } from "./WhatsAppLink";

const rowClass =
  "group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/80 px-3 py-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-teal/50 hover:bg-white hover:shadow-md";

function RowIcon({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-sm ${className}`}>
      {children}
    </span>
  );
}

function RowText({ label, value, link }: { label: string; value: string; link?: boolean }) {
  return (
    <span className="min-w-0">
      <span className="block text-xs font-semibold uppercase tracking-wide text-brand-muted">{label}</span>
      <span className={`block text-sm font-medium text-brand-navy ${link ? "group-hover:text-brand-teal" : ""}`}>
        {value}
      </span>
    </span>
  );
}

export function ContactDetails() {
  const { t } = useI18n();

  return (
    <ul className="space-y-2.5">
      <li>
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={rowClass}>
          <RowIcon className="bg-[#25D366]">
            <WhatsAppIcon className="h-6 w-6" />
          </RowIcon>
          <RowText label={t.contact.phone} value={PHONE_DISPLAY} link />
        </a>
      </li>
      <li>
        <a href={`mailto:${EMAIL}`} className={rowClass}>
          <RowIcon className="bg-brand-blue">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
              <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
              <path d="M4 7l8 6 8-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </RowIcon>
          <RowText label={t.contact.email} value={EMAIL} link />
        </a>
      </li>
      <li>
        <div className={rowClass}>
          <RowIcon className="bg-brand-navy">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
              <path
                d="M12 21s7-6.1 7-11a7 7 0 10-14 0c0 4.9 7 11 7 11z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </RowIcon>
          <RowText label={t.contact.addressLabel} value={t.contact.address} />
        </div>
      </li>
      <li>
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={rowClass}>
          <RowIcon className="bg-[linear-gradient(135deg,#f9ce34,#ee2a7b_55%,#6228d7)]">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
              <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
            </svg>
          </RowIcon>
          <RowText label={t.contact.instagram} value={INSTAGRAM_HANDLE} link />
        </a>
      </li>
    </ul>
  );
}
