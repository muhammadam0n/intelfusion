import { forwardRef } from "react";

const variants = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-ink-secondary transition-colors hover:bg-gray-100 hover:text-ink",
  danger: "inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 shadow-sm hover:bg-red-50",
};

export const Button = forwardRef(function Button(
  { variant = "primary", className = "", type = "button", children, ...props },
  ref
) {
  return (
    <button ref={ref} type={type} className={`${variants[variant] || variants.primary} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
});
