import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          base: '#0b0d12',
          panel: '#12151c',
          card: '#181c25',
          line: '#262b36',
        },
        accent: {
          DEFAULT: '#7c8cff',
          soft: '#5d6dd6',
          glow: '#a5b1ff',
        },
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
