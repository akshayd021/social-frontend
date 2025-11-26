/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0b1020",
        surface: "#0f1724",
        primary: "#60a5fa", // soft blue
        accent: "#7c3aed", // purple accent
        muted: "#94a3b8",
        brand: "#3b82f6", // blue for links
      },
    },
  },
  plugins: [],
};
