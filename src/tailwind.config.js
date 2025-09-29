/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      animation: {
        'spin-slow': 'spin 3s linear infinite',
        'pulse-fast': 'pulse 0.5s ease-in-out infinite',
        'bounce-slow': 'bounce 2s infinite',
        'rainbow': 'rainbow 2s linear infinite',
      },
      colors: {
        'neon-pink': '#ff0080',
        'neon-cyan': '#00ffff',
        'neon-green': '#39ff14',
        'neon-yellow': '#ffff00',
      },
      boxShadow: {
        'neon': '0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor',
        'neon-strong': '0 0 15px currentColor, 0 0 30px currentColor, 0 0 45px currentColor',
      }
    },
  },
  plugins: [],
}