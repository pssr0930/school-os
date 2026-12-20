/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Space Grotesk'", "'Inter'", 'sans-serif'],
        sora: ["'Sora'", "'Space Grotesk'", 'sans-serif'],
        sans: ["'Inter'", '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ["'JetBrains Mono'", 'monospace'],
      },
      colors: {
        vidyut: {
          graphite: '#111315',
          charcoal: '#191C1F',
          surface2: '#22262A',
          amber: '#F0A928',
          amberHover: '#FFBE45',
          amberText: '#8A5A00',
          ivory: '#F4F0E7',
          grey: '#A6A7A3',
          mutedLight: '#5E605C',
          border: '#34383A',
          borderLight: '#D9D4C6',
        },
        mkt: {
          bg: 'var(--mkt-bg)',
          surface: 'var(--mkt-surface)',
          surface2: 'var(--mkt-surface-2)',
          border: 'var(--mkt-border)',
          text: 'var(--mkt-text)',
          muted: 'var(--mkt-muted)',
          brand: 'var(--mkt-brand)',
          brandHover: 'var(--mkt-brand-hover)',
          amberText: 'var(--mkt-amber-text)',
        },
        portal: {
          bg: 'var(--portal-bg)',
          surface: 'var(--portal-surface)',
          border: 'var(--portal-border)',
          text: 'var(--portal-text)',
          muted: 'var(--portal-muted)',
        },
        tenant: {
          accent: 'var(--tenant-accent)',
          hover: 'var(--tenant-accent-hover)',
          soft: 'var(--tenant-accent-soft)',
          ring: 'var(--tenant-accent-ring)',
          onAccent: 'var(--tenant-on-accent)',
        },
        sem: {
          success: 'var(--sem-success)',
          danger: 'var(--sem-danger)',
          warning: 'var(--sem-warning)',
          info: 'var(--sem-info)',
        },
        brand: {
          50: '#f0f7ff',
          100: '#e0effe',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
          900: '#1e3a8a'
        }
      }
    },
  },
  plugins: [],
}
