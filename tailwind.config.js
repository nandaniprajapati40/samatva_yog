/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'indigo-deep': '#303653',
        ivory: '#F5F0E7',
        terracotta: '#C4775B',
        'sage-soft': '#A9B4A0',
        ink: '#23273D',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        devanagari: ['"Noto Serif Devanagari"', 'serif'],
      },
      boxShadow: {
        soft: '0 18px 50px -18px rgba(48, 54, 83, 0.16)',
        glow: '0 22px 60px -20px rgba(196, 119, 91, 0.35)',
      },
    },
  },
  plugins: [],
};
