// Header search panel (assets/js/core/layout.js) and the next-page prefetch rules.
// The clinic list (clinic-data.js, the biggest data file) is fetched when the search box gets focus, not with the page.
import { test, expect } from './helpers.mjs';

const clinicFile = (page) => {
  const seen = [];
  page.on('request', (r) => { if (r.url().includes('/clinic-data.js')) seen.push(r.url()); });
  return seen;
};

test('about page: no clinic list until the search box is used, then clinics show up', async ({ page }) => {
  const seen = clinicFile(page);
  await page.goto('about.html');
  await expect(page.locator('#search-input')).toBeVisible();
  await page.waitForLoadState('load');
  expect(seen).toHaveLength(0);
  await page.locator('#search-input').fill('PetHealth Cầu Giấy');
  const group = page.getByRole('group', { name: 'Cơ sở thú y' });
  await expect(group.getByRole('option', { name: /Bệnh viện thú y PetHealth Cầu Giấy/ })).toBeVisible();
  expect(seen.length).toBeGreaterThan(0);
});

test('search: a clinic list that cannot load leaves the rest of the panel working', async ({ page }) => {
  await page.route('**/clinic-data.js', (r) => r.abort());
  await page.goto('about.html');
  await page.locator('#search-input').fill('pet shop');
  await expect(page.getByRole('group', { name: 'Dịch vụ' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Cơ sở thú y' })).toHaveCount(0);
});

test('pages ask the browser to prefetch same-site links on hover', async ({ page }) => {
  await page.goto('about.html');
  const rules = await page.locator('script[type="speculationrules"]').textContent();
  const json = JSON.parse(rules);
  expect(json.prefetch[0].eagerness).toBe('moderate');
});
