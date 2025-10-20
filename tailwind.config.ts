import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        ember: {
          50: '#F0E7D2',
          500: '#E65221'
        },
        midnight: '#0A0A0A'
      },
      fontFamily: {
        sans: ['Inter', 'var(--font-sans)'],
        display: ['Cinzel', 'serif']
      },
      backgroundImage: {
        emberGlow: 'radial-gradient(circle at center, rgba(230,82,33,0.18), rgba(10,10,10,0.92))'
      },
      boxShadow: {
        ember: '0 0 60px rgba(230, 82, 33, 0.25)'
      }
    }
  },
  plugins: [require('tailwindcss-animate')]
};

export default config;
