/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Three-color Samatva Yoga palette: white, maroon, and restrained warm gold (rules/details only)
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
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
