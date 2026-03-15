import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        body: ['"Inter"', "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
      },
      colors: {
        cream: "#FAF8F3",
        charcoal: "#1A1A1A",
        terracotta: "#C77866",
        "warm-grey": "#8A8580",
        ata: {
          coral: "#C77866",
          teal: "#1A1A1A",
          black: "#1A1A1A",
          gray: "#F0EDE8",
          green: "#5B7B5E",
          yellow: "#C4A97D",
          red: "#C77866",
        },
      },
      backgroundImage: {
        "ata-gradient": "linear-gradient(135deg, #1A1A1A 0%, #C77866 100%)",
      },
    },
  },
  plugins: [],
};
export default config;
