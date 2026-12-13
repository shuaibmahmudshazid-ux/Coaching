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
        navy: {
          950: '#060C1D',
          900: '#0E1B38',
          800: '#162850',
          700: '#1F3768',
        },
        electric: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
        },
        amber: {
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        ink: {
          900: '#172033',
          700: '#334155',
          500: '#64748B',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        bangla: ['var(--font-bangla)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      backgroundImage: {
        'physics-grid':
          'linear-gradient(to right, rgba(37, 99, 235, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(37, 99, 235, 0.06) 1px, transparent 1px)',
        'hero-radial':
          'radial-gradient(circle at 75% 25%, rgba(37, 99, 235, 0.25), transparent 45%), radial-gradient(circle at 15% 80%, rgba(245, 158, 11, 0.15), transparent 40%)',
      },
      boxShadow: {
        card: '0 10px 30px -10px rgba(14, 27, 56, 0.07), 0 2px 6px -1px rgba(14, 27, 56, 0.04)',
        elevated:
          '0 24px 50px -12px rgba(37, 99, 235, 0.16), 0 8px 20px -6px rgba(14, 27, 56, 0.08)',
        'glow-blue': '0 12px 30px -6px rgba(37, 99, 235, 0.45)',
        'glow-amber': '0 12px 30px -6px rgba(245, 158, 11, 0.4)',
      },
    },
  },
  plugins: [],
};

export default config;
