/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f6f8',
          100: '#e8eaef',
          200: '#c9cdd8',
          300: '#a3aabb',
          400: '#727b95',
          500: '#4f5872',
          600: '#3b4258',
          700: '#2c3143',
          800: '#1f2330',
          900: '#14171f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        shimmer: 'shimmer 1.5s infinite',
      },
    },
  },
  plugins: [],
};
