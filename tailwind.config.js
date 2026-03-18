// /** @type {import('tailwindcss').Config} */
// module.exports = {
//   content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
//   presets: [require("nativewind/preset")],
//   theme: { extend: {} },
//   plugins: [],
// }

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./store/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#8B0000",
          dark:    "#6D0000",
          light:   "#FDF0F0",
          muted:   "rgba(139,0,0,0.15)",
        },
        surface: {
          DEFAULT: "#F5F0EB",
          card:    "#FAFAF9",
        },
        ink: {
          DEFAULT: "#1A1A1A",
          muted:   "#6B6460",
          soft:    "#9C8E87",
          faint:   "#AEA49C",
          border:  "#E8E0D8",
          divider: "#DDD6CE",
        },
      },
    },
  },
  plugins: [],
};