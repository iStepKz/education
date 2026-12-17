import type { ReactNode } from "react";

type AccordionProps = {
  items: readonly { question: string; answer: ReactNode }[];
  className?: string;
};

export function Accordion({ items, className = "" }: AccordionProps) {
  return (
    <div className={`divide-y divide-slate-200 border-y border-slate-200 ${className}`}>
      {items.map(({ question, answer }) => (
        <details key={question} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold text-brand-navy transition-colors hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue group-open:text-blue-700 [&::-webkit-details-marker]:hidden">
            {question}
            <svg
              aria-hidden="true"
              className="size-5 shrink-0"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            >
              <path d="M3 10h14" />
              <path d="M10 3v14" className="group-open:opacity-0 motion-safe:transition-opacity" />
            </svg>
          </summary>
          <div className="pb-6 leading-relaxed text-slate-600 sm:pr-10">{answer}</div>
        </details>
      ))}
    </div>
  );
}
