// Shared helpers for the Playwright tests.
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');

// Every page in the repo root, so a new page is tested without editing the tests
export const PAGES = readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();

export const WIDTHS = { desktop: 1280, phone: 390 };

// Start every test from empty storage; logged in = the demo session flag the site reads (Account.loggedIn()).
export async function fresh(page, { login = false } = {}) {
  await page.addInitScript((on) => {
    if (sessionStorage.getItem('__pw_init')) return;   // only once per test, so the page's own writes survive reloads
    sessionStorage.setItem('__pw_init', '1');
    localStorage.clear();
    if (on) localStorage.setItem('mypet_session', '1');
  }, login);
}

// Collects uncaught errors, console errors and missing files (404, with the URL) for the life of the page.
// The browser's own /favicon.ico request is skipped: the pages declare no icon, so it is not a page fault.
// Console "Failed to load resource" lines are left to the 404 check, which names the file.
export function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(`console: ${m.text()}`);
  });
  page.on('response', (r) => {
    const url = new URL(r.url());
    if (r.status() === 404 && url.pathname !== '/favicon.ico') errors.push(`404: ${url.pathname}`);
  });
  return errors;
}

// yyyy-mm-dd, n days from today (local time, the way the date inputs read it)
export function isoIn(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
