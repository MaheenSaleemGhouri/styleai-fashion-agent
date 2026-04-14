import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        accent: ["var(--font-accent)", "Impact", "sans-serif"],
      },
      colors: {
        brand: {
          gold: "#D4AF37",
          goldSoft: "#C9A961",
        },
        ink: {
          DEFAULT: "#0a0a0a",
          surface: "#111111",
        },
        paper: {
          DEFAULT: "#fafafa",
          surface: "#ffffff",
        },
      },
      borderRadius: {
        "2xl": "1rem",
      },
      transitionDuration: {
        DEFAULT: "300ms",
      },
    },
  },
  plugins: [],
};

export default config;
