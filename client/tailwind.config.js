/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Jost = exact Futura geometric sans (single-storey 'a', circular 'o'/'c') matching the YDC printed menu
        sans: ['"Jost"', '"Futura"', '"Century Gothic"', 'system-ui', 'sans-serif'],
        // Antonio = tall slim condensed uppercase display font matching "| CLASSICS" & "| YDC SIGNATURES"
        display: ['"Antonio"', '"Jost"', 'sans-serif'],
      },
      colors: {
        // Pixel-sampled from YDC official menu (#374A84 cobalt, #F3EEE9 cream, #C84B31 COFFEE red)
        ink: { DEFAULT: '#28396b', soft: '#374a84', mute: '#7382ad' },
        lav: { 50: '#f5f7fc', 100: '#eaeff9', 200: '#ced8ee', 300: '#9ab0dc', 400: '#5d78b8', 500: '#374a84', 600: '#28396b' },
        mint: { 50: '#f2f9f4', 100: '#dfefe4', 200: '#bfe0ca', 300: '#8bc7a1', 400: '#4fa872', 500: '#2f8a54' },
        peach: { 50: '#fbf7f2', 100: '#f3eee9', 200: '#e6ddd2', 300: '#d4c5b4', 400: '#b89e82', 500: '#96795b' },
        butter: { 50: '#fbf9f5', 100: '#f3eee9', 200: '#e5dccf', 300: '#d2c2ad', 400: '#b89f80' },
        bubble: { 50: '#fdf4f2', 100: '#fae4df', 200: '#f4c4ba', 300: '#e79584', 400: '#d76650', 500: '#c84b31' },
        sky2: { 50: '#f3f6fc', 100: '#e3eaf8', 200: '#c4d3ef', 300: '#8ea8db', 400: '#4e6fb5' },
      },
      boxShadow: {
        soft: '0 2px 10px -2px rgba(40, 57, 107, 0.06), 0 8px 22px -10px rgba(55, 74, 132, 0.09)',
        pop: '0 3px 0 0 #28396b',
        glow: '0 0 0 4px rgba(55, 74, 132, 0.18)',
      },
      borderRadius: { '4xl': '1.75rem' },
      keyframes: {
        wiggle: { '0%,100%': { transform: 'rotate(-3deg)' }, '50%': { transform: 'rotate(3deg)' } },
        pop: { '0%': { transform: 'scale(.95)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        pulsering: { '0%': { boxShadow: '0 0 0 0 rgba(200,75,49,.45)' }, '100%': { boxShadow: '0 0 0 14px rgba(200,75,49,0)' } },
      },
      animation: {
        wiggle: 'wiggle .4s ease-in-out infinite',
        pop: 'pop .22s ease-out',
        floaty: 'floaty 3s ease-in-out infinite',
        pulsering: 'pulsering 1.4s ease-out infinite',
      },
    },
  },
  plugins: [],
};
