/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        morandi: {
          bg: '#F5F3EF',
          card: '#E8E4DC',
          text: '#5C5552',
          textLight: '#8A827E',
          accent: '#B8A89A',
          accentDark: '#9A8B7D',
          art: '#C4A77D',
          ai: '#A7B8C4',
          investment: '#B8A7C4',
          literature: '#C4B8A7',
          science: '#A7C4B8',
          history: '#B8C4A7',
        }
      }
    },
  },
  plugins: [],
}
