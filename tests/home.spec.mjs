// Home page (index.html): guests get the landing (pitch, sample record book and PetID card, lost strip,
// "MyPet còn giúp bạn"); logged-in users get the owner home (greeting, pet cards, shortcuts, lost near them). Each test starts from empty storage.
import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { fresh, watchErrors } from './helpers.mjs';
/* global UIPrefs -- prefs.js is a plain script, so its names are global in the page */

const NEW = ['#home-landing', '#home-lost-strip', '#home-more'];
const OLD = ['#home-tasks', '#home-owner', '#mine'];   // owner sections, hidden for guests
const GONE = ['#home-hero', '#home-how', '#home-dash', '#vets', '#blog', '#home-tune', '[data-home-block]'];   // removed with the owner home

test.describe('home', () => {
  let errors;
  test.afterEach(() => expect(errors, 'script errors').toEqual([]));

  test('logged out: new sections shown, old ones hidden', async ({ page }) => {
    await fresh(page);
    errors = watchErrors(page);
    await page.goto('index.html');
    for (const s of NEW) await expect(page.locator(s)).toBeVisible();
    for (const s of OLD) await expect(page.locator(s)).toBeHidden();
    // The logged-in sections keep their own h1 in the markup, hidden: only one heading may show
    await expect(page.locator('h1:visible')).toHaveCount(1);
    await expect(page.locator('h1:visible')).toHaveText('Sổ hồ sơ và thẻ định danh cho thú cưng');
  });

  test('logged in: greeting, one card per pet with its next task', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('index.html');
    for (const s of GONE) await expect(page.locator(s)).toHaveCount(0);
    for (const s of NEW) await expect(page.locator(s)).toBeHidden();
    await expect(page.locator('h1:visible')).toHaveCount(1);
    await expect(page.locator('h1:visible')).toHaveText(/^Chào /);
    const cards = page.locator('#mine li.owner-pet');
    await expect(cards).toHaveCount(3);
    const milo = page.locator('#mine [data-pet="milo"]');
    await expect(milo.locator('.owner-pet__task')).toHaveClass(/is-urgent/);
    await expect(milo.locator('.owner-pet__task')).toContainText('Tiêm nhắc lại vắc xin dại');
    await expect(milo.getByRole('link', { name: 'Đặt lịch →' })).toHaveAttribute('href', 'vet-booking.html?pet=milo');
    await expect(page.locator('#mine [data-pet="mochi"]').getByRole('link', { name: 'Xem →' })).toHaveAttribute('href', 'pet-profile.html?pet=mochi');
    await expect(milo.getByRole('link', { name: 'Thẻ PetID' })).toHaveAttribute('href', 'pet-profile.html?pet=milo&card=1');
    await expect(milo.getByRole('link', { name: 'Milo', exact: true })).toHaveAttribute('href', 'pet-profile.html?pet=milo');
    await expect(milo).not.toContainText('MP-');   // the code is in the profile and on the PetID card
    expect((await milo.boundingBox()).height).toBeLessThan(180);
    await expect(page.locator('#mine')).toHaveAttribute('aria-busy', 'false');
  });

  test('pets: a click on the empty part of a card opens the profile; its own links still win', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('index.html');
    const milo = page.locator('#mine [data-pet="milo"]');
    await expect(milo).toBeVisible();
    await milo.locator('.owner-pet__sub').click({ force: true });   // the name's link covers the card
    await expect(page).toHaveURL(/pet-profile\.html\?pet=milo$/);
    await page.goBack();
    await milo.getByRole('link', { name: 'Đặt lịch →' }).click();
    await expect(page).toHaveURL(/vet-booking\.html\?pet=milo$/);
    await page.goBack();
    await milo.getByRole('link', { name: 'Thẻ PetID' }).click();
    await expect(page.locator('#pp-petcard')).toBeVisible();
  });

  test('pets: no task, markup in names, more than 6 pets', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('index.html');
    await page.evaluate(async () => {
      const { ACCOUNT_PETS } = await import('/assets/js/data/data.js');
      const { loadPets } = await import('/assets/js/pages/home.js');
      for (let i = 0; i < 4; i++) ACCOUNT_PETS.push({ ...ACCOUNT_PETS[0], id: `t${i}`, name: i ? `Bé ${i}` : '<b>Bơ & Na</b>', petId: `MP-${'A'.repeat(31)}${i}` });
      return loadPets();
    });
    await expect(page.locator('#mine li.owner-pet')).toHaveCount(6);   // the 7th pet (t3) is behind "Xem tất cả"
    await expect(page.locator('#mine [data-pet="t3"]')).toHaveCount(0);
    const t0 = page.locator('#mine [data-pet="t0"]');
    await expect(t0.locator('h3')).toHaveText('<b>Bơ & Na</b>');
    await expect(t0).toContainText('Chưa có lịch nhắc');
    await expect(t0.locator('.owner-pet__task')).toHaveCount(0);   // one plain line, no box
    await expect(t0.getByRole('link', { name: 'Thêm', exact: true })).toHaveAttribute('href', 'pet-profile.html?pet=t0');
    await expect(page.getByRole('link', { name: 'Xem tất cả (7) →' })).toHaveAttribute('href', 'account.html?section=pets');
  });

  test('pets: no pets → first-profile panel', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('index.html');
    await page.evaluate(async () => {
      const { ACCOUNT_PETS } = await import('/assets/js/data/data.js');
      const { loadPets } = await import('/assets/js/pages/home.js');
      ACCOUNT_PETS.length = 0; return loadPets();
    });
    await expect(page.locator('#mine').getByRole('link', { name: 'Tạo hồ sơ đầu tiên cho bé' })).toHaveAttribute('href', 'add-pet.html');
    await expect(page.locator('#mine li.owner-pet')).toHaveCount(0);
  });

  test('pets: adapter fails → panel error, Thử lại recovers', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('index.html');
    await page.evaluate(async () => {
      const { PetData } = await import('/assets/js/data/pet-data.js');
      const { loadPets } = await import('/assets/js/pages/home.js');
      window.__next = PetData.nextTasks; PetData.nextTasks = () => Promise.reject(new Error('x')); return loadPets();
    });
    await expect(page.locator('#mine')).toContainText('Chưa tải được thú cưng.');
    await page.evaluate(async () => {
      const { PetData } = await import('/assets/js/data/pet-data.js');
      PetData.nextTasks = window.__next;
    });
    await page.locator('#mine').getByRole('button', { name: 'Thử lại' }).click();
    await expect(page.locator('#mine li.owner-pet')).toHaveCount(3);
  });

  test('profile ?card=1 opens the PetID card', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('pet-profile.html?pet=milo&card=1');
    await expect(page.locator('#pp-petcard')).toBeVisible();
    await expect(page.locator('#pp-petcard-title')).toHaveText('Thẻ PetID · Milo');
    expect(new URL(page.url()).searchParams.has('card')).toBe(false);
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

  // The whole home page uses the site font: no font of its own, no second Google Fonts stylesheet
  for (const [who, login, sels] of [
    ['guest', false, ['#home-landing h1', '#home-landing p', '.landing-book__title', '.landing-card__brand', '#home-lost-strip h2', '#home-more a']],
    ['owner', true, ['#owner-title', '#h-mine', '.owner-pet__name', '.owner-pet__task', '#home-quick .task', '#h-lost', '.owner-lost__what', '#home-lost .btn']],
  ]) {
    test(`${who} home uses the same font as the header`, async ({ page }) => {
      await fresh(page, { login });
      errors = watchErrors(page);
      await page.goto('index.html');
      if (login) await page.evaluate(async () => {
        const { loadLost } = await import('/assets/js/pages/home.js');
        return loadLost();
      });
      const font = (sel) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).fontFamily);
      const header = await font('#site-header');
      expect(header).toContain('Inter');
      for (const sel of sels) expect(await font(sel), sel).toBe(header);
      await expect(page.locator('link[href*="fonts.googleapis.com/css2"]')).toHaveCount(1);
    });
  }

  // Sample record book and PetID card (home-landing.js): the landing's own sample pet (LANDING_PET, data.js),
  // never one of the account's pets, so it looks the same in every demo browser
  const CAT_ID = 'MP-3C7A91E05B4D2F86A1C0E9B7D4F25A63';
  const CAT = 'Tequila Sunset';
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
    expect(await page.evaluate(async () => {
      const { ACCOUNT_PETS, LANDING_PET } = await import('/assets/js/data/data.js');
      return ACCOUNT_PETS.some((p) => p.id === LANDING_PET.id);
    })).toBe(false);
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
    await expect(page.locator('#home-owner')).toBeHidden({ timeout: 3000 });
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
    const n = await page.evaluate(async () => {
      const { CLINICS } = await import('/assets/js/data/data.js');
      return CLINICS.length;
    });
    await expect(page.locator('#more-vets-count')).toHaveText(String(n));
  });

  // Logged-in home: greeting, one card per pet with its next task, shortcuts, lost posts near the owner
  test('nextTask carries the care event kind', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('index.html');
    const all = await page.evaluate(async () => {
      const { PetData } = await import('/assets/js/data/pet-data.js');
      return PetData.nextTasks();
    });
    expect(all.milo).toMatchObject({ title: 'Tiêm nhắc lại vắc xin dại', kind: 'vaccine' });
    expect(all.mochi.kind).toBe('deworm');
  });

  // Su (Kim Mã, 30 hours old) is older than Bơ and the found cat, so it only comes first through the ward sort
  test('LostNear: the owner\'s ward first, then newest, open posts only', async ({ page }) => {
    await fresh(page, { login: true });
    await store(page, { mypet_owner: { ownerName: 'Nguyễn Văn An', ownerProvince: 'Hà Nội', ownerWard: 'Phường Kim Mã' } });
    errors = watchErrors(page);
    await page.goto('index.html');
    const posts = await page.evaluate(async () => {
      const { LostNear } = await import('/assets/js/data/lost-data.js');
      return LostNear.list({ limit: 3 });
    });
    expect(posts.map((p) => p.id)).toEqual([3, 1, 2]);
    const all = await page.evaluate(async () => {
      const { LostNear } = await import('/assets/js/data/lost-data.js');
      return LostNear.list({ limit: 50 });
    });
    expect(all.every((p) => p.status === 'lost' || p.status === 'found')).toBe(true);
  });

  test('LostNear: no province = near is ignored, newest open posts', async ({ page }) => {
    await fresh(page, { login: true });
    await store(page, { mypet_owner: { ownerName: 'An', ownerWard: 'Phường Kim Mã' } });
    errors = watchErrors(page);
    await page.goto('index.html');
    const posts = await page.evaluate(async () => {
      const { LostNear } = await import('/assets/js/data/lost-data.js');
      return LostNear.list({ limit: 3 });
    });
    expect(posts.map((p) => p.id)).toEqual([1, 2, 3]);
  });
  test('lost band: 3 rows near the owner, loads when scrolled to', async ({ page }) => {
    await fresh(page, { login: true });
    await store(page, { mypet_owner: { ownerName: 'An', ownerProvince: 'Hà Nội', ownerWard: 'Phường Kim Mã' } });
    errors = watchErrors(page);
    await page.goto('index.html');
    const band = page.locator('#home-lost');
    await expect(band.getByRole('link', { name: 'Báo mất thú cưng' })).toHaveAttribute('href', 'lost-report.html');
    await expect(band.getByRole('link', { name: 'Tôi nhặt được thú cưng' })).toHaveAttribute('href', 'found-report.html');
    await expect(band.getByRole('link', { name: 'Xem tất cả tin thất lạc →' })).toHaveAttribute('href', 'lost.html');
    await band.scrollIntoViewIfNeeded();
    const rows = page.locator('#lost-near li');
    await expect(rows).toHaveCount(3);
    await expect(rows.first()).toContainText('Kim Mã');
    await expect(rows.first().getByRole('link')).toHaveAttribute('href', /^lost-detail\.html\?id=/);
    await expect(band).not.toContainText('Bạn chưa có địa chỉ');
    await expect(page.locator('#lost-near')).toHaveAttribute('aria-busy', 'false');
  });

  test('lost band: no address note, error + Thử lại', async ({ page }) => {
    await fresh(page, { login: true });
    await store(page, { mypet_owner: { ownerName: 'An' } });
    errors = watchErrors(page);
    await page.goto('index.html');
    await page.locator('#home-lost').scrollIntoViewIfNeeded();
    await expect(page.locator('#home-lost')).toContainText('Bạn chưa có địa chỉ');
    await expect(page.locator('#home-lost').getByRole('link', { name: 'Tài khoản' })).toHaveAttribute('href', 'account.html#acc-address');
    await page.evaluate(async () => {
      const { LostNear } = await import('/assets/js/data/lost-data.js');
      const { loadLost } = await import('/assets/js/pages/home.js');
      window.__lost = LostNear.list; LostNear.list = () => Promise.reject(new Error('x')); return loadLost();
    });
    await expect(page.locator('#home-lost')).toContainText('Chưa tải được tin.');
    await page.evaluate(async () => {
      const { LostNear } = await import('/assets/js/data/lost-data.js');
      LostNear.list = window.__lost;
    });
    await page.locator('#home-lost').getByRole('button', { name: 'Thử lại' }).click();
    await expect(page.locator('#lost-near li')).toHaveCount(3);
  });

  test('lost band: none near → empty text', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('index.html');
    await page.evaluate(async () => {
      const { LostNear } = await import('/assets/js/data/lost-data.js');
      const { loadLost } = await import('/assets/js/pages/home.js');
      LostNear.list = () => Promise.resolve([]); return loadLost();
    });
    await expect(page.locator('#home-lost')).toContainText('Chưa có tin nào quanh bạn.');
    await expect(page.locator('#lost-near li')).toHaveCount(0);
  });

  test('settings: only shortcuts; old saved home blocks are ignored', async ({ page }) => {
    await fresh(page, { login: true });
    await store(page, { mypet_ui: { homeOrder: ['articles', 'lost'], homeHidden: ['lost'], theme: 'dark' } });
    errors = watchErrors(page);
    await page.goto('account.html?section=settings#home-settings');
    await expect(page.locator('#home-settings')).toBeVisible();
    await expect(page.locator('#home-blocks')).toHaveCount(0);
    await expect(page.locator('#sc-list input:checked')).toHaveCount(4);
    const p = await page.evaluate(() => UIPrefs.get());
    expect(p.homeOrder).toBeUndefined();
    expect(p.homeHidden).toBeUndefined();
    expect(p.theme).toBe('dark');
    await page.goto('index.html');
    await expect(page.locator('#home-lost')).toBeVisible();
  });

  test('settings: the switch hides the shortcuts and nothing else', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('account.html?section=settings#home-settings');
    const box = page.getByRole('checkbox', { name: 'Hiện lối tắt trên trang chủ' });
    await expect(box).toBeChecked();
    await box.uncheck();
    await page.goto('index.html');
    await expect(page.locator('#home-tasks')).toBeHidden();
    await expect(page.locator('#mine li.owner-pet')).toHaveCount(3);
    await expect(page.locator('#home-lost')).toBeVisible();
    await page.goto('account.html?section=settings#home-settings');
    await expect(box).not.toBeChecked();   // the choice survives a reload
  });

  for (const theme of ['light', 'dark']) {
    for (const width of [390, 1888]) {
      test(`owner page at ${width}px, ${theme}: axe clean, no horizontal scroll`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await fresh(page, { login: true });
        await store(page, { mypet_ui: { theme } });
        errors = watchErrors(page);
        await page.goto('index.html', { waitUntil: 'load' });
        await expect(page.locator('#mine li.owner-pet')).toHaveCount(3);
        await page.locator('#home-lost').scrollIntoViewIfNeeded();
        await expect(page.locator('#lost-near a').first()).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        const w = await page.locator('#home-pets .landing__wrap').evaluate((el) => el.getBoundingClientRect().width);
        expect(w).toBeLessThanOrEqual(1240);
        await page.evaluate(() => scrollTo(0, 0));   // scrolled, the sticky header covers part of a shortcut and axe calls it too small
        await page.waitForTimeout(150);
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
      });
    }
  }

  for (const width of [390, 1440]) {
    test(`owner page at ${width}px: lost rows line up`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await fresh(page, { login: true });
      errors = watchErrors(page);
      await page.goto('index.html');
      await page.locator('#home-lost').scrollIntoViewIfNeeded();
      const texts = page.locator('#lost-near .owner-lost__what');
      await expect(texts).toHaveCount(3);
      await expect(page.locator('#lost-near')).toContainText('Nhặt được');   // both badge lengths are on screen
      const xs = await texts.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().left)));
      expect(new Set(xs).size).toBe(1);
    });
  }

  test('the no-address link opens the account page at the address card', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('index.html');
    await page.locator('#home-lost').scrollIntoViewIfNeeded();
    await page.locator('#home-lost').getByRole('link', { name: 'Tài khoản' }).click();
    await expect(page.getByRole('heading', { name: 'Địa chỉ', exact: true })).toBeInViewport();
  });

  test('a card that cannot be drawn shows the error, never endless placeholders; the lost band still works', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('index.html');
    await page.evaluate(async () => {
      const { PetData } = await import('/assets/js/data/pet-data.js');
      const { loadPets } = await import('/assets/js/pages/home.js');
      PetData.nextTasks = () => Promise.resolve(null); return loadPets().catch(() => {});
    });
    await expect(page.locator('#mine')).toContainText('Chưa tải được thú cưng.');
    await expect(page.locator('#mine .owner-skel')).toHaveCount(0);
    await page.evaluate(async () => {
      const { loadLost } = await import('/assets/js/pages/home.js');
      return loadLost();
    });
    await expect(page.locator('#lost-near li a')).toHaveCount(3);
  });

  test('keyboard: Thử lại keeps focus in its block, lost rows show their whole focus ring', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('index.html');
    await page.evaluate(async () => {
      const { PetData } = await import('/assets/js/data/pet-data.js');
      const { loadPets } = await import('/assets/js/pages/home.js');
      window.__next = PetData.nextTasks; PetData.nextTasks = () => Promise.reject(new Error('x')); return loadPets();
    });
    const retry = page.locator('#mine').getByRole('button', { name: 'Thử lại' });
    await retry.press('Enter');
    await expect(retry).toBeFocused();   // failed again: ready for another try
    await page.evaluate(async () => {
      const { PetData } = await import('/assets/js/data/pet-data.js');
      PetData.nextTasks = window.__next;
    });
    await retry.press('Enter');
    await expect(page.locator('#h-mine')).toBeFocused();
    await page.evaluate(async () => {
      const { loadLost } = await import('/assets/js/pages/home.js');
      return loadLost();
    });
    await page.locator('#home-lost').getByRole('link', { name: 'Tôi nhặt được thú cưng' }).focus();
    await page.keyboard.press('Tab');
    const row = page.locator('#lost-near a').first();
    await expect(row).toBeFocused();
    expect(await row.evaluate((el) => getComputedStyle(el).outlineOffset)).toBe('-3px');   // the list clips anything outside
  });
});
