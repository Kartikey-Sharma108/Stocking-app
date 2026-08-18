/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        board: {
          bg: '#12181F',
          panel: '#1B2430',
          'panel-hover': '#212C3A',
          hairline: '#2C3746',
          amber: '#F2A93B',
          'amber-dim': 'rgba(242, 169, 59, 0.15)',
          'amber-glow': 'rgba(242, 169, 59, 0.4)',
          ink: '#ECE7DD',
          'ink-muted': '#8E9BAE',
          add: '#4F9D69',
          'add-hover': '#5CB77B',
          'add-bg': 'rgba(79, 157, 105, 0.15)',
          remove: '#C1443B',
          'remove-hover': '#D65349',
          'remove-bg': 'rgba(193, 68, 59, 0.15)',
        }
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'amber-glow': '0 0 15px rgba(242, 169, 59, 0.35)',
        'panel': '0 4px 20px rgba(0, 0, 0, 0.35)',
        'flap': 'inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 2px 4px rgba(0, 0, 0, 0.4)',
      },
      keyframes: {
        pulseAmber: {
          '0%, 100%': { borderColor: '#F2A93B', boxShadow: '0 0 16px rgba(242, 169, 59, 0.5)' },
          '50%': { borderColor: '#2C3746', boxShadow: 'none' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-4px)' },
          '40%, 80%': { transform: 'translateX(4px)' },
        },
        flipTop: {
          '0%': { transform: 'rotateX(0deg)' },
          '100%': { transform: 'rotateX(-90deg)' },
        },
        flipBottom: {
          '0%': { transform: 'rotateX(90deg)' },
          '100%': { transform: 'rotateX(0deg)' },
        }
      },
      animation: {
        'pulse-amber': 'pulseAmber 1.2s ease-in-out 2',
        'shake': 'shake 0.3s ease-in-out',
        'flip-top': 'flipTop 0.11s ease-in forwards',
        'flip-bottom': 'flipBottom 0.11s ease-out 0.11s forwards',
      }
    },
  },
  plugins: [],
}
