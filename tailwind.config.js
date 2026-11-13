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
          dark: '#070913',
          navy: '#0d1124',
          surface: '#131937',
          card: 'rgba(19, 25, 55, 0.75)',
          border: 'rgba(255, 255, 255, 0.12)',
          purple: '#a855f7',
          neonBlue: '#06b6d4',
          neonPink: '#ec4899',
          neonGreen: '#10b981',
          neonYellow: '#f59e0b',
          electric: '#3b82f6',
        }
      },
      boxShadow: {
        'glow-purple': '0 0 25px -5px rgba(168, 85, 247, 0.5)',
        'glow-blue': '0 0 25px -5px rgba(6, 182, 212, 0.5)',
        'glow-pink': '0 0 25px -5px rgba(236, 72, 153, 0.5)',
        'glow-neon': '0 0 35px -5px rgba(168, 85, 247, 0.6), 0 0 15px rgba(6, 182, 212, 0.4)',
      },
      animation: {
        'pulse-glow': 'pulseGlow 2.5s infinite ease-in-out',
        'float': 'float 4s ease-in-out infinite',
        'spin-slow': 'spin 12s linear infinite',
        'radar': 'radar 2s linear infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.8', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.02)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      }
    },
  },
  plugins: [],
}
