import type { ComponentProps } from "react";

export const fieldClassName =
  "mt-1 block min-h-11 w-full rounded-xl border border-slate-400 bg-white px-3 py-2 text-base font-normal text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 aria-invalid:border-red-700 sm:text-sm";

export function Form({ className = "grid gap-4 text-sm text-brand-navy", ...props }: ComponentProps<"form">) {
  return <form className={className} {...props} />;
}
