/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{astro,md,js,ts,jsx,tsx}",
  ],
  // wraps every hover: variant in @media (hover: hover) and (pointer: fine), so touch never sees hover styles
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        bg: "#111111",
        text: "#DFDCC9",
        muted: "#8C8A80",
        accent: "#D24973",
        "accent-text": "#DC5C84",
        border: "#2E2D29",
      },
      fontFamily: {
        display: ['"Big Shoulders Display"', "sans-serif"],
        sans: ["Inter", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      // desktop (1440) sizes; the responsive versions are the .t-* classes in src/styles/global.css
      fontSize: {
        display: ["300px", "1"],
        section: ["112px", "0.9"],
        h1: ["64px", "1"],
        h2: ["44px", "1.18"],
        h3: ["28px", "1.25"],
        body: ["18px", "1.55"],
        small: ["15px", "1.5"],
        label: ["13px", "1.3"],
      },
      // px-site = side padding, py-section = section top/bottom, mb-head = section header to content (vars in global.css)
      spacing: {
        site: "var(--pad)",
        section: "var(--section)",
        head: "var(--head)",
      },
      maxWidth: { site: "1440px" },
    },
  },
  plugins: [],
}
