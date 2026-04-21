/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Warm near-black backgrounds
        void: {
          950: '#09080A',
          900: '#0F0D0B',
          800: '#181512',
          700: '#231E1A',
        },
        // Sandstone amber — single accent
        chalk: {
          950: '#1A1008',
          900: '#2A1C10',
          800: '#3E2A16',
          700: '#5C3E20',
          600: '#7A5230',
          500: '#9A6840',
          400: '#B8804A',
          300: '#D09868',
          200: '#E6BE92',
          100: '#F4DEB8',
        },
        // Muted sage — success/sent states only
        moss: {
          900: '#18221A',
          800: '#1E2C22',
          700: '#263828',
          600: '#304834',
          500: '#3C5C42',
          400: '#527A58',
          300: '#6E9A74',
          200: '#96C09A',
          100: '#C2DEC4',
        },
        // Warm stone/cream
        earth: {
          950: '#1C1512',
          900: '#2E221A',
          800: '#443222',
          700: '#5C4430',
          600: '#766050',
          500: '#94786A',
          400: '#B09484',
          300: '#C8AE98',
          200: '#E0CCBA',
          100: '#F0E4D2',
          50: '#F8F2EC',
        },
        // Structural neutrals
        slate: {
          950: '#0A0C0E',
          900: '#111418',
          800: '#1A1E24',
          700: '#242A32',
          600: '#303840',
          500: '#3E4A55',
          400: '#566070',
          300: '#748090',
          200: '#A0B0BC',
          100: '#CCD8E0',
          50: '#EAF0F4',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
