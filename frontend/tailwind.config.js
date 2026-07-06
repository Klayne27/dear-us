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
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"Quicksand"', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(150, 100, 130, 0.12)',
        glow: '0 0 40px rgba(244, 168, 193, 0.35)',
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
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        twinkle: 'twinkle 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
