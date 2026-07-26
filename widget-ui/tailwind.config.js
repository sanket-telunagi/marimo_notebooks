/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "media",
  content: [
    './src/**/*.{js,jsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--aw-border))",
        input: "hsl(var(--aw-input))",
        ring: "hsl(var(--aw-ring))",
        background: "hsl(var(--aw-background))",
        foreground: "hsl(var(--aw-foreground))",
        primary: {
          DEFAULT: "hsl(var(--aw-primary))",
          foreground: "hsl(var(--aw-primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--aw-secondary))",
          foreground: "hsl(var(--aw-secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--aw-destructive))",
          foreground: "hsl(var(--aw-destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--aw-muted))",
          foreground: "hsl(var(--aw-muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--aw-accent))",
          foreground: "hsl(var(--aw-accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--aw-popover))",
          foreground: "hsl(var(--aw-popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--aw-card))",
          foreground: "hsl(var(--aw-card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--aw-radius)",
        md: "calc(var(--aw-radius) - 2px)",
        sm: "calc(var(--aw-radius) - 4px)",
      },
    },
  },
  plugins: [],
}
