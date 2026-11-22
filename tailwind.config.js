import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      /*
       * M.F.B colour system — change values here, not in components.
       * Dark tiers: ink (heroes, footer) › charcoal (content sections) › slate (raised cards on dark).
       * Light tiers: white › mist (soft sections) › smoke (stronger sections, card wells).
       * Accent: a muted brass used sparingly for rules, icons and key highlights.
       */
      colors: {
        ink: '#0A0A0A',
        charcoal: '#171717',
        slate: '#232323',
        graphite: '#333333',
        steel: '#666666', // secondary text — passes WCAG AA on white, mist and smoke
        mist: '#F3F3F3',
        smoke: '#E7E7E5',
        accent: {
          DEFAULT: '#B08D57', // rules, icons, borders (non-text)
          light: '#D8C29C', // text & icons on dark backgrounds
          dark: '#7A5F33', // small text on light backgrounds
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(10,10,10,0.04), 0 8px 24px -16px rgba(10,10,10,0.18)',
        lift: '0 2px 4px rgba(10,10,10,0.04), 0 28px 60px -28px rgba(10,10,10,0.42)',
        deep: '0 40px 90px -40px rgba(0,0,0,0.65)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      maxWidth: { site: '1240px' },
      letterSpacing: { eyebrow: '0.18em' },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(14px)' }, '100%': { opacity: '1', transform: 'none' } },
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'slide-in': { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'none' } },
      },
      animation: {
        'fade-up': 'fade-up .7s cubic-bezier(.2,.7,.2,1) both',
        'fade-in': 'fade-in .4s ease both',
        'slide-in': 'slide-in .3s cubic-bezier(.2,.7,.2,1) both',
      },
    },
  },
  plugins: [typography],
};
