/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#DFDFF0',
        primary: '#EDFF66',
        violet: '#5542FF',
        'violet-deep': '#5724FF',
      },
      fontFamily: {
        zentry: ['zentry', 'Anton', 'Impact', 'sans-serif'],
        general: ['general', 'ui-monospace', 'monospace'],
        circular: ['circular-web', 'system-ui', 'sans-serif'],
        roobert: ['robert-regular', 'system-ui', 'sans-serif'],
        'roobert-medium': ['robert-medium', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
