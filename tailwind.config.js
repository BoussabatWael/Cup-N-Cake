/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Cup N Cake palette (warm coffee + cream)
        coffee: {
          DEFAULT: '#4a342a',
          dark: '#2f211a',
          light: '#7a5a49',
          50: '#f7f2ec',
          100: '#ece0d3',
          200: '#d9c2a8',
          300: '#c2a07c',
          400: '#a9763f',
          500: '#8c5a30',
          600: '#704626',
          700: '#5a3a20',
          800: '#42291d',
          900: '#2f211a',
        },
        cream: '#f6efe4',
        sand: '#e9dcc6',
        accent: {
          DEFAULT: '#b9772f',
          light: '#d59a52',
          dark: '#945c1f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
        arabic: ['Cairo', 'Tajawal', 'Segoe UI', 'Tahoma', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 3px rgba(47,33,26,0.06), 0 1px 2px rgba(47,33,26,0.04)',
        card: '0 6px 24px -6px rgba(47,33,26,0.12)',
        lifted: '0 16px 40px -12px rgba(47,33,26,0.22)',
      },
      borderRadius: {
        '2xl': '1.1rem',
        '3xl': '1.5rem',
      },
      keyframes: {
        'pop-in': {
          '0%': { opacity: '0', transform: 'translateY(6px) scale(.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(-12px) scale(.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        shrink: {
          '0%': { transform: 'scaleX(1)' },
          '100%': { transform: 'scaleX(0)' },
        },
      },
      animation: {
        'pop-in': 'pop-in .18s ease-out',
        'toast-in': 'toast-in .22s ease-out',
        shrink: 'shrink 2.6s linear forwards',
      },
    },
  },
  plugins: [],
}
