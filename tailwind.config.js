import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#102b46",
        sidebar: "#142b45",
        "sidebar-active": "#2b506f",
        "sidebar-text": "#d2dce8",
        accent: "#087e71",
        "accent-alt": "#24405f",
        "accent-line": "#d4dfeb",
        canvas: "#f3f6fb",
        ink: "#17263e",
        muted: "#667b91",
        line: "#dfe6ef",
        brandblue: "#0747a8",
        mint: "#56dfbf",
        "mint-bg": "#e6f4ee",
        "mint-fg": "#116b58",
      },
      fontFamily: {
        sans: [
          "system-ui",
          "Noto Sans Bengali",
          "Hind Siliguri",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 43, 70, 0.06), 0 1px 3px rgba(16, 43, 70, 0.08)",
        pop: "0 8px 24px rgba(16, 43, 70, 0.16)",
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: ["light"],
    logs: false,
  },
};