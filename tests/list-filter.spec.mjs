// The filter bar shared by the list pages (assets/js/core/list-filter.js).
import { test, expect } from '@playwright/test';
import { fresh, watchErrors } from './helpers.mjs';

const open = async (page, url, opts) => {
  await fresh(page, { login: true, ...opts });
  const errors = watchErrors(page);
  await page.goto(url);
  return errors;
};
const pressed = (page, name) => page.locator('.lbar__row--quick').getByRole('button', { name, exact: true });
const chips = (page) => page.locator('#lf-active [data-drop]');

test('vets: chips, dialog, count, removing and clearing', async ({ page }) => {
  const errors = await open(page, 'vets.html');
  await expect(page.locator('#vgrid .card').first()).toBeVisible();
  await pressed(page, 'Bệnh viện thú y').click();
  await expect(pressed(page, 'Bệnh viện thú y')).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/type=hospital/);
  await expect(page.locator('#lf-count')).toBeHidden();   // quick chips show their own state

  // The dialog filters at once, Esc closes it and gives the focus back
  await page.locator('#lf-open').click();
  const dialog = page.getByRole('dialog', { name: 'Bộ lọc' });
  await dialog.locator('input[name="services"]').first().check();
  await dialog.locator('select[name="district"]').selectOption({ index: 1 });
  await expect(page.locator('#lf-done')).toHaveText(/^Xem \d+ cơ sở$/);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.locator('#lf-open')).toBeFocused();
  await expect(page.locator('#lf-count')).toHaveText('2');
  await expect(chips(page)).toHaveCount(2);

  // Reload keeps everything
  await page.reload();
  await expect(chips(page)).toHaveCount(2);
  await expect(pressed(page, 'Bệnh viện thú y')).toHaveAttribute('aria-pressed', 'true');

  // Removing keeps the focus in the bar: next chip, then "Bộ lọc"
  await chips(page).first().click();
  await expect(chips(page)).toHaveCount(1);
  await expect(chips(page).first()).toBeFocused();
  await chips(page).first().click();
  await expect(page.locator('#lf-open')).toBeFocused();
  await page.locator('#lf-active [data-lf-clear]').click();
  await expect(pressed(page, 'Bệnh viện thú y')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#lf-active')).toBeEmpty();
  expect(new URL(page.url()).search).toBe('');
  expect(errors).toEqual([]);
});

test('vets: the province select in the bar changes the list and the districts', async ({ page }) => {
  await open(page, 'vets.html');
  await expect(page.locator('#vgrid .card').first()).toBeVisible();
  const before = await page.locator('#vf-district').innerHTML();
  await page.locator('#vf-province').selectOption({ index: 1 });
  await expect(page).toHaveURL(/province=/);
  expect(await page.locator('#vf-district').innerHTML()).not.toBe(before);
});

test('adopt: species chip, area, dialog filters and the keep-all status', async ({ page }) => {
  const errors = await open(page, 'adopt.html');
  const count = async () => parseInt(await page.locator('#a-count').textContent(), 10);
  const all = await count();
  await pressed(page, 'Mèo').click();
  expect(await count()).toBeLessThan(all);
  await page.locator('#lf-open').click();
  await page.locator('#f-all-status').check();
  await expect(page).toHaveURL(/all=1/);
  await page.locator('#lf-done').click();
  await expect(page.locator('#lf-count')).toHaveText('1');
  await page.reload();
  await expect(chips(page)).toHaveCount(1);
  await page.locator('#lf-active [data-lf-clear]').click();
  expect(await count()).toBe(all);
  expect(errors).toEqual([]);
});

test('lost: status in the dialog, only on its tab', async ({ page }) => {
  const errors = await open(page, 'lost.html?status=home');
  await expect(chips(page)).toHaveText(/Đã đoàn tụ/);
  await page.locator('#lf-open').click();
  await expect(page.locator('#f-status')).toHaveValue('home');
  await page.locator('#lf-dialog [data-close]').first().click();
  await chips(page).click();
  await expect(page.locator('#f-status')).toHaveValue('open');
  await expect(page).not.toHaveURL(/status=/);
  await pressed(page, 'Chó').click();
  await expect(page).toHaveURL(/species=dog/);

  // Stray notices have no dialog filters: no button, and clearing puts the focus on the first chip
  await page.locator('#tab-stray').click();
  await expect(page.locator('#lf-open')).toBeHidden();
  await page.locator('#lf-active [data-lf-clear]').click();
  await expect(pressed(page, 'Tất cả')).toBeFocused();
  expect(errors).toEqual([]);
});

test('knowledge list: topic chips and the species from the URL', async ({ page }) => {
  const errors = await open(page, 'knowledge-list.html?species=cat');
  await expect(chips(page)).toHaveText(/Loài: Mèo/);
  const topic = page.locator('#kt-topics [data-topic]:not([data-topic=""])').first();
  await topic.click();
  await expect(topic).toHaveAttribute('aria-pressed', 'true');
  await chips(page).click();
  await expect(chips(page)).toHaveCount(0);
  await topic.click();
  await expect(page.locator('#kt-topics [data-topic=""]')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('petshop list: category, price error inside the dialog, sort and paging', async ({ page }) => {
  const errors = await open(page, 'petshop-list.html');
  const cards = page.locator('#list-grid .product-card');
  await expect(cards).toHaveCount(12);
  await page.locator('#lf-open').click();
  await page.locator('#price-min').fill('500000');
  await page.locator('#price-max').fill('100k');
  await page.locator('#price-apply').click();
  await expect(page.locator('#price-err')).toContainText('nhỏ hơn hoặc bằng');
  await page.locator('#price-min').fill('0');
  await page.locator('#price-apply').click();
  await expect(page.locator('#price-err')).toBeEmpty();
  await page.keyboard.press('Escape');
  await expect(chips(page)).toHaveCount(1);
  await page.locator('#sort-select').selectOption('price-asc');
  const cat = page.locator('#list-cats [data-cat]').nth(1);
  await cat.click();
  await expect(cat).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#lf-active [data-lf-clear]').click();
  await expect(cards).toHaveCount(12);
  expect(errors).toEqual([]);
});

test('petshop list: categories stay on one row, the rest opens with "Thêm"', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const errors = await open(page, 'petshop-list.html?category=carriers');
  const cats = page.locator('#list-cats [data-cat]'), more = page.locator('#list-cats .lbar__more');
  const rows = () => page.evaluate(() => new Set([...document.querySelectorAll('#list-cats .chip:not([hidden])')].map((c) => Math.round(c.getBoundingClientRect().top))).size);
  await expect(more).toHaveText(/^Thêm \d+$/);
  expect(await rows()).toBe(1);
  await expect(page.locator('#list-cats [data-cat="carriers"]')).toBeVisible();   // last one, shown because it is picked

  await more.click();
  await expect(more).toHaveAttribute('aria-expanded', 'true');
  await expect(more).toBeFocused();
  expect(await cats.evaluateAll((l) => l.every((c) => !c.hidden))).toBe(true);
  await more.click();
  expect(await rows()).toBe(1);

  await page.locator('#cat-clear').click();
  await expect(page.locator('#list-cats [data-cat=""]')).toBeFocused();
  await expect(page.locator('#list-cats [data-cat="carriers"]')).toBeHidden();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(more).toBeHidden();
  expect(await cats.evaluateAll((l) => l.every((c) => !c.hidden))).toBe(true);
  expect(errors).toEqual([]);
});

test('knowledge list: topics stay on one row, a folded topic from the URL shows', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 900 });
  const errors = await open(page, 'knowledge-list.html?topic=travel');
  const more = page.locator('#kt-topics .lbar__more');
  await expect(more).toHaveText(/^Thêm \d+$/);
  await expect(page.locator('#kt-topics [data-topic="travel"]')).toBeVisible();
  const rows = () => page.evaluate(() => new Set([...document.querySelectorAll('#kt-topics .chip:not([hidden])')].map((c) => Math.round(c.getBoundingClientRect().top))).size);
  expect(await rows()).toBe(1);
  await more.click();
  expect(await rows()).toBeGreaterThan(1);
  await page.locator('#kt-topics [data-topic=""]').click();
  await more.click();
  expect(await rows()).toBe(1);
  await expect(page.locator('#kt-topics [data-topic="travel"]')).toBeHidden();
  expect(errors).toEqual([]);
});

for (const w of [320, 390, 1888]) {
  test(`the filter bar does not widen the page at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });   // the panel slides in, measure it at rest
    await fresh(page, { login: true });
    for (const url of ['vets.html?online=1&service=vaccination', 'adopt.html?all=1', 'lost.html?status=home', 'knowledge-list.html?species=cat', 'petshop-list.html']) {
      await page.goto(url);
      await expect(page.locator('.lbar')).toBeVisible();
      const over = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(await over(), url).toBe(0);
      if (await page.locator('#lf-open').count()) {
        await page.locator('#lf-open').click();
        const box = await page.locator('#lf-dialog').evaluate((d) => { const r = d.getBoundingClientRect(); return [r.left >= 0, r.right <= innerWidth, d.scrollWidth <= d.clientWidth]; });
        expect(box, url).toEqual([true, true, true]);
      }
    }
  });
}
