import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Design system: dark scientific aesthetic
        surface: {
          0: '#080b12',   // deepest background
          1: '#0d1117',   // primary background
          2: '#161b22',   // elevated surface (panels)
          3: '#21262d',   // raised surface (cards)
          4: '#30363d',   // border / divider
        },
        accent: {
          cyan:    '#22d3ee',
          blue:    '#3b82f6',
          violet:  '#8b5cf6',
          green:   '#10b981',
          amber:   '#f59e0b',
          red:     '#ef4444',
        },
        // Physics quantity colors (consistent across UI + graphs)
        physics: {
          torque:        '#f59e0b',
          angularVel:    '#22d3ee',
          angularAcc:    '#ef4444',
          energy:        '#10b981',
          momentum:      '#8b5cf6',
          force:         '#3b82f6',
        },
        text: {
          primary:   '#e6edf3',
          secondary: '#8b949e',
          muted:     '#484f58',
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
        xl: '0.75rem',
        '2xl': '1rem',
      },
      boxShadow: {
        glow: '0 0 20px -5px',
        panel: '0 4px 24px rgba(0,0,0,0.4)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
