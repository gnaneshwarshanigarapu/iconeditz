/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand': '#C5F542',
        'brand-hover': '#E1FF85',
        'brand-dark': '#A9D92E',
        'primary': '#C5F542',
        'primary-light': '#E1FF85',
        'primary-hover': '#E1FF85',

        'background': '#0A0A0A',
        'background-secondary': '#111111',

        'surface': '#171717',
        'surface-2': '#202020',
        'surface-3': '#202020',
        'surface-dark': '#0A0A0A',
        'surface-hover': '#202020',
        'surface-elevated': '#202020',

        'border-dark': '#303030',
        'border-hover': '#454545',
        'border': '#303030',

        'text': '#FFFFFF',
        'text-primary': '#FFFFFF',
        'text-secondary': '#B9B9B9',
        'text-muted': '#858585',
        'text-disabled': '#555555',

        'light-bg': '#F5F6F0',
        'light-card': '#FFFFFF',
        'light-border': '#E5E7DF',
        'light-text': '#171717',
        'light-muted': '#666B61',

        'success': '#22C55E',
        'warning': '#F59E0B',
        'danger': '#EF4444',
        'info': '#60A5FA',
      },
      backgroundImage: {
        'gradient-purple': 'linear-gradient(135deg, #C5F542 0%, #A9D92E 100%)',
        'gradient-lime': 'linear-gradient(135deg, #C5F542 0%, #A9D92E 100%)',
        'gradient-dark': 'linear-gradient(135deg, #0A0A0A 0%, #171717 100%)',
        'active-nav-gradient': 'linear-gradient(135deg, #C5F542 0%, #A9D92E 100%)',
      },
      boxShadow: {
        'glow-purple': '0 0 20px rgba(197, 245, 66, 0.14)',
        'glow-purple-lg': '0 0 30px rgba(197, 245, 66, 0.18)',
        'glow-purple-xl': '0 0 40px rgba(197, 245, 66, 0.22)',
        'glow-lime': '0 0 20px rgba(197, 245, 66, 0.16)',
        'navbar-shadow': '0 12px 32px rgba(0, 0, 0, 0.75)',
        'hire-me-glow': '0 0 20px rgba(197, 245, 66, 0.16)',
      },
      backdropFilter: {
        'glass': 'blur(12px)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'typing': 'typing 3.5s steps(40, end)',
        'fade-in': 'fadeIn 0.5s ease-in-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(197, 245, 66, 0.14)' },
          '50%': { boxShadow: '0 0 20px rgba(197, 245, 66, 0.24)' },
        },
        typing: {
          '0%': { width: '0' },
          '100%': { width: '100%' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      transitionDuration: {
        '2000': '2000ms',
      },
    },
  },
  plugins: [],
}
