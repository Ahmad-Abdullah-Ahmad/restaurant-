/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Clean geometric storefront typography matching Three Coffee Roasters on Foodpanda
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        serif: ['"Plus Jakarta Sans"', '"Inter"', 'sans-serif'],
      },
      colors: {
        // Exact Three Coffee Roasters Foodpanda Storefront Palette (#202125 charcoal, #D70F64 magenta-rose, #5C1D78 pro plum, #6E747C muted grey)
        ink: { DEFAULT: '#202125', soft: '#4B5158', mute: '#6E747C' },
        lav: { 50: '#FDF2F7', 100: '#FCE7F1', 200: '#F8C6DD', 300: '#EE8AB9', 400: '#E21B70', 500: '#D70F64', 600: '#B80C55' },
        mint: { 50: '#F1FAF5', 100: '#DCF3E6', 200: '#B6E4CB', 300: '#78CA9E', 400: '#35A56B', 500: '#1D834E' },
        peach: { 50: '#FFF7F2', 100: '#FEECE0', 200: '#FDD4BA', 300: '#F9B084', 400: '#F27D42', 500: '#D95D1E' },
        butter: { 50: '#FFFAEB', 100: '#FEF3C7', 200: '#FDE68A', 300: '#FCD34D', 400: '#F59E0B' },
        bubble: { 50: '#FDF2F7', 100: '#FCE7F1', 200: '#F8C6DD', 300: '#EE8AB9', 400: '#E21B70', 500: '#D70F64' },
        sky2: { 50: '#F5F3FA', 100: '#EBE5F5', 200: '#D5C8EB', 300: '#B29AD9', 400: '#5C1D78' },
      },
      boxShadow: {
        soft: '0 1px 4px rgba(32, 33, 37, 0.05), 0 6px 18px -8px rgba(32, 33, 37, 0.08)',
        pop: '0 3px 0 0 #9E0A48',
        glow: '0 0 0 4px rgba(215, 15, 100, 0.16)',
      },
      borderRadius: { '4xl': '1.75rem' },
      keyframes: {
        wiggle: { '0%,100%': { transform: 'rotate(-3deg)' }, '50%': { transform: 'rotate(3deg)' } },
        pop: { '0%': { transform: 'scale(.96)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        pulsering: { '0%': { boxShadow: '0 0 0 0 rgba(215,15,100,.42)' }, '100%': { boxShadow: '0 0 0 14px rgba(215,15,100,0)' } },
      },
      animation: {
        wiggle: 'wiggle .4s ease-in-out infinite',
        pop: 'pop .2s ease-out',
        floaty: 'floaty 3s ease-in-out infinite',
        pulsering: 'pulsering 1.4s ease-out infinite',
      },
    },
  },
  plugins: [],
};
