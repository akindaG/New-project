import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        cream: "#F8F3EA",
        porcelain: "#FFFCF6",
        linen: "#EFE2CF",
        moss: "#121922",
        sage: "#EEF1F3",
        brass: "#17375B",
        ink: "#121922",
        navy: "#17375B"
      },
      boxShadow: {
        soft: "0 24px 70px rgba(18, 25, 34, 0.12)",
        lift: "0 18px 45px rgba(23, 35, 30, 0.14)"
      },
      backgroundImage: {
        "hero-sheen":
          "linear-gradient(135deg, #FFFCF6 0%, #F8F3EA 50%, #EEF1F3 100%)",
        "section-warm":
          "linear-gradient(180deg, #FFFCF6 0%, #F8F3EA 100%)"
      }
    }
  },
  plugins: []
};

export default config;
