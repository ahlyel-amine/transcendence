import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        yellow: "var(--yellow)",
        orange: "var(--orange)",
        red: "var(--red)",
        green: "var(--green)",
        blue: "var(--blue)",
        white : "var(--white)",
      },
      boxShadow: {
        "toplight": "inset 0 1em rgba(255, 255, 255, 0.5)",
        "toplightPx": "inset 0 5px rgba(255, 255, 255, 0.5)",
        "bottomPx": "0 5px rgba(255, 255, 255, 0.5)"
      },
      fontFamily: {
        "geist-sans": "var(--font-geist-sans)",
        "geist-mono": "var(--font-geist-mono)"
      },
    },
  },
  plugins: [],
};
export default config;
