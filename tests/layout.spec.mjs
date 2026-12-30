// Page widths, footer position and the clinic list paging.
import { test, expect } from '@playwright/test';
import { fresh, watchErrors } from './helpers.mjs';

const width = (page) => page.evaluate(() => {
  const m = document.querySelector('main'), s = getComputedStyle(m);
  return Math.round(m.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight));
});

test.describe('wide screen', () => {
  test.use({ viewport: { width: 1888, height: 950 } });

  for (const [name, want] of [['lost-report.html', 1320], ['help.html', 1320], ['vet-detail.html?id=130', 1600], ['account.html', 1600], ['vets.html', 1600], ['petshop-list.html', 1600], ['petshop.html', 1840]]) {
    test(`${name} content is ${want}px wide`, async ({ page }) => {
      await fresh(page, { login: true });
      await page.goto(name);
      expect(Math.abs(await width(page) - want)).toBeLessThanOrEqual(20);   // a scrollbar may take some of the full width
    });
  }

  test('the footer of a short page ends at the bottom of the screen', async ({ page }) => {
    await fresh(page, { login: true });
    await page.goto('cart.html');
    await expect(page.locator('.site-footer')).toBeVisible();
    const gap = await page.evaluate(() => innerHeight - document.querySelector('.site-footer').getBoundingClientRect().bottom);
    expect(Math.abs(gap)).toBeLessThanOrEqual(1);
  });
});

test('vets: 15 clinics at first, more on click, a filter starts over, coming back keeps the list', async ({ page }) => {
  await fresh(page, { login: true });
  const errors = watchErrors(page);
  await page.goto('vets.html');
  const cards = page.locator('#vgrid .card'), more = page.locator('#vmore-btn');
  await expect(cards).toHaveCount(15);
  await more.click();
  await expect(cards).toHaveCount(30);
  await expect(cards.nth(15).locator('.card__title a')).toBeFocused();

  await cards.nth(20).locator('.card__title a').click();
  await page.waitForURL(/vet-detail/);
  await page.goBack();
  await expect(cards).toHaveCount(30);

  await page.locator('#vres-view [data-view="map"]').click();
  await expect(more).toBeHidden();
  await page.locator('#vres-view [data-layout="grid"]').click();
  await expect(cards).toHaveCount(30);

  await page.locator('#vf-quick [data-flag="online"]').click();
  await expect.poll(() => cards.count()).toBeLessThanOrEqual(15);
  expect(errors).toEqual([]);
});

for (const w of [1280, 1888]) {
  test(`vets: buttons stay inside the cards at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await fresh(page, { login: true });
    await page.goto('vets.html?online=1');
    await expect(page.locator('#vgrid .card').first()).toBeVisible();
    const over = await page.evaluate(() => [...document.querySelectorAll('#vgrid .card__actions')]
      .filter((a) => [...a.children].some((b) => b.getBoundingClientRect().right > a.getBoundingClientRect().right + 1)).length);
    expect(over).toBe(0);
  });
}
