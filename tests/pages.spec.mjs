// Every page, logged out and logged in, on desktop and phone widths: loads without script errors (helpers.mjs),
// no sideways scroll, no broken markup, axe clean. Passing axe is a floor, not proof of accessibility:
// screen reader, zoom and keyboard flows still need manual checks.
import { test, expect, PAGES, WIDTHS, axe, overflow } from './helpers.mjs';

for (const login of [false, true]) {
  for (const [label, width] of Object.entries(WIDTHS)) {
    test.describe(`${login ? 'logged in' : 'logged out'} · ${label}`, () => {
      test.use({ login, viewport: { width, height: 900 } });
      for (const name of PAGES) {
        test(name, async ({ page }) => {
          await page.goto(name, { waitUntil: 'load' });
          await page.waitForTimeout(150);   // let deferred renders run
          // Soft checks: one run reports everything wrong with the page
          expect.soft(await overflow(page), 'horizontal overflow (px)').toBeLessThanOrEqual(0);
          // Markup printed as text (a tag or entity escaped twice, or a markup string escaped by html``),
          // in any text node of the page, hidden panels and dialogs included
          const shown = await page.evaluate(() => {
            const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
              acceptNode: (n) => (n.parentElement.closest('script, style, noscript, template') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
            });
            const bad = { markup: [], todo: [] };
            while (walk.nextNode()) {
              const t = walk.currentNode.nodeValue;
              if (/<\/?[a-z][\w-]*[\s>/]|&(?:amp|lt|gt|quot|#39);/i.test(t)) bad.markup.push(t.trim().slice(0, 80));
              if (/\[[^\]]+\]/.test(t)) bad.todo.push(t.trim().slice(0, 80));
            }
            return bad;
          });
          expect.soft(shown.markup, 'markup shown as text').toEqual([]);
          // "[Tên cơ sở]" and the like: text MyPet still has to send is left out of the page instead
          expect.soft(shown.todo, 'placeholder text').toEqual([]);
          // html`` prints false as nothing, so aria-pressed="${a === b}" comes out empty: pass String(a === b)
          const blank = await page.evaluate(() => [...document.querySelectorAll('[aria-pressed=""], [aria-expanded=""], [aria-selected=""], [aria-checked=""], [aria-current=""], [aria-hidden=""]')]
            .map((el) => el.outerHTML.slice(0, 80)));
          expect.soft(blank, 'empty ARIA state').toEqual([]);
          expect.soft(await axe(page), 'axe').toEqual([]);
        });
      }
    });
  }
}
