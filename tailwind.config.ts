import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#0F1118',
        sidebar: '#161A23',
        panel: '#1E2430',
        primary: '#4F39F6',
        textPrimary: '#E5E7EB',
        textSecondary: '#9CA3AF',
      },
      boxShadow: {
        glow: '0 0 42px rgba(79, 57, 246, 0.26)',
      },
    },
  },
  plugins: [],
};

export default config;
