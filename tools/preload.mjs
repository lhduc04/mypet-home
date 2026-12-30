// Writes the <link rel="modulepreload"> tags above each page's <script type="module">, one per file the
// script imports, directly or not. Without them the browser finds those files one import level at a time
// and the header shows up late on a slow connection.
//   npm run preload              rewrite the tags after changing an import
//   node tools/preload.mjs --check   list the pages that are out of date (part of npm run lint)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';

const IMPORT = /^(?:import|export)\s(?:[^'";]*?\sfrom\s+)?'(\.[^']+)';/gm;
const ENTRY = /(?:<link rel="modulepreload" href="[^"]+">\r?\n)*<script type="module" src="([^"]+)"><\/script>/;

// Every file `file` pulls in, in the order the modules run
const importsOf = (file, seen = new Set()) => {
  for (const [, to] of readFileSync(file, 'utf8').matchAll(IMPORT)) {
    const dep = posix.join(posix.dirname(file), to);
    if (!seen.has(dep)) importsOf(dep, seen).add(dep);
  }
  return seen;
};

const check = process.argv.includes('--check');
const stale = [];
for (const page of readdirSync('.').filter((f) => f.endsWith('.html'))) {
  const old = readFileSync(page, 'utf8');
  const eol = old.includes('\r\n') ? '\r\n' : '\n';
  const now = old.replace(ENTRY, (_, entry) =>
    [...[...importsOf(entry)].map((f) => `<link rel="modulepreload" href="${f}">`), `<script type="module" src="${entry}"></script>`].join(eol)
  );
  if (now === old) continue;
  stale.push(page);
  if (!check) writeFileSync(page, now);
}
if (check && stale.length) {
  console.error(`modulepreload tags are out of date, run "npm run preload": ${stale.join(', ')}`);
  process.exitCode = 1;
} else console.log(check ? 'modulepreload tags match the imports' : `${stale.length} pages updated`);