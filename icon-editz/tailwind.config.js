/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand': '#8B4DFF',
        'brand-hover': '#A66BFF',
        'brand-dark': '#6C35D9',
        'primary': '#8B4DFF',
        'primary-light': '#A66BFF',
        'primary-hover': '#A66BFF',

        'background': '#070509',
        'background-secondary': '#0B0810',

        'surface': '#110D18',
        'surface-2': '#171021',
        'surface-3': '#1D1528',
        'surface-dark': '#070509',
        'surface-hover': '#171021',
        'surface-elevated': '#1D1528',

        'border-dark': '#292033',
        'border-hover': '#46315C',
        'border': '#292033',

        'text': '#FFFFFF',
        'text-primary': '#FFFFFF',
        'text-secondary': '#B8B2C2',
        'text-muted': '#777080',

        'success': '#22C55E',
        'warning': '#F59E0B',
        'danger': '#EF4444',
        'info': '#60A5FA',
      },
      backgroundImage: {
        'gradient-purple': 'linear-gradient(135deg, #8B4DFF 0%, #A66BFF 100%)',
        'gradient-dark': 'linear-gradient(135deg, #070509 0%, #110D18 100%)',
        'active-nav-gradient': 'linear-gradient(135deg, #171021 0%, #110D18 100%)',
      },
      boxShadow: {
        'glow-purple': '0 0 20px rgba(139, 77, 255, 0.08)',
        'glow-purple-lg': '0 0 30px rgba(139, 77, 255, 0.12)',
        'glow-purple-xl': '0 0 40px rgba(139, 77, 255, 0.16)',
        'navbar-shadow': '0 10px 30px rgba(0, 0, 0, 0.8), 0 0 15px rgba(139, 77, 255, 0.06)',
        'hire-me-glow': '0 0 20px rgba(139, 77, 255, 0.15)',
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
          '0%, 100%': { boxShadow: '0 0 10px rgba(139, 77, 255, 0.15)' },
          '50%': { boxShadow: '0 0 20px rgba(139, 77, 255, 0.25)' },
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
