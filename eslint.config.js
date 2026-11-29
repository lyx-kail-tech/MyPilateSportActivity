// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['node_modules/*', 'dist/*', '.expo/*', 'android/*', 'ios/*', 'docs/*'],
  },
  {
    rules: {
      // Sécurité : pas d'exécution de code dynamique.
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      // Pas de traces en production (risque de fuite de données de santé dans les logs).
      'no-console': ['error', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'always'],
      // React Native n'interprète pas les entités HTML : apostrophes autorisées dans les textes.
      'react/no-unescaped-entities': 'off',
    },
  },
]);
