/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        script: ["var(--font-alex-brush)", "cursive"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      colors: {
        cream: {
          50: "#FDFBF8",
          100: "#FAF5EF",
          200: "#F4ECE1",
          300: "#E8DDD0",
          400: "#D5C5B2",
        },
        espresso: {
          900: "#1D1814",
          950: "#14110E",
        },
        gold: {
          400: "#D6B47C",
          500: "#C49B5F",
          600: "#A88046",
        },
      },
    },
  },
  plugins: [],
};
