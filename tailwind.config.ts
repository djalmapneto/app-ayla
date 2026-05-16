import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        title: ["var(--font-fredoka)", "system-ui", "sans-serif"],
        body: ["var(--font-nunito)", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          purple: "#764ba2",
          purpleSoft: "#667eea",
          pink: "#f093fb",
          gold: "#FFD700",
          red: "#FF6B6B",
          teal: "#4ECDC4",
          lilac: "#A78BFA",
        },
        bg: {
          warm: "#FFF8E7",
          rose: "#FFF0F5",
          sky: "#F0F4FF",
        },
      },
      backgroundImage: {
        "brand-gradient":
          "linear-gradient(135deg, #764ba2 0%, #667eea 50%, #f093fb 100%)",
        "page-gradient":
          "linear-gradient(135deg, #FFF8E7 0%, #FFF0F5 50%, #F0F4FF 100%)",
      },
      boxShadow: {
        soft: "0 8px 24px rgba(118, 75, 162, 0.12)",
        pop: "0 12px 32px rgba(240, 147, 251, 0.35)",
      },
      animation: {
        "pop-in": "popIn 280ms cubic-bezier(0.34, 1.56, 0.64, 1)",
        "float-up": "floatUp 1.2s ease-out forwards",
        wiggle: "wiggle 600ms ease-in-out",
      },
      keyframes: {
        popIn: {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        floatUp: {
          "0%": { transform: "translateY(0)", opacity: "1" },
          "100%": { transform: "translateY(-60px)", opacity: "0" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(0deg)" },
          "25%": { transform: "rotate(-6deg)" },
          "75%": { transform: "rotate(6deg)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
