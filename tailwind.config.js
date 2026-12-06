import defaultTheme from "tailwindcss/defaultTheme";

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      // Svetlija siva paleta (bolja vidljivost na terenu pod svetlima).
      // Menja sve bg-/text-/border-gray-* klase u celoj aplikaciji.
      colors: {
        gray: {
          50: "#f8f9fb",
          100: "#f1f3f6",
          200: "#e5e8ed",
          300: "#d3d8e0",
          400: "#b4bcc9",
          500: "#939dae",
          600: "#717c90",
          700: "#4a5569",
          800: "#343e51",
          900: "#283143",
          950: "#1e2636",
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", ...defaultTheme.fontFamily.sans],
        mono: ['"JetBrains Mono Variable"', "JetBrains Mono", ...defaultTheme.fontFamily.mono],
      },
    },
  },
  plugins: [],
}
