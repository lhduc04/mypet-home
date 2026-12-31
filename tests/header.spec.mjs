// The header at 900px and below: two rows and a menu dialog (assets/js/core/layout.js).
import { test, expect } from '@playwright/test';
import { fresh, watchErrors } from './helpers.mjs';

const open = async (page, url, { width = 390, login = true } = {}) => {
  await page.setViewportSize({ width, height: 844 });
  await fresh(page, { login });
  const errors = watchErrors(page);
  await page.goto(url);
  await expect(page.locator('#btn-menu')).toBeAttached();
  return errors;
};
const menu = (page) => page.getByRole('dialog', { name: 'Menu' });

test('phone: the menu opens, marks the section, closes and gives the focus back', async ({ page }) => {
  const errors = await open(page, 'vets.html');
  await expect(page.locator('.main-nav')).toBeHidden();
  const btn = page.getByRole('button', { name: 'Menu', exact: true });
  await btn.click();
  await expect(menu(page).locator('summary', { hasText: 'Thú y' })).toHaveAttribute('aria-current', 'true');
  await expect(menu(page).getByRole('link', { name: 'Đặt lịch khám' })).toBeVisible();   // current section starts open
  await expect(menu(page).getByRole('link', { name: 'Tra cứu PetID' })).toBeHidden();
  await menu(page).locator('summary', { hasText: 'PetID' }).click();
  await expect(menu(page).getByRole('link', { name: 'Tra cứu PetID' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu(page)).toBeHidden();
  await expect(btn).toBeFocused();
  await btn.click();
  await page.mouse.click(10, 400);   // the backdrop, left of the panel
  await expect(menu(page)).toBeHidden();
  expect(errors).toEqual([]);
});

test('phone: log out from the menu, then it offers to log in', async ({ page }) => {
  await open(page, 'about.html');
  await page.locator('#btn-menu').click();
  await menu(page).locator('summary', { hasText: 'Tài khoản' }).click();
  await menu(page).getByRole('button', { name: 'Đăng xuất' }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('mypet_session'))).not.toBe('1');
  await page.locator('#btn-menu').click();
  await expect(menu(page).getByRole('link', { name: 'Đăng nhập' })).toBeVisible();
});

test('crossing 900px closes the menu and brings the nav row back', async ({ page }) => {
  await open(page, 'about.html', { width: 900 });
  await page.locator('#btn-menu').click();
  await page.setViewportSize({ width: 901, height: 844 });
  await expect(menu(page)).toBeHidden();
  await expect(page.locator('.main-nav')).toBeVisible();
  await expect(page.locator('#btn-menu')).toBeHidden();
});

// The empty header reserves its height in style.css (#site-header:empty); a wrong number makes the page jump
for (const width of [320, 360, 390, 768, 1100, 1280]) {
  test(`header at ${width}px: reserved height is right, nothing sticks out`, async ({ page }) => {
    await open(page, 'petshop.html', { width });
    const r = await page.evaluate(() => {
      const box = document.querySelector('#site-header');
      const real = box.offsetHeight;
      const probe = document.createElement('div');
      probe.id = 'site-header';
      box.replaceWith(probe);
      const reserved = probe.offsetHeight;
      probe.replaceWith(box);
      return { diff: Math.abs(real - reserved), over: document.documentElement.scrollWidth - innerWidth };
    });
    expect(r.diff).toBeLessThanOrEqual(1);
    expect(r.over).toBeLessThanOrEqual(0);
  });
}
