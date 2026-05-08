/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        cp: {
          green:        '#1c9770',
          'green-strong': '#0d5f47',
          lime:         '#93cb52',
          'green-soft': '#7ad180',
          aqua:         '#7ad1c3',
          mint:         '#dff5ee',
          surface:      '#ffffff',
          'surface-alt':'#f2faf6',
          border:       '#cfe8df',
          text:         '#14362c',
          'text-muted': '#5b746b',
        },
      },
      fontFamily: {
        manrope: ['Manrope', 'sans-serif'],
        sora:    ['Sora', 'sans-serif'],
      },
      maxWidth: {
        custom: '1280px',
      },
      borderRadius: {
        'cp-md': '18px',
        'cp-lg': '24px',
        'cp-xl': '32px',
      },
      boxShadow: {
        'cp-soft':   '0 18px 42px rgba(13, 95, 71, 0.08)',
        'cp-strong': '0 26px 56px rgba(9, 48, 36, 0.12)',
      },
    },
  },
  plugins: [],
}
