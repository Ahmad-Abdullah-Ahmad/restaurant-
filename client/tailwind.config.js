/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Official Tribal Cafe typography: Raleway body sans + Loubag & Fraunces editorial display serifs
        sans: ['"Raleway"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Loubag"', '"Fraunces"', 'Georgia', 'serif'],
        serif: ['"Fraunces"', '"Loubag"', 'Georgia', 'serif'],
      },
      colors: {
        // Exact Tribal Cafe Elementor & Blocksy tokens (#002909 forest, #EDE6D3 parchment, #572907 espresso, #995912 / #C47B4A roasted amber, #514D33 olive text)
        ink: { DEFAULT: '#002909', soft: '#514D33', mute: '#7A7358' },
        lav: { 50: '#F7F3EA', 100: '#EDE6D3', 200: '#DDD2B8', 300: '#C47B4A', 400: '#995912', 500: '#002909', 600: '#002909' },
        mint: { 50: '#F1F7F2', 100: '#DCECE0', 200: '#B8D9C1', 300: '#7FB990', 400: '#3D8C56', 500: '#1D6B37' },
        peach: { 50: '#FDF8F3', 100: '#F6E8DA', 200: '#EBD0B7', 300: '#E8A97E', 400: '#C47B4A', 500: '#995912' },
        butter: { 50: '#FBF8F1', 100: '#EDE6D3', 200: '#DFD4B9', 300: '#C9BA96', 400: '#A68A56' },
        bubble: { 50: '#FAF2EE', 100: '#F2DFD5', 200: '#E4BFA9', 300: '#C98A68', 400: '#995912', 500: '#572907' },
        sky2: { 50: '#F3F6F4', 100: '#E2ECE6', 200: '#C4D7CC', 300: '#8FB29E', 400: '#4D7A62' },
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(0, 41, 9, 0.06), 0 10px 24px -10px rgba(87, 41, 7, 0.08)',
        pop: '0 3px 0 0 #001604',
        glow: '0 0 0 4px rgba(196, 123, 74, 0.22)',
      },
      borderRadius: { '4xl': '1.75rem' },
      keyframes: {
        wiggle: { '0%,100%': { transform: 'rotate(-3deg)' }, '50%': { transform: 'rotate(3deg)' } },
        pop: { '0%': { transform: 'scale(.96)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        pulsering: { '0%': { boxShadow: '0 0 0 0 rgba(196,123,74,.45)' }, '100%': { boxShadow: '0 0 0 14px rgba(196,123,74,0)' } },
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
