/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        atlas: {
          navy: '#0B1F44',
          navyLight: '#142C5E',
          gold: '#D4AF37',
          goldDark: '#B89425',
          goldSoft: '#EBD794',
          ivory: '#F8F7F2',
          cream: '#F0EDE3',
          border: '#E5E0D4',
          ink: '#0B1F44',
          muted: '#6B7280',
        },
        sand: '#F8F7F2',
      },
      fontFamily: {
        serif: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
