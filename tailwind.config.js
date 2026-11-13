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
          dark: '#0B0716',
          midnight: '#12092B',
          surface: '#1A1038',
          card: 'rgba(26, 16, 56, 0.75)',
          border: 'rgba(255, 255, 255, 0.12)',
          purple: '#9333ea',
          violet: '#7c3aed',
          neonBlue: '#06b6d4',
          holoCyan: '#00f5d4',
          neonPink: '#ff007f',
          hotPink: '#ec4899',
          neonGreen: '#10b981',
          neonYellow: '#fbbf24',
          electric: '#3b82f6',
        }
      },
      boxShadow: {
        'glow-purple': '0 0 25px -5px rgba(147, 51, 234, 0.5)',
        'glow-cyan': '0 0 25px -5px rgba(0, 245, 212, 0.55)',
        'glow-pink': '0 0 25px -5px rgba(255, 0, 127, 0.55)',
        'glow-neon': '0 0 35px -5px rgba(0, 245, 212, 0.4), 0 0 20px rgba(255, 0, 127, 0.4)',
        'glow-hologram': '0 0 40px rgba(0, 245, 212, 0.35), 0 0 20px rgba(147, 51, 234, 0.3)',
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
