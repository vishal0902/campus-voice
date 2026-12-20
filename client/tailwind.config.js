/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#d9e4ee',
          200: '#b3c9dd',
          600: '#1e4d7b',
          700: '#163a5f',
          800: '#0f2942',
          900: '#0a1c2e',
        },
      },
    },
  },
  plugins: [],
};
