export default function EmptyState({ title, description, icon: Icon, className = "" }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-surface-muted/50 px-6 py-14 text-center ${className}`.trim()}
    >
      {Icon && <Icon className="mb-4 h-10 w-10 text-ink-secondary/70" strokeWidth={1.25} aria-hidden />}
      <p className="font-display text-base font-semibold text-ink">{title}</p>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">{description}</p>}
    </div>
  );
}
