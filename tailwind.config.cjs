/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        "card-foreground": "hsl(var(--card-foreground))",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        primary: "hsl(var(--primary))",
        "primary-foreground": "hsl(var(--primary-foreground))",
        secondary: "hsl(var(--secondary))",
        "secondary-foreground": "hsl(var(--secondary-foreground))",
        accent: "hsl(var(--accent))",
        "accent-foreground": "hsl(var(--accent-foreground))",
        popover: "hsl(var(--popover))",
        "popover-foreground": "hsl(var(--popover-foreground))",
        /* Brand colors, fixed in both themes. Documented in config/context.yml. */
        navy: { DEFAULT: "#0F2F4A", deep: "#0A2135", mid: "#12395A", line: "#5E7C90" },
        teal: { DEFAULT: "#12666E", dark: "#0E5A62", light: "#38B0A8", pale: "#7FD3CC" },
        flame: { DEFAULT: "#F0702E", dark: "#CC4E17", text: "#B03E0C", pale: "#FF9A66" },
        cream: "#F1ECE2",
        ink: "#12263A",
        slate: "#41566A",
        sand: { DEFAULT: "#E3DCCD", line: "#C9C0AF" },
        mist: "#D5DCE0",
      },
      fontFamily: {
        heading: ["var(--font-saira)", "system-ui", "sans-serif"],
        body: ["var(--font-public-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: { xl: "1rem", "2xl": "1.25rem" },
      boxShadow: { soft: "0 6px 30px rgba(0,0,0,0.25)" },
      transitionTimingFunction: { smooth: "cubic-bezier(.2,.8,.2,1)" },
      typography: ({ theme }) => ({
        invert: {
          css: {
            "--tw-prose-body": theme("colors.foreground"),
            "--tw-prose-headings": theme("colors.foreground"),
            "--tw-prose-links": theme("colors.accent"),
            "--tw-prose-bold": theme("colors.foreground"),
            "--tw-prose-quotes": theme("colors.foreground"),
            "--tw-prose-captions": theme("colors.muted-foreground"),
            "--tw-prose-code": theme("colors.foreground"),
            "--tw-prose-hr": theme("colors.border"),
            "--tw-prose-th-borders": theme("colors.border"),
            "--tw-prose-td-borders": theme("colors.border"),
          },
        },
      }),
    },
  },
  plugins: [
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- .cjs config file, require() is correct here
    require("@tailwindcss/typography"),
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- .cjs config file, require() is correct here
    require("tailwindcss-animate"),
  ],
};
