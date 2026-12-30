// Accessibility: axe-core with the WCAG 2.0 / 2.1 / 2.2 A and AA rules on every page,
// logged out and logged in, on desktop and phone widths. Passing axe is a floor, not proof of accessibility:
// screen reader, zoom and keyboard flows still need manual checks.
import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { PAGES, WIDTHS, fresh } from './helpers.mjs';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const login of [false, true]) {
  for (const [label, width] of Object.entries(WIDTHS)) {
    test.describe(`axe · ${login ? 'logged in' : 'logged out'} · ${label}`, () => {
      test.use({ viewport: { width, height: 900 } });
      for (const name of PAGES) {
        test(name, async ({ page }) => {
          await fresh(page, { login });
          await page.goto(name, { waitUntil: 'load' });
          await page.waitForTimeout(150);
          const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
          const report = violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
          expect(report).toEqual([]);
        });
      }
    });
  }
}
