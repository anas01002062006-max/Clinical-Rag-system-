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
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        clinical: {
          50: "#EEF3FE",
          100: "#DCE6FD",
          200: "#B3C9FA",
          300: "#7FA3F5",
          400: "#4B7CEE",
          500: "#2F5FE0",
          600: "#2447BE",
          700: "#1C3795",
          800: "#172C74",
          900: "#132359",
        },
        evidence: {
          high: "#0EA472",
          medium: "#F5A524",
          low: "#94A3B8",
        },
        danger: {
          DEFAULT: "#E5484D",
          bg: "#FDEDEE",
          bgDark: "#3B1618",
        },
        warn: {
          DEFAULT: "#F5A524",
          bg: "#FEF6E7",
          bgDark: "#3A2A0A",
        },
        success: {
          DEFAULT: "#0EA472",
          bg: "#E9F7F1",
          bgDark: "#0C2A20",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.06)",
        softDark: "0 1px 2px rgba(0,0,0,0.3), 0 8px 24px rgba(0,0,0,0.4)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "0.35" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.35s ease-out",
        "pulse-dot": "pulse-dot 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
