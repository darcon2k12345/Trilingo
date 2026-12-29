/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./mobile/index.html",
    "./mobile/src/**/*.{ts,tsx}",
    "./lib/curriculum.ts",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Nunito",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Noto Sans JP",
          "Noto Sans SC",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
