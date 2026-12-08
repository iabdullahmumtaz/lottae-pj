import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/rizzui/dist/*.{js,ts,jsx,tsx}",
  ],
  darkMode: ["class"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef9fa",
          100: "#d5f0f3",
          200: "#afe1e8",
          300: "#78cbd6",
          400: "#3aadb9",
          500: "#1aa3b3",
          600: "#157f90",
          700: "#0e6e80",
          800: "#125866",
          900: "#144955",
          950: "#0a2f38",
        },
        ink: {
          50: "#f6f8f8",
          100: "#e7eef0",
          200: "#d0dde1",
          300: "#a9c0c7",
          400: "#7b9ea8",
          500: "#5f828d",
          600: "#516b75",
          700: "#465961",
          800: "#3d4b52",
          900: "#172026",
          950: "#10161a",
        },
        accent: {
          DEFAULT: "#ffe14a",
          soft: "#fff3a8",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(21, 127, 144, 0.25)",
        panel: "0 1px 2px rgba(16, 22, 26, 0.04), 0 8px 24px rgba(16, 22, 26, 0.06)",
      },
      backgroundImage: {
        "mesh-light":
          "radial-gradient(ellipse 80% 60% at 10% -10%, rgba(26,163,179,0.18), transparent 55%), radial-gradient(ellipse 60% 50% at 100% 0%, rgba(14,110,128,0.12), transparent 50%), linear-gradient(180deg, #f6f8f8 0%, #eef5f6 100%)",
        "mesh-dark":
          "radial-gradient(ellipse 70% 50% at 20% 0%, rgba(26,163,179,0.2), transparent 50%), linear-gradient(180deg, #10161a 0%, #172026 100%)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
      },
      animation: {
        float: "float 5s ease-in-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [forms],
};

export default config;
