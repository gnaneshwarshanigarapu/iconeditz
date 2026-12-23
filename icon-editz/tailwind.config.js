/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand': '#8B45F7',
        'brand-hover': '#C4A5FF',
        'brand-dark': '#6E2EE0',
        'primary': '#8B45F7',
        'primary-light': '#A879FF',
        'primary-hover': '#C4A5FF',

        'background': '#080E0C',
        'background-secondary': '#0D1511',

        'surface': '#111A16',
        'surface-2': '#202923',
        'surface-3': '#202923',
        'surface-dark': '#080E0C',
        'surface-hover': '#202923',
        'surface-elevated': '#202923',

        'border-dark': '#27312D',
        'border-hover': '#3A4741',
        'border': '#27312D',

        'text': '#FFFFFF',
        'text-primary': '#FFFFFF',
        'text-secondary': '#B3BDB8',
        'text-muted': '#73807A',

        'success': '#22C55E',
        'warning': '#F59E0B',
        'danger': '#EF4444',
        'info': '#60A5FA',
      },
      backgroundImage: {
        'gradient-purple': 'linear-gradient(135deg, #8B45F7 0%, #A879FF 100%)',
        'gradient-dark': 'linear-gradient(135deg, #080E0C 0%, #111A16 100%)',
        'active-nav-gradient': 'linear-gradient(135deg, #202923 0%, #111A16 100%)',
      },
      boxShadow: {
        'glow-purple': '0 0 22px rgba(139, 69, 247, 0.16)',
        'glow-purple-lg': '0 0 32px rgba(139, 69, 247, 0.22)',
        'glow-purple-xl': '0 0 42px rgba(139, 69, 247, 0.26)',
        'navbar-shadow': '0 12px 32px rgba(0, 0, 0, 0.72), 0 0 18px rgba(139, 69, 247, 0.08)',
        'hire-me-glow': '0 0 22px rgba(139, 69, 247, 0.18)',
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
          '0%, 100%': { boxShadow: '0 0 12px rgba(139, 69, 247, 0.16)' },
          '50%': { boxShadow: '0 0 22px rgba(139, 69, 247, 0.26)' },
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
