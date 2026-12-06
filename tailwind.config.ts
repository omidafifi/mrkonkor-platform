import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-vazirmatn)", "Tahoma", "Arial", "sans-serif"],
      },
      colors: {
        paper: {
          50: "#FAF9F6",
          100: "#F3F1EB",
          200: "#E5E3DC",
          300: "#D2CFC4",
        },
        ink: {
          950: "#14181F",
          800: "#262C36",
          600: "#525B6B",
          400: "#858E9D",
        },
        brand: {
          50: "#EBF4F2",
          100: "#D2E6E2",
          200: "#A5CEC6",
          300: "#72B2A6",
          400: "#429385",
          500: "#1F7869",
          600: "#0F5C52",
          700: "#0B463F",
          800: "#093732",
          900: "#072B27",
          950: "#041C19",
        },
        terracotta: {
          50: "#FDF3EE",
          100: "#F9E2D7",
          500: "#C85A2B",
          600: "#AE491F",
          700: "#8E3A17",
        },
      },
    },
  },
  plugins: [],
};

export default config;
