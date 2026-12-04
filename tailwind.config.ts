import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // === v2 · Sistema "Trapo" (tokens en globals.css, claro/oscuro) ===
        paper: 'var(--paper)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        'line-strong': 'var(--line-strong)',
        live: 'var(--live)',
        win: 'var(--win)',
        loss: 'var(--loss)',
        draw: 'var(--draw)',

        // === v1 · Dark Stadium (se retira fase a fase) ===
        main: '#0B1120',
        card: '#151F32',
        'card-border': '#1E293B',
        'accent-pitch': '#10B981',
        'accent-gold': '#FACC15',
        'accent-danger': '#EF4444',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Arial Narrow', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: {
        out: 'var(--ease-out)',
        'in-out': 'var(--ease-in-out)',
        drawer: 'var(--ease-drawer)',
      },
    },
  },
  plugins: [],
};

export default config;
