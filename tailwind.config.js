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
          void: '#080808',
          base: '#101116',
          surface: '#18191F',
          panel: '#1A1C23',
          elevated: '#20222B',
          cyan: '#D6AE63',
          ice: '#F0D9A0',
          gold: '#D6AE63',
          champagne: '#F0D9A0',
          text: '#F2F1ED',
          muted: '#9898A2',
          subtle: '#5E5E66',
        },
        lux: {
          void: '#080808',
          obsidian: '#101116',
          graphite: '#18191F',
          panel: '#1A1C23',
          elevated: '#20222B',
          gold: '#D6AE63',
          goldChampagne: '#F0D9A0',
          goldAntique: '#92703B',
          goldDeep: '#B8934A',
          text: '#F2F1ED',
          textMuted: '#9898A2',
          textSubtle: '#5E5E66',
          line: 'rgba(214, 174, 99, 0.18)',
          lineStrong: 'rgba(214, 174, 99, 0.42)',
          glow: 'rgba(214, 174, 99, 0.35)',
          glowSoft: 'rgba(214, 174, 99, 0.12)',
        },
        gold: {
          50: '#fdf3c7',
          100: '#fdedb5',
          400: '#F0D9A0',
          500: '#D6AE63',
          600: '#B8934A',
          900: '#7a5c00',
        },
        stone: {
          900: '#080808',
          800: '#101116',
          700: '#1A1C23',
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
