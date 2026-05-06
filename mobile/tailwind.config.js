/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#070A12",
        panel: "rgba(255,255,255,0.08)",
        mint: "#82F7C5",
        coral: "#FF7A90",
        lemon: "#FFE66D",
        aqua: "#66E3FF"
      }
    }
  },
  plugins: []
};
