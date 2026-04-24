import tailwindcssAnimate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'netflix-red': '#00FF41',
        'netflix-black': '#051605',
        'netflix-dark': '#020802',
        'glass-bg': 'rgba(5, 22, 5, 0.75)',
        'glass-border': 'rgba(0, 255, 65, 0.1)',
        'text-muted': '#88aa88',
      },
      fontFamily: {
        sans: ['"Geist Variable"', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        heading: ['"Geist Variable"', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(circle at top center, #0a2a0a 0%, #051605 100%)',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
