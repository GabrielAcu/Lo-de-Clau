/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#e44d26',
        secondary: '#58c762',
        dark: '#333',
        card: 'rgba(255, 255, 255, 0.95)', // Background for cards
        'card-dark': 'rgba(30, 30, 30, 0.95)',
        'app-bg': '#f5f5f7', // iOS style background
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(0, 0, 0, 0.05)',
        'card': '0 10px 30px rgba(0, 0, 0, 0.1)',
        'up': '0 -4px 20px rgba(0, 0, 0, 0.05)', // Shadow for bottom nav
      },
      screens: {
        'xs': '480px', // Mobile breakout
      }
    },
  },
  plugins: [],
}
