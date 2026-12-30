// Home page (index.html): guests get the landing (pitch, sample record book and PetID card, lost strip,
// "MyPet còn giúp bạn"); logged-in users keep the older page. Each test starts from empty storage.
import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { fresh, watchErrors } from './helpers.mjs';
/* global ACCOUNT_PETS, CLINICS, LANDING_PET, LostNear, PetData -- page globals, read inside page.evaluate */

const NEW = ['#home-landing', '#home-lost-strip', '#home-more'];
const OLD = ['#home-hero', '#home-tasks', '#home-how'];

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

  // Sample record book and PetID card (home-landing.js): the landing's own sample pet (LANDING_PET, data.js),
  // never one of the account's pets, so it looks the same in every demo browser
  const CAT_ID = 'MP-3C7A91E05B4D2F86A1C0E9B7D4F25A63';
  const CAT = 'Raphaël Ambrosius Costeau';
  const store = (page, items) => page.addInitScript((kv) => {
    for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, JSON.stringify(v));
  }, items);

  test('sample book shows the landing cat', async ({ page }) => {
    await fresh(page);
    errors = watchErrors(page);
    await page.goto('index.html');
    const book = page.locator('#landing-book');
    await expect(book.locator('h2')).toHaveText(`Sổ của ${CAT}`);
    await expect(book).toContainText('Anh lông ngắn · Đực · 3 tuổi');
    await expect(book).toContainText('Khám sức khỏe định kỳ');
    await expect(book).toContainText('còn 5 ngày');
    await expect(book.getByRole('link', { name: 'Đặt lịch' })).toHaveAttribute('href', 'vets.html');
    const shots = book.locator('.landing-book__shots li');
    await expect(shots).toHaveCount(3);
    await expect(shots.first()).toContainText('Vắc xin dại');
    await expect(shots.first()).toContainText('thú y xác nhận');
    await expect(book).toContainText('5,4 kg');
    await expect(book.locator('svg[role=img]')).toHaveAttribute('aria-label', 'Cân nặng tăng từ 4,6 kg lên 5,4 kg trong 6 tháng');
    await expect(page.locator('#landing-label')).toHaveText(`Ví dụ: hồ sơ của ${CAT}`);
    await expect(book.locator('.pet-pic img')).toHaveAttribute('src', 'assets/images/pets/cat-orange.jpg');
  });

  test('the landing cat is not one of the account\'s pets, and deleting every pet changes nothing', async ({ page }) => {
    await fresh(page);
    await store(page, { mypet_pets_deleted: ['milo', 'mochi', 'bong'] });
    errors = watchErrors(page);
    await page.goto('index.html');
    expect(await page.evaluate(() => ACCOUNT_PETS.some((p) => p.id === LANDING_PET.id))).toBe(false);
    await expect(page.locator('#landing-book h2')).toHaveText(`Sổ của ${CAT}`);
  });

  test('card shows the cat and a QR for its lookup link', async ({ page }) => {
    await fresh(page);
    errors = watchErrors(page);
    await page.goto('index.html');
    const card = page.locator('#landing-card');
    await expect(card).toContainText(CAT);
    await expect(card).toContainText('MP-3C7A…5A63');
    await expect(page.locator('#landing-qr svg[role=img]')).toHaveAttribute('aria-label', `Mã QR tra cứu PetID của ${CAT}`);
    const want = await page.evaluate((id) => new URL(`petid-lookup.html?code=${id}`, location.href).href, CAT_ID);
    await expect(card).toHaveAttribute('data-url', want);
  });

  test('scanning the sample QR finds the cat on the lookup page', async ({ page }) => {
    await fresh(page);
    errors = watchErrors(page);
    await page.goto(`petid-lookup.html?code=${CAT_ID}`);
    await expect(page.locator('main')).toContainText(CAT);
    await expect(page.locator('main')).toContainText('Ba Đình, Hà Nội');
    await expect(page.locator('main')).not.toContainText('Không tìm thấy');
  });

  test('at 1440px: reminder action under its title, wider card beside the book', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await fresh(page);
    errors = watchErrors(page);
    await page.goto('index.html');
    const box = (sel) => page.locator(sel).boundingBox();
    const title = await box('.landing-book__due b');
    const act = await box('.landing-book__due .landing-book__act');
    expect(act.y).toBeGreaterThanOrEqual(title.y + title.height);   // the title keeps the full width
    const book = await box('#landing-book');
    const card = await box('#landing-card');
    expect(card.width).toBeGreaterThanOrEqual(230);
    expect(card.x).toBeGreaterThanOrEqual(book.x + book.width);   // still side by side
  });

  test('QR library blocked: no QR, the rest still works', async ({ page }) => {
    await fresh(page);
    await page.route('**/qrcode-generator@*/**', (r) => r.abort());
    errors = watchErrors(page);
    await page.goto('index.html');
    await expect(page.locator('#landing-qr')).toBeHidden();
    await expect(page.locator('#landing-card')).toBeVisible();
    await expect(page.locator('#landing-book h2')).toHaveText(`Sổ của ${CAT}`);
  });

  test('slow QR library: the page splits at once, the QR comes when the library does', async ({ page }) => {
    await fresh(page);
    let release;
    const held = new Promise((r) => { release = r; });
    await page.route('**/qrcode-generator@*/**', async (r) => { await held; await r.continue(); });
    errors = watchErrors(page);
    await page.goto('index.html', { waitUntil: 'commit' });
    await expect(page.locator('#home-hero')).toBeHidden({ timeout: 3000 });
    await expect(page.locator('#landing-book h2')).toHaveText(`Sổ của ${CAT}`, { timeout: 3000 });
    release();
    await expect(page.locator('#landing-qr svg[role=img]')).toBeVisible();
  });

  // The card shows the short PetID (shortPetId, util.js) on one line; the full code stays in the title
  for (const width of [390, 1440]) {
    test(`at ${width}px the card shows the short PetID on one line`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await fresh(page);
      errors = watchErrors(page);
      await page.goto('index.html');
      const code = page.locator('.landing-card__code');
      await expect(code).toHaveText('MP-3C7A…5A63');
      await expect(code).toHaveAttribute('title', CAT_ID);
      await expect(page.locator('.landing-card__who .landing-card__sub + .landing-card__code')).toHaveCount(1);   // right under the name
      const lineH = await code.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight) || el.getClientRects()[0].height);
      expect((await code.boundingBox()).height).toBeLessThan(lineH * 1.5);
    });
  }

  for (const width of [390, 1888]) {
    test(`no horizontal scroll at ${width}px, content capped at 1240px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await fresh(page);
      errors = watchErrors(page);
      await page.goto('index.html');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const w = await page.locator('#home-landing .landing__wrap').evaluate((el) => el.getBoundingClientRect().width);
      expect(w).toBeLessThanOrEqual(1240);
    });
  }

  test('axe clean in dark theme', async ({ page }) => {
    await fresh(page);
    await store(page, { mypet_ui: { theme: 'dark' } });
    errors = watchErrors(page);
    await page.goto('index.html', { waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.waitForTimeout(150);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  });

  test('clinic count comes from the data', async ({ page }) => {
    await fresh(page);
    errors = watchErrors(page);
    await page.goto('index.html');
    const n = await page.evaluate(() => CLINICS.length);
    await expect(page.locator('#more-vets-count')).toHaveText(String(n));
  });

  // Logged-in home: greeting, one card per pet with its next task, shortcuts, lost posts near the owner
  test('nextTask carries the care event kind', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('index.html');
    const all = await page.evaluate(() => PetData.nextTasks());
    expect(all.milo).toMatchObject({ title: 'Tiêm nhắc lại vắc xin dại', kind: 'vaccine' });
    expect(all.mochi.kind).toBe('deworm');
  });

  test('LostNear: the owner\'s ward first, at most 3, open posts only', async ({ page }) => {
    await fresh(page, { login: true });
    await store(page, { mypet_owner: { ownerName: 'Nguyễn Văn An', ownerProvince: 'Hà Nội', ownerWard: 'Phường Cầu Giấy' } });
    errors = watchErrors(page);
    await page.goto('index.html');
    const r = await page.evaluate(() => LostNear.list({ limit: 3 }));
    expect(r.near).toBe(true);
    expect(r.posts).toHaveLength(3);
    expect(r.posts[0].area).toContain('Cầu Giấy');
    expect(r.posts.every((p) => p.status === 'lost' || p.status === 'found')).toBe(true);
  });

  test('LostNear: no address = newest open posts, near false', async ({ page }) => {
    await fresh(page, { login: true });
    await store(page, { mypet_owner: { ownerName: 'An' } });
    errors = watchErrors(page);
    await page.goto('index.html');
    const r = await page.evaluate(() => LostNear.list({ limit: 3 }));
    expect(r.near).toBe(false);
    expect(r.posts).toHaveLength(3);
    const at = r.posts.map((p) => new Date(p.at).getTime());
    expect(at).toEqual([...at].sort((a, b) => b - a));
  });
});
