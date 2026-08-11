/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        coral: { DEFAULT: '#FF5470', dark: '#E63950' },
        violet: { DEFAULT: '#7C5CFC', dark: '#5F3DE0' },
        yellow: { DEFAULT: '#FFC93C' },
        ink: '#1E1B3A',
        paper: '#FAF8FF',
      },
      fontFamily: {
        display: ['Fredoka', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
