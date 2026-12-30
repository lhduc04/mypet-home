// Smoke test: every page loads without script errors and without sideways scroll,
// logged out and logged in, on desktop and phone widths.
import { test, expect } from '@playwright/test';
import { PAGES, WIDTHS, fresh, watchErrors } from './helpers.mjs';

for (const login of [false, true]) {
  for (const [label, width] of Object.entries(WIDTHS)) {
    test.describe(`${login ? 'logged in' : 'logged out'} · ${label}`, () => {
      test.use({ viewport: { width, height: 900 } });
      for (const name of PAGES) {
        test(name, async ({ page }) => {
          await fresh(page, { login });
          const errors = watchErrors(page);
          await page.goto(name, { waitUntil: 'load' });
          await page.waitForTimeout(150);   // let deferred renders run
          expect(errors, 'script errors').toEqual([]);
          const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          expect(over, 'horizontal overflow (px)').toBeLessThanOrEqual(0);
        });
      }
    });
  }
}
