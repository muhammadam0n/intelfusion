export function Table({ children, className = "" }) {
  return (
    <div className={`overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm ${className}`.trim()}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm text-ink">{children}</table>
      </div>
    </div>
  );
}

export function THead({ children }) {
  return <thead className="border-b border-gray-200 bg-surface-muted">{children}</thead>;
}

export function TH({ children, className = "" }) {
  return (
    <th className={`px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-secondary ${className}`.trim()}>
      {children}
    </th>
  );
}

export function TBody({ children }) {
  return <tbody className="divide-y divide-gray-100">{children}</tbody>;
}

export function TR({ children, className = "", zebra = false, index = 0 }) {
  const zebraClass = zebra && index % 2 === 1 ? "bg-gray-50/60" : "";
  return <tr className={`transition-colors hover:bg-gray-50/80 ${zebraClass} ${className}`.trim()}>{children}</tr>;
}

export function TD({ children, className = "" }) {
  return <td className={`px-4 py-3 align-top text-ink ${className}`.trim()}>{children}</td>;
}
