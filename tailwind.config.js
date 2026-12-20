/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Cairo"', '"Tajawal"', '"Montserrat"', 'sans-serif'],
        arabic: ['"Cairo"', '"Tajawal"', 'sans-serif'],
        heading: ['"Cairo"', '"Montserrat"', 'sans-serif'],
        display: ['"Amiri"', '"Cairo"', '"Montserrat"', 'serif'],
      },
      colors: {
        arctic: {
          void: '#05080F',
          base: '#080E18',
          surface: '#0D1626',
          panel: '#111C30',
          elevated: '#17253D',
          cyan: '#55C8D9',
          ice: '#9AE6F2',
          gold: '#D6AE63',
          champagne: '#EED9A3',
          text: '#F2F6FB',
          muted: '#93A5BD',
          subtle: '#5D718C',
        },
        gold: {
          50: '#fdf3c7',
          100: '#fdedb5',
          400: '#EED9A3',
          500: '#D6AE63',
          600: '#B8934A',
          900: '#7a5c00',
        },
        stone: {
          900: '#05080F',
          800: '#0A111D',
          700: '#111C30',
        },
      },
      boxShadow: {
        'arctic-panel': '0 18px 42px -24px rgba(2, 6, 16, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
        'arctic-gold': '0 20px 44px -22px rgba(214, 174, 99, 0.35), inset 0 1px 0 rgba(238, 217, 163, 0.2)',
        'arctic-cyan': '0 20px 44px -22px rgba(85, 200, 217, 0.32), inset 0 1px 0 rgba(154, 230, 242, 0.16)',
      },
      animation: {
        'float-slow': 'float-alt 8s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 10s ease-in-out infinite',
      },
      keyframes: {
        'float-alt': {
          '0%, 100%': { transform: 'translateY(0) rotate(0)' },
          '50%': { transform: 'translateY(-15px) rotate(-3deg)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.4', filter: 'blur(40px)' },
          '50%': { opacity: '0.7', filter: 'blur(60px)' },
        },
      },
    },
  },
  plugins: [],
}
