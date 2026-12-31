// ESLint for the site scripts. They are ES modules (no build): each file imports what it uses, so no-undef
// reports a missing import and no-unused-vars a leftover one. prefs.js is the exception, see below.
import js from '@eslint/js';
import globals from 'globals';

// QR libraries in assets/vendor, loaded with a plain <script>: qrcode-generator (index.html, pet-profile.html), html5-qrcode (petid-lookup.html)
const LIBS = { qrcode: 'readonly', Html5Qrcode: 'readonly', Html5QrcodeSupportedFormats: 'readonly' };
// prefs.js runs as a plain <script> in <head>, before the first paint, so its names stay global
const PREFS = { UIPrefs: 'readonly', DemoMode: 'readonly' };

// Markup goes into the page only through the html`` tag (util.js), which escapes every value. An untagged
// template literal or a string built with + in an HTML sink would put data in unescaped. Plain string
// literals (no values) stay allowed.
const SINK = ':matches(AssignmentExpression[left.property.name=/^(innerHTML|outerHTML)$/], CallExpression[callee.property.name="insertAdjacentHTML"])';
const UNSAFE = [
  [`${SINK} > TemplateLiteral`, 'an untagged template literal'],
  [`${SINK} > ConditionalExpression > TemplateLiteral`, 'an untagged template literal'],
  [`${SINK} > ConditionalExpression > ConditionalExpression > TemplateLiteral`, 'an untagged template literal'],
  [`${SINK} > LogicalExpression > TemplateLiteral`, 'an untagged template literal'],
  [`${SINK} > BinaryExpression[operator="+"]`, 'a string built with +'],
  [`${SINK} > ConditionalExpression > BinaryExpression[operator="+"]`, 'a string built with +']
].map(([selector, what]) => ({ selector, message: `HTML sink gets ${what}: build the markup with html\`\` (util.js) so values are escaped.` }));

export default [
  { ignores: ['node_modules/**', 'images/**', 'assets/vendor/**', 'playwright-report/**', 'test-results/**'] },
  js.configs.recommended,
  {
    files: ['assets/js/**/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...globals.browser, ...LIBS, ...PREFS } },
    rules: {
      'no-undef': ['error', { typeof: true }],
      'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-restricted-syntax': ['error', ...UNSAFE]
    }
  },
  {
    files: ['assets/js/core/prefs.js'],
    languageOptions: { sourceType: 'script', globals: { UIPrefs: 'off', DemoMode: 'off' } },
    rules: { 'no-unused-vars': ['warn', { vars: 'local', args: 'none', caughtErrors: 'none' }] }
  },
  {
    files: ['eslint.config.mjs', 'playwright.config.mjs', 'tools/**/*.mjs', 'tests/**/*.mjs'],
    languageOptions: { sourceType: 'module', globals: globals.node }
  },
  // Tests run in Node, but the callbacks they pass to page.evaluate / addInitScript run in the browser
  { files: ['tests/**/*.mjs'], languageOptions: { globals: { ...globals.node, ...globals.browser } } }
];
