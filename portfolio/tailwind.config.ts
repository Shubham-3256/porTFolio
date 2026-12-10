import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: 'var(--color-bg)',
        surface: 'var(--color-surface)',
        'surface-elevated': 'var(--color-surface-elevated)',
        'text-primary': 'var(--color-text-primary)',
        'text-secondary': 'var(--color-text-secondary)',
        'text-muted': 'var(--color-text-muted)',
        accent: 'var(--color-accent)',
        'accent-fill': 'var(--color-accent-fill)',
        'accent-foreground': 'var(--color-accent-foreground)',
        error: 'var(--color-error)',
        signal: 'var(--color-signal)',
        violet: 'var(--color-violet)',
        border: 'var(--color-border)',
        'border-strong': 'var(--color-border-strong)',
      },
      fontFamily: {
        display: ['var(--font-space-grotesk)', 'sans-serif'],
        headline: ['var(--font-space-grotesk)', 'sans-serif'],
        body: ['var(--font-instrument-sans)', 'sans-serif'],
        mono: ['var(--font-space-mono)', 'monospace'],
      },
      borderRadius: {
        sm: '2px',
        DEFAULT: '6px',
        md: '8px',
        lg: '12px',
      },
      maxWidth: {
        container: '1360px',
      },
    },
  },
  plugins: [],
};

export default config;
