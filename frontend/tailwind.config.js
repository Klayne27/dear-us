/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'pastel-pink': '#f4c9d8',
        'pastel-pink-dark': '#e8a1bd',
        'pastel-blue': '#c9e0f4',
        'pastel-blue-dark': '#a1c2e8',
        cream: '#fdf6ec',
        'warm-white': '#fffaf3',
        lavender: '#e3d9f0',
        'lavender-dark': '#c9b6e4',
        ink: '#3a2e39',
        // Semantic tokens backed by CSS variables (see styles/index.css)
        surface: {
          DEFAULT: 'rgb(var(--surface) / <alpha-value>)',
          2: 'rgb(var(--surface-2) / <alpha-value>)',
        },
        content: {
          DEFAULT: 'rgb(var(--content) / <alpha-value>)',
          muted: 'rgb(var(--content) / 0.6)',
          faint: 'rgb(var(--content) / 0.4)',
        },
        line: 'rgb(var(--line) / <alpha-value>)',
        accent: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          2: 'rgb(var(--accent-2) / <alpha-value>)',
        },
        star: 'rgb(var(--star) / <alpha-value>)',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"Quicksand"', 'sans-serif'],
        hand: ['"Caveat"', 'cursive'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(150, 100, 130, 0.12)',
        glow: '0 0 40px rgba(244, 168, 193, 0.35)',
        'glow-accent': '0 0 24px rgb(var(--accent) / 0.45)',
      },
      borderRadius: {
        xl2: '1.75rem',
      },
      backgroundImage: {
        'gradient-dreamy': 'linear-gradient(135deg, #f4c9d8 0%, #e3d9f0 50%, #c9e0f4 100%)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        twinkle: {
          '0%, 100%': { opacity: 0.2 },
          '50%': { opacity: 1 },
        },
        drift: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(40px, -30px) scale(1.08)' },
          '66%': { transform: 'translate(-30px, 25px) scale(0.95)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        twinkle: 'twinkle 3s ease-in-out infinite',
        drift: 'drift 24s ease-in-out infinite',
        shake: 'shake 0.4s ease-in-out',
      },
    },
  },
  plugins: [],
};
