/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: 'rgb(var(--cyber-bg-rgb) / <alpha-value>)',
          surface: 'rgb(var(--cyber-surface-rgb) / <alpha-value>)',
          cyan: 'rgb(var(--cyber-cyan-rgb) / <alpha-value>)',
          magenta: 'rgb(var(--cyber-magenta-rgb) / <alpha-value>)',
          yellow: 'rgb(var(--cyber-yellow-rgb) / <alpha-value>)',
          green: 'rgb(var(--cyber-green-rgb) / <alpha-value>)',
          text: '#e2f5ff'
        }
      }
    },
  },
  plugins: [],
}
