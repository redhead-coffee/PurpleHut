import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#100D18",
        panel: "#191426",
        violet: { 400: "#A78BFA", 500: "#8B5CF6", 600: "#7C3AED" }
      },
      boxShadow: {
        glow: "0 0 40px rgba(139, 92, 246, 0.14)"
      }
    }
  },
  plugins: []
};

export default config;
