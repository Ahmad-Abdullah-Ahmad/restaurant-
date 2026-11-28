/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        ink: { DEFAULT: '#1d1b2e', soft: '#4b4766', mute: '#8b87a6' },
        lav: { 50: '#f6f3ff', 100: '#ece6ff', 200: '#d9ccff', 300: '#bfa8ff', 400: '#a083ff', 500: '#8b5cf6', 600: '#7442e8' },
        mint: { 50: '#effcf6', 100: '#d6f8e8', 200: '#aef0d2', 300: '#7ae2b6', 400: '#3fcf93', 500: '#18b377' },
        peach: { 50: '#fff5f0', 100: '#ffe6da', 200: '#ffcdb5', 300: '#ffab86', 400: '#ff8a5c', 500: '#f86b3a' },
        butter: { 50: '#fffbea', 100: '#fff3c4', 200: '#ffe88a', 300: '#ffd84d', 400: '#fbc520' },
        bubble: { 50: '#fff1f7', 100: '#ffe0ee', 200: '#ffc2dd', 300: '#ff94c2', 400: '#ff5fa2', 500: '#f0388a' },
        sky2: { 50: '#eff8ff', 100: '#dbefff', 200: '#b5ddff', 300: '#7cc4ff', 400: '#3ea5ff' },
      },
      boxShadow: {
        soft: '0 2px 8px -2px rgba(80, 60, 160, 0.08), 0 8px 24px -8px rgba(80, 60, 160, 0.10)',
        pop: '0 4px 0 0 rgba(29, 27, 46, 0.9)',
        glow: '0 0 0 4px rgba(160, 131, 255, 0.25)',
      },
      borderRadius: { '4xl': '2rem' },
      keyframes: {
        wiggle: { '0%,100%': { transform: 'rotate(-3deg)' }, '50%': { transform: 'rotate(3deg)' } },
        pop: { '0%': { transform: 'scale(.9)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        pulsering: { '0%': { boxShadow: '0 0 0 0 rgba(255,95,162,.55)' }, '100%': { boxShadow: '0 0 0 14px rgba(255,95,162,0)' } },
      },
      animation: {
        wiggle: 'wiggle .4s ease-in-out infinite',
        pop: 'pop .25s ease-out',
        floaty: 'floaty 3s ease-in-out infinite',
        pulsering: 'pulsering 1.4s ease-out infinite',
      },
    },
  },
  plugins: [],
};
