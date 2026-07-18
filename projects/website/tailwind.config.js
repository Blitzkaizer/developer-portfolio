/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: "#1e4d7a",
          light: "#2a6ba8",
          dark: "#143555",
        },
        gold: {
          DEFAULT: "#d4af37",
          light: "#f3e5ab",
          dark: "#aa7c11",
        },
        surface: "#ffffff",
        muted: "#f8f9fb",
        border: "#e8ecf1",
        mainText: "#1a1d23",
        secondaryText: "#5b6778",
        mutedText: "#8e99a9",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      screens: {
        mobile: "480px",
        tablet: "768px",
        desktop: "1024px",
      },
    },
  },
  plugins: [],
}
