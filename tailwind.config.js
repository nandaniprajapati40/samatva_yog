/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Light-theme Samatva Yoga tokens harmonized with public/logo.jpeg
        samatva: {
          bg: 'var(--samatva-bg)',
          surface: 'var(--samatva-surface)',
          cream: 'var(--samatva-cream)',
          linen: 'var(--samatva-linen)',
          ink: 'var(--samatva-ink)',
          muted: 'var(--samatva-muted)',
          burgundy: 'var(--samatva-burgundy)',
          'burgundy-deep': 'var(--samatva-burgundy-deep)',
          gold: 'var(--samatva-gold)',
          'gold-soft': 'var(--samatva-gold-soft)',
          'gold-ink': 'var(--samatva-gold-ink)',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Noto Serif"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        devanagari: ['"Noto Serif Devanagari"', '"Cormorant Garamond"', 'serif'],
      },
      boxShadow: {
        soft: '0 18px 50px -22px rgba(58, 22, 24, 0.14)',
        medallion: '0 10px 28px -12px rgba(58, 12, 16, 0.28)',
      },
    },
  },
  plugins: [],
};
