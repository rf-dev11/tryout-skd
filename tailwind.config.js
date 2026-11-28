module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#faf8f3',
        subtle: '#f2efe7',
        ink: '#17191c',
        muted: '#52565e',
        rule: '#dcd7cc',
        edge: '#858075',
        frame: '#172033',
        cobalt: '#1e40af',
        amber: '#92400e',
        amberSoft: '#fef3c7',
        amberEdge: '#d97706',
        forest: '#166534',
        forestSoft: '#dcfce7',
        forestEdge: '#15803d',
        crimson: '#991b1b',
        crimsonSoft: '#fee2e2',
        crimsonEdge: '#b91c1c',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
