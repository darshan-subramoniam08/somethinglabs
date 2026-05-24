import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Surface hierarchy — dark scientific aesthetic
        surface: {
          0: '#080b12',   // deepest background
          1: '#0d1117',   // primary background
          2: '#141b24',   // elevated surface (panels) — slightly cooler
          3: '#1e2d3d',   // raised surface (cards, hover) — more distinct
          4: '#30363d',   // border / divider
          5: '#4a5872',   // active / focus border
        },
        accent: {
          cyan:   '#22d3ee',
          blue:   '#3b82f6',
          violet: '#8b5cf6',
          green:  '#10b981',
          amber:  '#f59e0b',
          red:    '#ef4444',
        },
        // Physics quantity colors — consistent across UI + graphs
        physics: {
          torque:     '#f59e0b',
          angularVel: '#22d3ee',
          angularAcc: '#ef4444',
          energy:     '#10b981',
          momentum:   '#8b5cf6',
          force:      '#3b82f6',
        },
        text: {
          primary:   '#f0f6fc',   // was #e6edf3 — significantly brighter
          secondary: '#adbac7',   // was #8b949e — much more readable
          muted:     '#636e7b',   // was #484f58 — now actually visible
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        xl:   '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        // Panel elevation system
        'panel':    '0 4px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)',
        'panel-lg': '0 8px 48px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.06)',
        // Physics color glows
        'cyan-glow':  '0 0 20px rgba(34, 211, 238, 0.35)',
        'green-glow': '0 0 20px rgba(16, 185, 129, 0.35)',
        'amber-glow': '0 0 20px rgba(245, 158, 11, 0.35)',
      },
      animation: {
        'fade-in':   'fadeIn 0.18s ease-out',
        'slide-up':  'slideUp 0.22s ease-out',
        'pulse-slow': 'pulse 2.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
