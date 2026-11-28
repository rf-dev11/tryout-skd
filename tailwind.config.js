module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#fbf9f4',
        subtle: '#f3efe6',
        ink: '#121722',
        muted: '#4a5260',
        rule: '#ddd6c7',
        edge: '#7d776b',
        frame: '#0f1e33',
        brand: '#c23b0a',
        gold: '#f7c647',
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
        display: ['var(--font-display)', 'var(--font-sans)', 'ui-sans-serif', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
