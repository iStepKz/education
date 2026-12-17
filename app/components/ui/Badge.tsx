type BadgeProps = {
  children: string;
  className?: string;
};

export function Badge({
  children,
  className = "inline-block rounded-full bg-brand-blue-light px-3 py-1 text-xs font-semibold text-blue-800",
}: BadgeProps) {
  return <span className={className}>{children}</span>;
}
