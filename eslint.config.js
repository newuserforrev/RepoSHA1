export default [
  { ignores: ['.skills/'] },
  {
    files: ['**/*.js'],
    languageOptions: {
      globals: {
        console: 'readonly',
        URL: 'readonly',
      },
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': 'error',
      'no-unreachable': 'error',
      'no-duplicate-case': 'error',
      'no-dupe-keys': 'error',
      'no-constant-condition': 'error',
      'no-fallthrough': 'error',
      eqeqeq: 'error',
    },
  },
  {
    files: ['public/app.js'],
    languageOptions: {
      globals: { document: 'readonly', HTMLButtonElement: 'readonly' },
    },
  },
  {
    files: ['server.js'],
    languageOptions: { globals: { process: 'readonly' } },
  },
];
