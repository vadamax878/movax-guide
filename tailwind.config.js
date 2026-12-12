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
        arabic: ['"Tajawal"', '"Montserrat"', 'sans-serif'],
        heading: ['"Amiri"', '"Montserrat"', 'serif'],
      },
      colors: {
        gold: {
          50: '#fdf3c7',
          100: '#fdedb5',
          500: '#d4af37',
          600: '#b8860b',
          900: '#7a5c00',
        },
        stone: {
          900: '#050505',
          800: '#0a0a0f',
          700: '#121217',
        },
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
