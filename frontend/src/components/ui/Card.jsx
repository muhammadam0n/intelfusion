export function Card({ className = "", children, padding = true }) {
  return <div className={`rounded-2xl border border-gray-100 bg-surface-card shadow-card-md ${padding ? "p-6" : ""} ${className}`.trim()}>{children}</div>;
}

export function CardHeader({ title, description, className = "" }) {
  return (
    <div className={`mb-6 border-b border-gray-100 pb-4 ${className}`.trim()}>
      {title && <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>}
      {description && <p className="mt-1 text-sm text-ink-secondary">{description}</p>}
    </div>
  );
}
