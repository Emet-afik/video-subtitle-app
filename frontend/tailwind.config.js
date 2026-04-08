/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg:      '#050508',
          surface: '#0d0d12',
          card:    '#13131a',
          border:  '#1c1c28',
          hover:   '#20202e',
        },
        accent: {
          purple: '#7C3AED',
          pink:   '#EC4899',
          cyan:   '#06B6D4',
        },
        text: {
          primary:   '#F0F0FF',
          secondary: '#8B8BA7',
          muted:     '#4A4A65',
        },
      },
      backgroundImage: {
        'gradient-accent': 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
        'gradient-glow':   'radial-gradient(ellipse at center, rgba(124,58,237,0.15) 0%, transparent 70%)',
        'gradient-card':   'linear-gradient(135deg, rgba(124,58,237,0.08) 0%, rgba(236,72,153,0.04) 100%)',
      },
      animation: {
        'slide-up':    'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in':     'fadeIn 0.3s ease-out',
        'pulse-glow':  'pulseGlow 3s ease-in-out infinite',
        'shimmer':     'shimmer 2s linear infinite',
        'bounce-soft': 'bounceSoft 1s ease-in-out infinite',
        'spin-slow':   'spin 3s linear infinite',
      },
      keyframes: {
        slideUp: {
          '0%':   { transform: 'translateY(24px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(124, 58, 237, 0.2)' },
          '50%':      { boxShadow: '0 0 50px rgba(124, 58, 237, 0.5)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-6px)' },
        },
      },
      fontFamily: {
        sans:    ['var(--font-inter)',        'system-ui', 'sans-serif'],
        display: ['var(--font-space-grotesk)', 'system-ui', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
