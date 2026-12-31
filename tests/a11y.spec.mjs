// Accessibility checks the page sweep (pages.spec.mjs) does not reach: dark mode, tabbing under sticky bars,
// wider text spacing, focus after a dialog closes.
import { test, expect, axe, overflow } from './helpers.mjs';

test.use({ login: true });

for (const name of ['pet-calendar.html', 'add-pet.html']) {
  test(`${name} is axe clean in dark mode`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('mypet_ui', JSON.stringify({ theme: 'dark' })));
    await page.goto(name);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await axe(page)).toEqual([]);
  });
}

// Tab through the whole page: the focused item is never completely behind the header or a bottom bar (WCAG 2.4.11)
for (const [name, width, height] of [['pet-calendar.html', 1280, 800], ['pet-declaration-guide.html', 1280, 800], ['adopt-detail.html?id=muop', 390, 700], ['product.html?id=1', 390, 700]]) {
  test(`${name} never hides the focused item`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(name);
    const hidden = [];
    let stops = 0;
    for (let i = 0; i < 120; i++) {
      await page.keyboard.press('Tab');
      const r = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const b = el.getBoundingClientRect();
        if (b.width < 3 || getComputedStyle(el).opacity === '0') return '';   // visually hidden inputs: their label shows the focus
        const seen = [.1, .5, .9].some((x) => [.2, .5, .8].some((y) => {
          const top = document.elementFromPoint(b.left + b.width * x, b.top + b.height * y);
          return top && (el.contains(top) || top.contains(el));
        }));
        return seen ? '' : el.outerHTML.slice(0, 90);
      });
      if (r === null) break;
      stops += 1;
      if (r) hidden.push(r);
    }
    expect(stops).toBeGreaterThan(20);
    expect(hidden).toEqual([]);
  });
}

test('the ambassadors banner grows with wider text spacing', async ({ page }) => {
  await page.goto('ambassadors.html');
  const frame = page.locator('.hero__frame');
  expect((await frame.boundingBox()).height).toBe(380);
  await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; }' });
  const [box, title, last] = [await frame.boundingBox(), await page.locator('#amb-title').boundingBox(), await frame.locator('.btn').last().boundingBox()];
  expect(title.y).toBeGreaterThanOrEqual(box.y);
  expect(last.y + last.height).toBeLessThanOrEqual(box.y + box.height);
});

test('pet profile fits a 320px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('pet-profile.html?pet=milo');
  await expect(page.locator('.pp-main')).not.toHaveAttribute('aria-busy', 'true');
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test('closing the record dialog opened from a task leaves the focus on the health book tab', async ({ page }) => {
  await page.goto('pet-profile.html?pet=milo');
  await page.locator('#todo-list [data-todo-vac]').first().click();
  await expect(page.locator('#pp-rec')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#t-health')).toBeFocused();
});

test('the confirm dialog has a name', async ({ page }) => {
  await page.goto('account.html?section=settings');
  await page.getByRole('button', { name: 'Khôi phục mặc định' }).click();
  await expect(page.getByRole('dialog', { name: 'Xác nhận' })).toBeVisible();
});
