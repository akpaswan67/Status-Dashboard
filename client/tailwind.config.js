/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#4f46e5', // indigo-600
        'primary-dark': '#4338ca', // indigo-700
        accent: '#6366f1', // indigo-500
        text: '#374151', // gray-700
        'light-text': '#ffffff', // white
        background: '#f9fafb', // gray-50
        card: '#ffffff', // white
        border: '#e5e7eb', // gray-200
      },
    },
  },
  plugins: [],
};
