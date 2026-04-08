export default function Spinner({ className = "h-8 w-8", label = "Loading" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3" role="status" aria-label={label}>
      <div
        className={`${className} animate-spin rounded-full border-2 border-brand-primary/30 border-t-brand-primary`}
        aria-hidden
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}
