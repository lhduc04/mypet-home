// Pet profile (pet-profile.html): pet chips, urgent strip, overview, health book.
import { test, expect } from '@playwright/test';
import { fresh, watchErrors, isoIn } from './helpers.mjs';

const REC = 'mypet_pet_records';
const shots = (page, id, vaccines) => page.addInitScript(([key, petId, list]) => {
  if (sessionStorage.getItem('__shots')) return;
  sessionStorage.setItem('__shots', '1');
  localStorage.setItem(key, JSON.stringify({ [petId]: { vaccines: list, weights: [], weightHidden: [], log: [], done: {} } }));
}, [REC, id, vaccines]);
const stored = (page, id) => page.evaluate(([key, petId]) => JSON.parse(localStorage.getItem(key) || '{}')[petId]?.vaccines ?? [], [REC, id]);

test.describe('pet profile', () => {
  let errors;
  test.afterEach(() => { expect(errors).toEqual([]); });
  const open = async (page, query = '?pet=milo') => {
    errors = watchErrors(page);
    await page.goto(`pet-profile.html${query}`);
    await expect(page.locator('.pp-main')).not.toHaveAttribute('aria-busy', 'true');
  };
  const line = (page, name) => page.locator('#hb-board li').filter({ hasText: name });

  test('the chips are the only pet switcher', async ({ page }) => {
    await fresh(page, { login: true });
    await open(page);
    await expect(page.locator('#pp-switch, #pp-pets-dlg, .pp-back')).toHaveCount(0);
    const mochi = page.locator('#pp-rail').getByRole('link', { name: 'Mochi' });
    await mochi.click();
    await expect(page.locator('#pp-name')).toHaveText('Mochi');
    await expect(page).toHaveURL(/pet=mochi$/);
    await expect(mochi).toBeFocused();
    await expect(mochi).toHaveAttribute('aria-current', 'page');
  });

  test('no other pet shows while the page loads', async ({ page }) => {
    await fresh(page, { login: true });
    let release;
    const gate = new Promise((r) => { release = r; });
    await page.route('**/pages/pet-profile.js', async (route) => { await gate; await route.continue(); });
    errors = watchErrors(page);
    await page.goto('pet-profile.html?pet=mochi', { waitUntil: 'commit' });
    await expect(page.locator('.pp-main')).toHaveAttribute('aria-busy', 'true');
    await expect(page.locator('#main')).not.toContainText('Milo');
    release();
    await expect(page.locator('#pp-name')).toHaveText('Mochi');
    await expect(page.locator('#pp-crumb')).toHaveText('Mochi');
    await expect(page.locator('.pp-main')).not.toHaveAttribute('aria-busy', 'true');
  });

  test('the delete part loads on click, and says so when it cannot', async ({ page }) => {
    await fresh(page, { login: true });
    const asked = [];
    page.on('request', (r) => { if (/pet-profile\/delete\.js/.test(r.url())) asked.push(r.url()); });
    await open(page);
    expect(asked).toEqual([]);
    await page.route('**/pet-profile/delete.js', (route) => route.abort());
    await page.locator('#pp-more-btn').click();
    await page.locator('#pp-delete').click();
    await expect(page.getByText('Chưa mở được phần xóa hồ sơ')).toBeVisible();
    expect(asked).toHaveLength(1);
    errors.length = 0;   // the browser logs the aborted request
  });

  test('one pet: no chips row, "Thêm bé" moves to the "⋯" menu', async ({ page }) => {
    await fresh(page, { login: true });
    await page.addInitScript(() => localStorage.setItem('mypet_pets_deleted', JSON.stringify(['mochi', 'bong'])));
    await open(page);
    await expect(page.locator('#pp-name')).toHaveText('Milo');
    await expect(page.locator('#pp-rail')).toBeHidden();
    await page.locator('#pp-more-btn').click();
    await expect(page.locator('#pp-more-menu').getByRole('link', { name: 'Thêm bé' })).toHaveAttribute('href', 'add-pet.html');
  });

  test('phone: no account links row, "Thêm bé" is a round button that fits beside three pets', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await fresh(page, { login: true });
    await open(page);
    await expect(page.locator('.acc-side')).toBeHidden();
    const add = page.locator('#pp-rail').getByRole('link', { name: 'Thêm bé' });
    const box = await add.boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    expect(box.width).toBeLessThanOrEqual(44);
    await page.locator('#pp-more-btn').click();
    await expect(page.locator('#pp-more-menu').getByRole('link', { name: 'Thêm bé' })).toBeHidden();
  });

  test('urgent strip: shows the task due within a week, goes away when ticked, hidden when nothing is urgent', async ({ page }) => {
    await fresh(page, { login: true });
    await open(page);
    const strip = page.locator('#pp-next');
    await expect(strip).toContainText('Tiêm nhắc lại vắc xin dại');
    await expect(strip).toContainText('Còn 6 ngày');
    await expect(strip.getByRole('link', { name: /Đặt lịch/ })).toHaveAttribute('href', 'vet-booking.html?pet=milo');
    await page.locator('#todo-list').getByRole('checkbox', { name: /vắc xin dại/ }).check();
    await expect(strip).toBeHidden();
    await page.locator('#pp-rail').getByRole('link', { name: 'Bông' }).click();
    await expect(page.locator('#pp-name')).toHaveText('Bông');
    await expect(strip).toBeHidden();   // due in 14 days
  });

  test('urgent strip: overdue deworming opens the form with its own type; a reminder leads to the task list', async ({ page }) => {
    await fresh(page, { login: true });
    await shots(page, 'bong', [{ id: 'v1', name: 'Tẩy giun', date: isoIn(-90), next: isoIn(-2), place: '' }]);
    await open(page, '?pet=bong');
    const strip = page.locator('#pp-next');
    await expect(strip).toContainText('Quá hạn 2 ngày');
    await strip.getByRole('button', { name: /Ghi lại/ }).click();
    await expect(page.locator('#pp-rec input[name=type][value=deworming]')).toBeChecked();
    await expect(page.locator('#pp-rec [name=name]')).toHaveValue('Tẩy giun');
    await page.locator('#pp-rec button[type=submit]').click();
    await expect(strip).toBeHidden();

    await page.locator('#t-ov').click();
    await page.locator('[data-remind-new]').click();
    await page.locator('#pp-remind [name=title]').fill('Cho uống thuốc');
    await page.locator('#pm-submit').click();
    await expect(strip).toContainText('Cho uống thuốc');
    await page.locator('#t-docs').click();
    await strip.getByRole('button', { name: /Xem việc/ }).click();
    await expect(page.locator('#t-ov')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#h-todo')).toBeFocused();
  });

  test('a shot logged from the plain form ticks the task it answers; an old one does not', async ({ page }) => {
    await fresh(page, { login: true });
    await open(page);
    const strip = page.locator('#pp-next');
    const log = async (date) => {
      await page.locator('#t-health').click();
      await page.locator('#hb-add').click();
      await page.locator('#pp-rec [name=name]').fill('Vắc xin dại');
      await page.locator('#pp-rec [name=date]').fill(date);
      await page.locator('#pp-rec button[type=submit]').click();
      await expect(page.locator('#pp-rec')).toBeHidden();
    };
    await log(isoIn(-800));
    await expect(strip).toContainText('Tiêm nhắc lại vắc xin dại');
    await log(isoIn(0));
    await expect(strip).toBeHidden();
  });

  test('status board: one row per shot with its state', async ({ page }) => {
    await fresh(page, { login: true });
    await open(page);
    await page.locator('#t-health').click();
    await expect(line(page, 'Vắc xin dại')).toContainText('Sắp đến hạn');
    await expect(line(page, 'Vắc xin phòng nhiều bệnh')).toContainText('Còn hiệu lực');
    await expect(line(page, 'Tẩy giun')).toContainText('Sắp đến hạn');
    await expect(line(page, 'Phòng ve, rận')).toContainText('Chưa đặt hạn');
    await page.locator('#pp-rail').getByRole('link', { name: 'Mochi' }).click();
    await expect(line(page, 'Vắc xin dại')).toContainText('Chưa ghi');
    await page.locator('#pp-rail').getByRole('link', { name: 'Bông' }).click();   // a rabbit: no rows we cannot vouch for
    await expect(page.locator('#hb-board li')).toHaveCount(0);
    await expect(page.locator('#hb-board-empty')).toBeVisible();
  });

  test('status board follows the newest date, not the last entry', async ({ page }) => {
    await fresh(page, { login: true });
    await shots(page, 'mochi', [
      { id: 'v2', name: 'Vắc xin dại', date: isoIn(-400), next: isoIn(-35), place: '' },
      { id: 'v1', name: 'Vắc xin dại', date: isoIn(-30), next: isoIn(335), place: '' }
    ]);
    await open(page, '?pet=mochi');
    await page.locator('#t-health').click();
    await expect(line(page, 'Vắc xin dại')).toContainText('Còn hiệu lực');
  });

  test('flea treatment is saved, listed and filtered as its own type', async ({ page }) => {
    await fresh(page, { login: true });
    await open(page, '?pet=mochi');
    await page.locator('#t-health').click();
    await line(page, 'Phòng ve, rận').getByRole('button').click();
    await page.locator('#pp-rec [name=name]').fill('NexGard');
    await page.locator('#pp-rec [name=next]').fill(isoIn(30));
    await page.locator('#pp-rec button[type=submit]').click();
    expect((await stored(page, 'mochi')).map((v) => [v.name, v.type])).toEqual([['NexGard', 'flea-tick']]);
    await expect(line(page, 'Phòng ve, rận')).toContainText('Sắp đến hạn');
    await page.locator('#hb-filter').getByRole('button', { name: /Phòng ve, rận/ }).click();
    await expect(page.locator('#hb-list details')).toHaveCount(1);
    // Bông has no records at all: no filter chips, and the filter falls back to everything
    await page.locator('#pp-rail').getByRole('link', { name: 'Bông' }).click();
    await expect(page.locator('#hb-list')).toContainText('Sổ sức khỏe còn trống');
    await expect(page.locator('#hb-filter button')).toHaveCount(0);
    await page.locator('#pp-rail').getByRole('link', { name: 'Mochi' }).click();
    await expect(page.locator('#hb-filter [aria-pressed="true"]')).toContainText('Tất cả');
  });

  test('history: grouped by month, details closed until opened, delete and undo still work', async ({ page }) => {
    await fresh(page, { login: true });
    await shots(page, 'milo', [{ id: 'v1', name: 'Mũi thử', date: isoIn(0), next: '', place: 'Phòng khám thử' }]);
    await open(page);
    await page.locator('#t-health').click();
    await expect(page.locator('#hb-list h3').first()).toHaveText(/^Tháng \d{1,2}\/\d{4}$/);
    const row = page.locator('#hb-list details').filter({ hasText: 'Mũi thử' });
    await expect(row.getByText('Phòng khám thử')).toBeHidden();
    await row.locator('summary').press('Enter');
    await expect(row.getByText('Phòng khám thử')).toBeVisible();
    await row.getByRole('button', { name: /Xóa Mũi thử/ }).click();
    await expect(row).toHaveCount(0);
    await page.getByRole('button', { name: /Hoàn tác/ }).click();
    await expect(row).toHaveCount(1);
  });

  test('overview weight: value and trend, "+ Ghi cân" opens the form, saving updates the card', async ({ page }) => {
    await fresh(page, { login: true });
    await open(page);
    const card = page.locator('#ov-weight');
    await expect(card).toContainText('28 kg');
    await expect(card.getByRole('img')).toHaveAccessibleName(/24,5 kg.*28 kg/);
    await page.locator('[data-wt-new]').click();
    await expect(page.locator('#weight-input')).toBeFocused();
    await page.locator('#weight-input').fill('28,6');
    await page.locator('#wt-save').click();
    await page.locator('#t-ov').click();
    await expect(card).toContainText('28,6 kg');
  });

  test('phone: tasks start higher, a long name never scrolls the page sideways', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await fresh(page, { login: true });
    await page.addInitScript(() => localStorage.setItem('mypet_pet_edits', JSON.stringify({ bong: { name: 'Bartholomewmaximilianus Đệ Nhất Vương' } })));
    await open(page, '?pet=bong');
    expect((await page.locator('#h-todo').boundingBox()).y).toBeLessThan(700);
    for (const tab of ['#t-ov', '#t-health', '#t-diary', '#t-cost', '#t-docs']) {
      await page.locator(tab).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), tab).toBe(0);
    }
  });
});
