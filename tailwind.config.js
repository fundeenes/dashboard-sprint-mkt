/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        fundeen: {
          purple: '#4A1B5E',
          mauve: '#66334E',
          orange: '#F06E32',
        },
      },
    },
  },
  plugins: [],
}
