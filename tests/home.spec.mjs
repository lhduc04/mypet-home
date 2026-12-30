// Home page (index.html): guests get the landing (pitch, sample record book and PetID card, lost strip,
// "MyPet còn giúp bạn"); logged-in users keep the older page. Each test starts from empty storage.
import { test, expect } from '@playwright/test';
import { fresh, watchErrors } from './helpers.mjs';

const NEW = ['#home-landing', '#home-lost-strip', '#home-more'];
const OLD = ['#home-hero', '#home-tasks', '#home-how', '#home-join'];

test.describe('home', () => {
  let errors;
  test.afterEach(() => expect(errors, 'script errors').toEqual([]));

  test('logged out: new sections shown, old ones hidden', async ({ page }) => {
    await fresh(page);
    errors = watchErrors(page);
    await page.goto('index.html');
    for (const s of NEW) await expect(page.locator(s)).toBeVisible();
    for (const s of OLD) await expect(page.locator(s)).toBeHidden();
    for (const block of await page.locator('[data-home-block]').all()) await expect(block).toBeHidden();
    // The logged-in sections keep their own h1 in the markup, hidden: only one heading may show
    await expect(page.locator('h1:visible')).toHaveCount(1);
    await expect(page.locator('h1:visible')).toHaveText('Sổ hồ sơ và thẻ định danh cho thú cưng');
  });

  test('logged in: the older page, new sections hidden', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('index.html');
    for (const s of NEW) await expect(page.locator(s)).toBeHidden();
    await expect(page.locator('#home-hero')).toBeVisible();
    await expect(page.locator('#home-tasks')).toBeVisible();
    await expect(page.locator('#home-tune')).toBeVisible();
  });

  test('guest links go to the right pages', async ({ page }) => {
    await fresh(page);
    errors = watchErrors(page);
    await page.goto('index.html');
    const link = (scope, name) => page.locator(scope).getByRole('link', { name, exact: true });
    await expect(link('#home-landing', 'Tạo hồ sơ miễn phí')).toHaveAttribute('href', 'add-pet.html');
    await expect(link('#home-landing', 'Tra cứu PetID')).toHaveAttribute('href', 'petid-lookup.html');
    await expect(link('#home-lost-strip', 'Báo mất thú cưng')).toHaveAttribute('href', 'lost-report.html');
    await expect(link('#home-lost-strip', 'Tôi nhặt được thú cưng')).toHaveAttribute('href', 'found-report.html');
    const more = await page.locator('#home-more a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(more).toEqual(['vets.html', 'adopt.html', 'petshop.html', 'knowledge.html']);
  });

  test('new fonts only on the landing, header keeps Inter', async ({ page }) => {
    await fresh(page);
    errors = watchErrors(page);
    await page.goto('index.html');
    const font = (sel) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).fontFamily);
    expect(await font('#home-landing h1')).toMatch(/^"?Bricolage Grotesque/);
    expect(await font('#home-landing p')).toMatch(/^"?Be Vietnam Pro/);
    expect(await font('#site-header')).toContain('Inter');
  });
});
