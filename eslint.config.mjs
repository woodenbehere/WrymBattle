/* Lint for the game's sources. Every file in src/js runs in one shared scope, so the names declared at the top of
   any file (tools/globals.json, rebuilt by `node tools/codemap.mjs`) count as defined everywhere. */
import fs from 'node:fs';
const read = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)));
const globals = {};
for (const g of read('./tools/browser-globals.json')) globals[g] = 'readonly';
for (const g of read('./tools/globals.json')) globals[g] = 'writable';
export default [
  {
    files: ['src/js/**/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals },
    linterOptions: { reportUnusedDisableDirectives: 'off' },
    rules: {
      'no-undef': 'error',
      'no-dupe-keys': 'error',
      'no-dupe-else-if': 'error',
      'no-duplicate-case': 'error',
      'no-self-assign': 'error',
      'no-unreachable': 'warn',
      'no-unsafe-negation': 'error',
      'no-cond-assign': ['warn', 'except-parens'],
      'use-isnan': 'error',
      'valid-typeof': 'error',
      'no-compare-neg-zero': 'error',
      'no-sparse-arrays': 'off',
      'no-constant-condition': 'off',
    },
  },
];
