/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Base backgrounds
        bg: {
          base:    '#0A0A0F',
          surface: '#111118',
          elevated:'#1A1A24',
          overlay: '#22223A',
        },
        // Borders
        border: {
          subtle:  '#1E1E2E',
          default: '#2A2A3A',
          strong:  '#3A3A4A',
        },
        // Primary — Indigo
        primary: {
          DEFAULT: '#6366F1',
          hover:   '#4F46E5',
          muted:   '#6366F120',
          glow:    '#6366F140',
        },
        // Text
        text: {
          primary:   '#F1F5F9',
          secondary: '#94A3B8',
          muted:     '#475569',
          inverse:   '#0A0A0F',
        },
        // Status colors
        status: {
          todo:        '#475569',
          'todo-bg':   '#47556920',
          progress:    '#6366F1',
          'progress-bg':'#6366F120',
          done:        '#10B981',
          'done-bg':   '#10B98120',
        },
        // Priority colors
        priority: {
          low:        '#10B981',
          'low-bg':   '#10B98115',
          medium:     '#F59E0B',
          'medium-bg':'#F59E0B15',
          high:       '#EF4444',
          'high-bg':  '#EF444415',
        },
        // Semantic
        success: '#10B981',
        warning: '#F59E0B',
        danger:  '#EF4444',
        info:    '#3B82F6',
      },

      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },

      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
      },

      borderRadius: {
        'xl':  '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },

      boxShadow: {
        'glow-sm':  '0 0 10px rgba(99, 102, 241, 0.15)',
        'glow':     '0 0 20px rgba(99, 102, 241, 0.25)',
        'glow-lg':  '0 0 40px rgba(99, 102, 241, 0.35)',
        'card':     '0 4px 24px rgba(0, 0, 0, 0.4)',
        'card-hover':'0 8px 32px rgba(0, 0, 0, 0.6)',
        'modal':    '0 25px 60px rgba(0, 0, 0, 0.8)',
        'inner-glow':'inset 0 1px 0 rgba(255,255,255,0.05)',
      },

      backdropBlur: {
        xs: '2px',
      },

      animation: {
        'fade-in':     'fadeIn 0.2s ease-out',
        'slide-up':    'slideUp 0.3s ease-out',
        'slide-down':  'slideDown 0.2s ease-out',
        'scale-in':    'scaleIn 0.2s ease-out',
        'shimmer':     'shimmer 1.5s infinite',
        'pulse-glow':  'pulseGlow 2s infinite',
        'spin-slow':   'spin 3s linear infinite',
      },

      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%':   { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%':   { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 10px rgba(99,102,241,0.2)' },
          '50%':      { boxShadow: '0 0 25px rgba(99,102,241,0.5)' },
        },
      },

      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      },
    },
  },
  plugins: [],
}