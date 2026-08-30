/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        soc: {
          bg: '#040711',
          panel: '#080d1a',
          panelBorder: '#121c33',
          cyan: '#00f0ff',
          neonGreen: '#00ff88',
          purple: '#8b5cf6',
          amber: '#ffaa00',
          red: '#ff0055',
          textMuted: '#5d6e8c',
          textBright: '#e2e8f0',
        }
      },
      fontFamily: {
        mono: ['Fira Code', 'Courier New', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(0, 240, 255, 0.25)',
        'glow-red': '0 0 20px rgba(255, 0, 85, 0.35)',
        'glow-green': '0 0 20px rgba(0, 255, 136, 0.25)',
      }
    },
  },
  plugins: [],
}
