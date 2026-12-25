/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F3E9',
        sand: '#EFE9DC',
        surface: '#FFFEFA',
        terracotta: {
          DEFAULT: '#D97857',
          dark: '#C06243',
          light: '#F3DDD5',
        },
        sage: {
          DEFAULT: '#87977A',
          dark: '#6D7E60',
          light: '#E3EAE0',
        },
        plum: {
          DEFAULT: '#493044',
          dark: '#352231',
          light: '#EDE6EC',
        },
        marigold: {
          DEFAULT: '#E7B85B',
          dark: '#CE9D3F',
          light: '#F9EED6',
        },
        ink: {
          DEFAULT: '#282522',
          muted: '#77736B',
          subtle: '#9B968D',
        },
        border: {
          DEFAULT: '#E3DCCD',
          strong: '#D1C7B4',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 2px 12px rgba(40, 37, 34, 0.05)',
        card: '0 6px 24px rgba(40, 37, 34, 0.07)',
        elevated: '0 14px 36px rgba(40, 37, 34, 0.11)',
      },
      borderRadius: {
        xl: '14px',
        '2xl': '18px',
        '3xl': '24px',
      },
    },
  },
  plugins: [],
};
