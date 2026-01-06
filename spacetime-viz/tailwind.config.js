/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'spacetime-dark': '#0a0e27',
        'spacetime-blue': '#4a9eff',
        'spacetime-gold': '#ffd700',
        'spacetime-purple': '#9d4edd',
      },
    },
  },
  plugins: [],
}
