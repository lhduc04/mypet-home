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
          // Markup printed as text (a tag or entity escaped twice, or a markup string escaped by html``),
          // in any text node of the page, hidden panels and dialogs included
          const shown = await page.evaluate(() => {
            const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
              acceptNode: (n) => (n.parentElement.closest('script, style, noscript, template') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
            });
            const bad = [];
            while (walk.nextNode()) {
              const t = walk.currentNode.nodeValue;
              if (/<\/?[a-z][\w-]*[\s>/]|&(?:amp|lt|gt|quot|#39);/i.test(t)) bad.push(t.trim().slice(0, 80));
            }
            return bad;
          });
          expect(shown, 'markup shown as text').toEqual([]);
          // html`` prints false as nothing, so aria-pressed="${a === b}" comes out empty: pass String(a === b)
          const blank = await page.evaluate(() => [...document.querySelectorAll('[aria-pressed=""], [aria-expanded=""], [aria-selected=""], [aria-checked=""], [aria-current=""], [aria-hidden=""]')]
            .map((el) => el.outerHTML.slice(0, 80)));
          expect(blank, 'empty ARIA state').toEqual([]);
        });
      }
    });
  }
}
