/** @type {import('tailwindcss').Config} */
export default {
  // This line tells Tailwind to enable dark mode based on the `dark` class.
  // The dark class is added to the <html> tag by your App.jsx component.
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
