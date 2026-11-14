/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        canvas: v("canvas"), "canvas-2": v("canvas-2"), panel: v("panel"), fg: v("fg"),
        ink: v("ink"), "ink-2": v("ink-2"), muted: v("muted"), label: v("label"), accent: v("accent"),
      },
      fontFamily: {
        sans: ["Geist", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      transitionTimingFunction: { "out-expo": "cubic-bezier(0.22, 1, 0.36, 1)" },
    },
  },
  plugins: [],
};
