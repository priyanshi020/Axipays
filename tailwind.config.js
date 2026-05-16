/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
        display: ['Syne', 'sans-serif'],
      },
      colors: {
        bg: '#080b12',
        surface: {
          DEFAULT: '#0f1218',
          2: '#161b26',
          3: '#1d2335',
        },
        accent: {
          DEFAULT: '#4f8ef7',
          2: '#7c5cfc',
        },
        success: '#22d98f',
        danger: '#f7556b',
        warning: '#f7c355',
      },
      animation: {
        'spin-slow': 'spin 0.7s linear infinite',
        'fade-up': 'fadeUp 0.4s ease forwards',
        'pulse-dot': 'pulseDot 0.8s infinite',
        'shimmer': 'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        pulseDot: {
          '0%, 80%, 100%': { transform: 'scale(0.6)', opacity: '0.4' },
          '40%': { transform: 'scale(1)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
