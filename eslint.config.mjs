// ESLint for the site scripts. They are classic <script> files that share one global scope (no modules,
// no build), so a name declared at the top of one file is visible in every file loaded after it.
// This config reads those top-level names from every file and hands each file, as globals, the names
// declared by the files loaded on the same pages. no-undef then knows cross-file names, and no-redeclare
// flags a name declared in two files that load together, which throws a SyntaxError on that page.
import { readFileSync, readdirSync } from 'node:fs';
import js from '@eslint/js';
import globals from 'globals';

const DIRS = ['assets/js/core', 'assets/js/data', 'assets/js/pages'];
const FILES = DIRS.flatMap((d) =>
  readdirSync(d)
    .filter((f) => f.endsWith('.js'))
    .map((f) => `${d}/${f}`)
);
// Top-level declarations start at column 0 in this codebase (blocks and functions are indented).
const TOP = /^(?:const|let|var|function\*?|async function|class)\s+([A-Za-z_$][\w$]*)/gm;
const declared = new Map(FILES.map((f) => [f, new Set([...readFileSync(f, 'utf8').matchAll(TOP)].map((m) => m[1]))]));
// CDN libraries: qrcode-generator (pet-profile.html), html5-qrcode (petid-lookup.html)
const LIBS = { qrcode: 'readonly', Html5Qrcode: 'readonly', Html5QrcodeSupportedFormats: 'readonly' };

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

// Which files load together: the local <script src> tags of every page. A file gets the names of the files
// it shares a page with (so a clash only counts where both really load, and the auth pages' own copies of
// $ / showToast in auth.js do not clash with layout.js). A file no page loads gets every other file's names.
const PAGES = readdirSync('.')
  .filter((f) => f.endsWith('.html'))
  .map((p) => [...readFileSync(p, 'utf8').matchAll(/<script\s+src="(assets\/js\/[^"?]+\.js)"/g)].map((m) => m[1]));
const othersOf = (file) => {
  const pages = PAGES.filter((list) => list.includes(file));
  const near = new Set(pages.length ? pages.flat() : FILES);
  const out = {};
  for (const f of near) if (f !== file && declared.has(f)) for (const n of declared.get(f)) out[n] = 'readonly';
  return out;
};

export default [
  { ignores: ['node_modules/**', 'images/**', 'playwright-report/**', 'test-results/**'] },
  js.configs.recommended,
  {
    files: ['assets/js/**/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals: { ...globals.browser, ...LIBS } },
    rules: {
      'no-unused-vars': ['warn', { vars: 'local', args: 'none', caughtErrors: 'none' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-restricted-syntax': ['error', ...UNSAFE]
    }
  },
  ...FILES.map((f) => ({ files: [f], languageOptions: { globals: othersOf(f) } })),
  {
    files: ['eslint.config.mjs', 'playwright.config.mjs', 'tests/**/*.mjs'],
    languageOptions: { sourceType: 'module', globals: globals.node }
  },
  // Tests run in Node, but the callbacks they pass to page.evaluate / addInitScript run in the browser
  { files: ['tests/**/*.mjs'], languageOptions: { globals: { ...globals.node, ...globals.browser } } }
];
