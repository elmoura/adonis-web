import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#111111",
          dark: "#000000",
          light: "#f1efe9",
        },
        text: {
          primary: "#111111",
          secondary: "#626260",
          muted: "#7b7b78",
        },
        background: "#faf9f6",
        surface: "#faf9f6",
        surfaceAlt: "#ffffff",
        border: "#dedbd6",
        success: "#2c6415",
        warning: "#F59E0B",
        error: "#EF4444",
        info: "#65b5ff",
        fin: "#ff5600",
      },
      backgroundImage: {
        "primary-gradient": "linear-gradient(135deg, #111111 0%, #313130 100%)",
      },
    },
  },
  plugins: [],
} satisfies Config;
