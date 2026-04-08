export function Field({ label, hint, id, className = "", inputClassName = "", ...inputProps }) {
  const fieldId = id || (label ? `field-${String(label).replace(/\s+/g, "-").toLowerCase()}` : undefined);
  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="mb-2 block text-sm font-medium text-ink-secondary">
          {label}
        </label>
      )}
      <input id={fieldId} className={`input-field ${inputClassName}`.trim()} {...inputProps} />
      {hint && <p className="mt-1.5 text-xs text-ink-secondary">{hint}</p>}
    </div>
  );
}
