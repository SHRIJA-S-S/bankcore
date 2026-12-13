/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bank: {
          navy: '#0F2942',
          navyHover: '#163859',
          canvas: '#F8FAFC',
          border: '#E2E8F0',
          slate: '#475569',
          ink: '#0F172A',
          credit: '#15803D',
          debit: '#B91C1C',
          warning: '#B45309',
        },
      },
    },
  },
  plugins: [],
};
