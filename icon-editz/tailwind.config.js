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
        'brand-dark': '#6F35D9',
        'primary': '#8B4DFF',
        'primary-light': '#A66BFF',
        'primary-hover': '#A66BFF',
        'background': '#080D0B',
        'surface': '#101613',
        'surface-2': '#151C18',
        'surface-3': '#1B231F',
        'surface-dark': '#080D0B',
        'surface-hover': '#151C18',
        'border-dark': '#242D28',
        'border': '#242D28',
        'text': '#F5F5F7',
        'text-primary': '#F5F5F7',
        'text-secondary': '#A6ADA8',
        'text-muted': '#707873',
        'success': '#22C55E',
        'warning': '#F59E0B',
        'danger': '#EF4444',
        'info': '#60A5FA',
      },
      backgroundImage: {
        'gradient-purple': 'linear-gradient(135deg, #8B4DFF 0%, #A66BFF 100%)',
        'gradient-dark': 'linear-gradient(135deg, #080D0B 0%, #101613 100%)',
        'active-nav-gradient': 'linear-gradient(135deg, #211638 0%, #151C18 100%)',
      },
      boxShadow: {
        'glow-purple': '0 0 15px rgba(139, 77, 255, 0.25)',
        'glow-purple-lg': '0 0 25px rgba(139, 77, 255, 0.35)',
        'glow-purple-xl': '0 0 35px rgba(139, 77, 255, 0.45)',
        'navbar-shadow': '0 10px 30px rgba(0, 0, 0, 0.6), 0 0 15px rgba(139, 77, 255, 0.08)',
        'hire-me-glow': '0 0 20px rgba(139, 77, 255, 0.2)',
      },
      backdropFilter: {
        'glass': 'blur(10px)',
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
          '0%, 100%': { boxShadow: '0 0 10px rgba(139, 77, 255, 0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(139, 77, 255, 0.5)' },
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
