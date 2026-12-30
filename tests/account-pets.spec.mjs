import { test, expect } from '@playwright/test';
import { fresh, watchErrors } from './helpers.mjs';

// account.html?section=pets: next task beside the name, urgent ones stand out, order changed on the list itself.
test.describe('my pets', () => {
  let errors;
  test.afterEach(() => { expect(errors).toEqual([]); });
  const open = async (page) => {
    errors = watchErrors(page);
    await page.goto('account.html?section=pets');
    await expect(page.locator('#acc-pets')).toContainText('Còn 6 ngày');
  };
  const names = (page) => page.locator('#acc-pets .pet-row__who strong').allTextContents();

  test('the next task sits near the name and only the urgent one is highlighted', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await fresh(page, { login: true });
    await open(page);
    const row = page.locator('#acc-pets .pet-row').first();
    const who = await row.locator('.pet-row__who').boundingBox();
    const next = await row.locator('.pet-row__next').boundingBox();
    expect(next.x - who.x).toBeLessThan(420);
    await expect(page.locator('#acc-pets .pet-row__next.is-urgent')).toHaveCount(1);
    await expect(row.locator('.pet-row__next')).toHaveClass(/is-urgent/);
    await expect(row.locator('.pet-row__chev')).toBeVisible();
  });

  test('sort with the arrow buttons: saved, kept after reload, cancel changes nothing', async ({ page }) => {
    await fresh(page, { login: true });
    await open(page);
    const start = page.getByRole('button', { name: 'Sắp xếp' });
    await start.click();
    await expect(page.locator('#acc-pets')).toBeHidden();
    await page.getByRole('button', { name: 'Đưa Bông lên' }).click();
    await expect(page.getByRole('button', { name: 'Đưa Bông lên' })).toBeFocused();
    await expect(page.locator('#pets-sort-live')).toHaveText('Bông: vị trí 2 / 3.');
    await page.getByRole('button', { name: 'Hủy' }).click();
    expect(await names(page)).toEqual(['Milo', 'Mochi', 'Bông']);
    await expect(start).toBeFocused();

    await start.click();
    await page.getByRole('button', { name: 'Đưa Bông lên' }).click();
    await page.getByRole('button', { name: 'Lưu thứ tự' }).click();
    await expect(start).toBeFocused();
    await expect(page.locator('#acc-pets')).toContainText('Còn 6 ngày');
    expect(await names(page)).toEqual(['Milo', 'Bông', 'Mochi']);
    await page.reload();
    expect(await names(page)).toEqual(['Milo', 'Bông', 'Mochi']);
  });

  test('sort by dragging the handle', async ({ page }) => {
    await fresh(page, { login: true });
    await open(page);
    await page.getByRole('button', { name: 'Sắp xếp' }).click();
    const grips = page.locator('.sort-item__grip');
    const from = await grips.nth(0).boundingBox();
    const to = await grips.nth(2).boundingBox();
    await page.mouse.move(from.x + 5, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + 5, to.y + to.height - 1, { steps: 8 });
    await page.mouse.up();
    await page.getByRole('button', { name: 'Lưu thứ tự' }).click();
    expect(await names(page)).toEqual(['Mochi', 'Bông', 'Milo']);
  });

  test('one pet: nothing to sort; the profile menu no longer has the sort item', async ({ page }) => {
    await fresh(page, { login: true });
    await page.addInitScript(() => localStorage.setItem('mypet_pets_deleted', JSON.stringify(['mochi', 'bong'])));
    await open(page);
    await expect(page.locator('#pets-sort-open')).toBeHidden();
    await page.goto('pet-profile.html?pet=milo');
    await expect(page.locator('#pp-sort-dlg, #pp-sort-item')).toHaveCount(0);
  });

  test('phone: no sideways scroll, sorting included', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await fresh(page, { login: true });
    await page.addInitScript(() => localStorage.setItem('mypet_pet_edits', JSON.stringify({ bong: { name: 'Bartholomewmaximilianus Đệ Nhất Vương' } })));
    await open(page);
    const over = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(await over()).toBe(0);
    await page.getByRole('button', { name: 'Sắp xếp' }).click();
    expect(await over()).toBe(0);
  });
});
