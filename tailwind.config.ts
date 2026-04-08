import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#003CFF",
          dark: "#0029CC",
          light: "#E6EDFF",
        },
        text: {
          primary: "#0F172A",
          secondary: "#475569",
          muted: "#94A3B8",
        },
        background: "#F8FAFC",
        surface: "#FFFFFF",
        border: "#E2E8F0",
        success: "#10B981",
        warning: "#F59E0B",
        error: "#EF4444",
        info: "#3B82F6",
      },
      backgroundImage: {
        "primary-gradient": "linear-gradient(135deg, #003CFF 0%, #4F46E5 100%)",
      },
    },
  },
  plugins: [],
} satisfies Config;
