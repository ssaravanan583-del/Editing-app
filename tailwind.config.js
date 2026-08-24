/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Core surfaces — graphite, not pure black, slightly blue-cast
        void: "#0E0F12",
        panel: "#17181D",
        elevated: "#1F2128",
        raised: "#26282F",
        stroke: "#2A2C34",
        "stroke-soft": "#212329",
        // Text
        ink: "#E8E9ED",
        "ink-muted": "#8B8D9B",
        "ink-faint": "#5B5D6B",
        // Signature accent pair — signal teal + violet, not the common clay/cream default
        signal: {
          DEFAULT: "#5FE1C9",
          dim: "#3AA98F",
          glow: "#9CF3E4"
        },
        violet: {
          DEFAULT: "#8B7CFF",
          dim: "#6C5CDB"
        },
        amber: "#F2B84B",
        danger: "#FF6B6B"
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        sans: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"]
      },
      boxShadow: {
        panel: "0 0 0 1px rgba(255,255,255,0.03), 0 8px 24px rgba(0,0,0,0.4)",
        glow: "0 0 12px rgba(95,225,201,0.45)"
      }
    }
  },
  plugins: []
};
