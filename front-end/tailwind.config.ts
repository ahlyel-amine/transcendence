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
        purple : "var(--purple)",
        wine : "var(--wine)",
        Juan : "var(--juan)",
        thunder : "var(--thunder)",
        gray : "var(--gray)",
        empress : "var(--empress)",
        wisteria : "var(--wisteria)",
      },
    },
  },
  plugins: [],
};
export default config;
