import type { Config } from "tailwindcss"

export default {
  content: [
    "./src/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  important: "#portfolio-hero-root",
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--hero-background) / <alpha-value>)",
        foreground: "rgb(var(--hero-foreground) / <alpha-value>)",
        primary: {
          DEFAULT: "rgb(var(--hero-primary) / <alpha-value>)",
          foreground: "rgb(var(--hero-primary-foreground) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "rgb(var(--hero-secondary) / <alpha-value>)",
          foreground: "rgb(var(--hero-secondary-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "rgb(var(--hero-muted) / <alpha-value>)",
          foreground: "rgb(var(--hero-muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "rgb(var(--hero-accent) / <alpha-value>)",
          foreground: "rgb(var(--hero-accent-foreground) / <alpha-value>)",
        },
        border: "rgb(var(--hero-border) / <alpha-value>)",
        input: "rgb(var(--hero-border) / <alpha-value>)",
        ring: "rgb(var(--hero-ring) / <alpha-value>)",
        destructive: {
          DEFAULT: "rgb(220 38 38 / <alpha-value>)",
          foreground: "rgb(255 255 255 / <alpha-value>)",
        },
      },
      fontFamily: {
        display: ["Space Grotesk", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        glow: "0 24px 80px rgba(0, 212, 255, 0.18)",
      },
    },
  },
  plugins: [],
} satisfies Config
