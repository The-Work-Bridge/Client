/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        manrope: ['Manrope', 'sans-serif'],
      },
      colors: {
        brand: {
          orange: '#FF9B6A',
          pink: '#FF6B9E',
          dark: '#1E1E1E',
          gray: '#8C8C8C',
          light: '#F8F9FA'
        },
        social: {
          facebook: '#4267B2',
          apple: '#000000',
        }
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(to right, #FF9B6A, #FF6B9E)',
        'hero-gradient': 'linear-gradient(to bottom right, #FF9B6A, #FF6B9E)',
      }
    },
  },
  plugins: [],
}