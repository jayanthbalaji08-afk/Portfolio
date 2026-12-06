export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], mono: ['JetBrains Mono', 'ui-monospace', 'monospace'] },
      colors: { ink: '#0a0f18', panel: '#0d1524', line: 'rgba(148,175,210,0.16)', cyan2: '#5ac8e6', amber2: '#e8a95b' },
    },
  },
  plugins: [],
}
