/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        ninja: ['Shojumaru', 'cursive', 'sans-serif'],
        brush: ['"Permanent Marker"', 'cursive', 'sans-serif'],
        kanji: ['"Yuji Boku"', 'serif'],
        pacifico: ['Pacifico', 'cursive'],
      },
    },
  },
  plugins: [],
};
