type ProgressBarProps = {
  value: number;
  max?: number;
  label: string;
  className?: string;
};

export function ProgressBar({ value, max = 100, label, className = "" }: ProgressBarProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100;
  const current = Number.isFinite(value) ? Math.max(0, Math.min(value, limit)) : 0;
  return (
    <div
      role="progressbar" aria-label={label}
      aria-valuemin={0} aria-valuemax={limit} aria-valuenow={current}
      className={`h-1.5 w-full overflow-hidden rounded-full bg-slate-200 ${className}`}
    >
      <div
        className="h-full rounded-full bg-linear-to-r from-brand-blue to-brand-teal motion-safe:transition-[width] motion-safe:duration-300"
        style={{ width: `${100 * current / limit}%` }}
      />
    </div>
  );
}
