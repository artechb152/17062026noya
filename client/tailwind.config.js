/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  // IMPORTANT: preflight (Tailwind's global CSS reset) is disabled so it does
  // NOT override the project's existing hand-written design system. We only use
  // Tailwind utility classes (for the background-boxes component).
  corePlugins: { preflight: false },
  theme: { extend: {} },
  plugins: [],
};
