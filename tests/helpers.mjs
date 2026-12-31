// Shared helpers for the Playwright tests.
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { test as base, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

const ROOT = resolve(import.meta.dirname, '..');

// Every page in the repo root, so a new page is tested without editing the tests
export const PAGES = readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();

export const WIDTHS = { desktop: 1280, phone: 390 };

// Every test starts from empty storage and fails on a script error, a console error or a missing file (404).
// test.use({ login: true }) = the demo session flag the site reads (Account.loggedIn()).
// A test that causes an error on purpose takes the `errors` fixture and empties it.
export const test = base.extend({
  login: [false, { option: true }],
  errors: [async ({ page, login }, use) => {
    await page.addInitScript((on) => {
      if (sessionStorage.getItem('__pw_init')) return;   // only once per test, so the page's own writes survive reloads
      sessionStorage.setItem('__pw_init', '1');
      localStorage.clear();
      if (on) localStorage.setItem('mypet_session', '1');
    }, login);
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    // Console "Failed to load resource" lines are left to the 404 check, which names the file
    page.on('console', (m) => {
      if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(`console: ${m.text()}`);
    });
    // The browser's own /favicon.ico request is skipped: the pages declare no icon, so it is not a page fault
    page.on('response', (r) => {
      const url = new URL(r.url());
      if (r.status() === 404 && url.pathname !== '/favicon.ico') errors.push(`404: ${url.pathname}`);
    });
    await use(errors);
    expect(errors, 'script errors').toEqual([]);
  }, { auto: true }]
});
export { expect };

// How far the page scrolls sideways, in px
export const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

// axe-core with the WCAG 2.0 / 2.1 / 2.2 A and AA rules: one line per broken rule, with the first elements
export async function axe(page) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  return violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
}

// The drawing of a QR that holds `text` (its svg path), to check what a QR on the page holds
export const qrPath = (page, text) => page.evaluate(async (t) => {
  const { makeQr, qrSvg } = await import('/assets/js/core/util.js');
  return String(qrSvg(makeQr(t), '')).match(/ d="([^"]+)"/)[1];
}, text);

// yyyy-mm-dd, n days from today (local time, the way the date inputs read it)
export function isoIn(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
