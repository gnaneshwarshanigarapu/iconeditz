/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand': '#7547F8',
        'brand-hover': '#A879FF',
        'brand-dark': '#5B32D6',
        'primary': '#7547F8',
        'primary-light': '#A879FF',
        'primary-hover': '#C4ADFF',

        'background': '#09090D',
        'background-secondary': '#101015',

        'surface': '#15141B',
        'surface-2': '#201D29',
        'surface-3': '#201D29',
        'surface-dark': '#09090D',
        'surface-hover': '#201D29',
        'surface-elevated': '#201D29',

        'border-dark': '#292630',
        'border-hover': '#3D3849',
        'border': '#292630',

        'text': '#FFFFFF',
        'text-primary': '#FFFFFF',
        'text-secondary': '#AAA6B5',
        'text-muted': '#7C7888',
        'text-disabled': '#555260',

        'success': '#22C55E',
        'warning': '#F59E0B',
        'danger': '#EF4444',
        'info': '#60A5FA',
      },
      backgroundImage: {
        'gradient-purple': 'linear-gradient(135deg, #7547F8 0%, #A879FF 100%)',
        'gradient-dark': 'linear-gradient(135deg, #09090D 0%, #15141B 100%)',
        'active-nav-gradient': 'linear-gradient(135deg, #201D29 0%, #15141B 100%)',
      },
      boxShadow: {
        'glow-purple': '0 0 22px rgba(117, 71, 248, 0.16)',
        'glow-purple-lg': '0 0 32px rgba(117, 71, 248, 0.22)',
        'glow-purple-xl': '0 0 42px rgba(117, 71, 248, 0.26)',
        'navbar-shadow': '0 12px 32px rgba(0, 0, 0, 0.75)',
        'hire-me-glow': '0 0 22px rgba(117, 71, 248, 0.16)',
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
          '0%, 100%': { boxShadow: '0 0 10px rgba(117, 71, 248, 0.14)' },
          '50%': { boxShadow: '0 0 20px rgba(117, 71, 248, 0.24)' },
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
