/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#090d16',
        surface: '#111827',
        'surface-hover': '#1f2937',
        border: 'rgba(255, 255, 255, 0.12)',
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        cyan: {
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
        },
        accent: '#8b5cf6',
        theme: {
          navy: '#090d16',
          navyDark: '#090d16',
          navyPanel: '#111827',
          sand: '#3b82f6',
          sandDark: '#2563eb',
          sandText: '#ffffff',
          accent: '#06b6d4'
        },
        brand: {
          bg: '#090d16',
          panel: 'rgba(17, 24, 39, 0.75)',
          border: 'rgba(255, 255, 255, 0.12)',
          accent: '#3b82f6',
          cyan: '#06b6d4',
          crimson: '#f43f5e',
          purple: '#8b5cf6'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        heading: ['Plus Jakarta Sans', 'sans-serif'],
        syne: ['Plus Jakarta Sans', 'sans-serif'],
        grotesk: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        tech: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 20px rgba(59, 130, 246, 0.35)',
        'glow-cyan': '0 0 20px rgba(6, 182, 212, 0.35)',
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      backgroundImage: {
        'cyber-gradient': 'linear-gradient(135deg, #090d16 0%, #111827 50%, #0f172a 100%)',
        'card-gradient': 'linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.7) 100%)',
        'blue-cyan-gradient': 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0.0, 0.6, 1) infinite',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glowPulse: {
          '0%': { boxShadow: '0 0 15px rgba(6, 182, 212, 0.2)' },
          '100%': { boxShadow: '0 0 35px rgba(6, 182, 212, 0.6)' },
        }
      }
    },
  },
  plugins: [],
}
