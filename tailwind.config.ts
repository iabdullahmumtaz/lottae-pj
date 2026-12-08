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
          50: "#f4f8f8",
          100: "#e8f1f2",
          200: "#d2e3e5",
          300: "#aec9cd",
          400: "#7ea4ab",
          500: "#5b8a92",
          600: "#4a7279",
          700: "#3e5e64",
          800: "#364f54",
          900: "#304348",
          950: "#1c2a2d",
        },
        ink: {
          50: "#f7f8f8",
          100: "#eef0f1",
          200: "#d9dee0",
          300: "#b7c0c4",
          400: "#8e9ba1",
          500: "#6f7e85",
          600: "#59666c",
          700: "#495357",
          800: "#3f474b",
          900: "#243033",
          950: "#171e20",
        },
        accent: {
          DEFAULT: "#c5ccd0",
          soft: "#eef1f2",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 12px 30px -18px rgba(36, 48, 51, 0.18)",
        panel:
          "0 1px 2px rgba(23, 30, 32, 0.03), 0 10px 28px rgba(23, 30, 32, 0.04)",
      },
      backgroundImage: {
        "mesh-light":
          "radial-gradient(ellipse 70% 50% at 8% -8%, rgba(91,138,146,0.08), transparent 55%), radial-gradient(ellipse 50% 40% at 100% 0%, rgba(100,116,139,0.06), transparent 50%), linear-gradient(180deg, #fbfcfc 0%, #f5f7f8 100%)",
      },
    },
  },
  plugins: [forms],
};

export default config;
