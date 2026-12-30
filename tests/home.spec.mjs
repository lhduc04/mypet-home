// Home page (index.html): guests get the landing (pitch, sample record book and PetID card, lost strip,
// "MyPet còn giúp bạn"); logged-in users keep the older page. Each test starts from empty storage.
import { test, expect } from '@playwright/test';
import { fresh, watchErrors } from './helpers.mjs';
/* global ACCOUNT_PETS, CLINICS -- page globals, read inside page.evaluate */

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

  // Sample record book and PetID card (home-landing.js): always the pristine sample, never the owner's records
  const MILO_ID = 'MP-6FB9E274928FF98F670CFF6AA342BBB8';
  const store = (page, items) => page.addInitScript((kv) => {
    for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, JSON.stringify(v));
  }, items);
  const NEW_PET = {
    id: 'p-abc123', animal: 'dog', name: 'Na', speciesLabel: 'Chó', breed: 'Corgi', sex: 'Đực', birth: '',
    weightKg: null, color: '', marks: '', microchip: '', health: '', petId: `MP-${'A'.repeat(32)}`
  };

  test('sample book on a fresh demo', async ({ page }) => {
    await fresh(page);
    errors = watchErrors(page);
    await page.goto('index.html');
    const book = page.locator('#landing-book');
    await expect(book).toContainText('Sổ của Milo');
    await expect(book).toContainText('Tiêm nhắc lại vắc xin dại');
    await expect(book).toContainText('còn 6 ngày');
    await expect(book.getByRole('link', { name: 'Đặt lịch' })).toHaveAttribute('href', 'vet-booking.html?pet=milo');
    const shots = book.locator('.landing-book__shots li');
    await expect(shots).toHaveCount(3);
    await expect(shots.first()).toContainText('Vắc xin dại');
    await expect(shots.first()).toContainText('thú y xác nhận');
    await expect(book).toContainText('28 kg');
    await expect(book.locator('svg[role=img]')).toHaveAttribute('aria-label', 'Cân nặng tăng từ 24,5 kg lên 28 kg trong 6 tháng');
    await expect(page.locator('#landing-label')).toHaveText('Ví dụ: hồ sơ của Milo');
  });

  test('book ignores the owner\'s saved records', async ({ page }) => {
    await fresh(page);
    await store(page, { mypet_pet_records: { milo: { done: { 1: true }, weights: [{ id: 'w1', date: '2026-12-29', kg: 30 }] } } });
    errors = watchErrors(page);
    await page.goto('index.html');
    await expect(page.locator('#landing-book')).toContainText('Tiêm nhắc lại vắc xin dại');
    await expect(page.locator('#landing-book')).toContainText('28 kg');
  });

  test('card shows the pet and a QR for its lookup link', async ({ page }) => {
    await fresh(page);
    errors = watchErrors(page);
    await page.goto('index.html');
    const card = page.locator('#landing-card');
    await expect(card).toContainText('Milo');
    await expect(card).toContainText(MILO_ID);
    await expect(page.locator('#landing-qr svg[role=img]')).toHaveAttribute('aria-label', 'Mã QR tra cứu PetID của Milo');
    const want = await page.evaluate((id) => new URL(`petid-lookup.html?code=${id}`, location.href).href, MILO_ID);
    await expect(card).toHaveAttribute('data-url', want);
  });

  test('Milo deleted: the next sample pet takes its place', async ({ page }) => {
    await fresh(page);
    await store(page, { mypet_pets_deleted: ['milo'] });
    errors = watchErrors(page);
    await page.goto('index.html');
    await expect(page.locator('#landing-book')).toContainText('Sổ của Mochi');
  });

  test('pet without a sample: card only', async ({ page }) => {
    await fresh(page);
    await store(page, { mypet_pets_deleted: ['milo', 'mochi', 'bong'], mypet_pets_created: [NEW_PET] });
    errors = watchErrors(page);
    await page.goto('index.html');
    expect(await page.evaluate(() => ACCOUNT_PETS.map((p) => p.id))).toEqual(['p-abc123']);   // setup check
    await expect(page.locator('#landing-book')).toBeHidden();
    await expect(page.locator('#landing-card')).toBeVisible();
    await expect(page.locator('#landing-card')).toContainText('Na');
  });

  test('no pet at all: the sample panel hides', async ({ page }) => {
    await fresh(page);
    await store(page, { mypet_pets_deleted: ['milo', 'mochi', 'bong'] });
    errors = watchErrors(page);
    await page.goto('index.html');
    await expect(page.locator('#landing-stage')).toBeHidden();
    await expect(page.locator('h1:visible')).toHaveCount(1);
  });

  test('QR library blocked: no QR, the rest still works', async ({ page }) => {
    await fresh(page);
    await page.route('**/qrcode-generator@*/**', (r) => r.abort());
    errors = watchErrors(page);
    await page.goto('index.html');
    await expect(page.locator('#landing-qr')).toBeHidden();
    await expect(page.locator('#landing-card')).toBeVisible();
    await expect(page.locator('#landing-book')).toContainText('Sổ của Milo');
  });

  test('clinic count comes from the data', async ({ page }) => {
    await fresh(page);
    errors = watchErrors(page);
    await page.goto('index.html');
    const n = await page.evaluate(() => CLINICS.length);
    await expect(page.locator('#more-vets-count')).toHaveText(String(n));
  });
});
