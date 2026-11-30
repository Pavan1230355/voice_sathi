/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: '#102A43',
        teal: '#0D9488',
        cyan: '#22D3EE',
        success: '#16A34A',
        emergency: '#DC2626',
        bglight: '#F5F9FC',
      }
    },
  },
  plugins: [],
}
