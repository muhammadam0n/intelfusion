/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#8B5CF6",
          secondary: "#EC4899",
          "primary-hover": "#7C3AED",
          "secondary-hover": "#DB2777",
        },
        surface: {
          page: "#F9FAFB",
          card: "#FFFFFF",
          muted: "#F3F4F6",
        },
        ink: {
          DEFAULT: "#111827",
          secondary: "#6B7280",
          muted: "#9CA3AF",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Poppins", "system-ui", "sans-serif"],
      },
      fontSize: {
        label: ["0.8125rem", { lineHeight: "1.25rem", fontWeight: "500" }],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
        "card-md": "0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05)",
        nav: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      },
      maxWidth: {
        content: "80rem",
      },
      transitionDuration: {
        DEFAULT: "200ms",
      },
    },
  },
  plugins: [],
};
