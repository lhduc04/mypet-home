// Main user journeys, end to end on the sample data. Each test starts from empty storage.
import { test, expect } from '@playwright/test';
import { fresh, watchErrors, isoIn } from './helpers.mjs';
/* global PetData, Expenses, costMonth -- page globals, read inside page.evaluate */

test.describe('flows', () => {
  let errors;
  test.afterEach(() => expect(errors, 'script errors').toEqual([]));

  test('add a pet: two steps, saved with its record, then shown on the profile', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('add-pet.html');
    const form = page.locator('#pet-form');
    await form.locator('[name=petName]').fill('Na');
    await form.locator('input[name=species][value=dog]').check();
    await form.locator('[name=breed]').fill('Corgi');
    await page.locator('#btn-next').click();
    await expect(page.locator('.rstep').nth(1)).toBeVisible();
    await form.locator('[name=agree]').check();
    await page.locator('#btn-submit').click();

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mypet_pets_created') || '[]'));
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ name: 'Na', animal: 'dog', breed: 'Corgi' });
    expect(saved[0].petId).toMatch(/^MP-[0-9A-F]{32}$/);
    const rec = await page.evaluate((id) => JSON.parse(localStorage.getItem('mypet_pet_records') || '{}')[id], saved[0].id);
    expect(rec).toBeTruthy();

    await expect(page.locator('#done-view')).toHaveAttribute('href', `pet-profile.html?pet=${saved[0].id}`);
    await page.locator('#done-view').click();
    await expect(page.locator('h1')).toContainText('Na');
  });

  test('expenses: add an entry, delete it, undo brings it back', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('pet-expenses.html?pet=milo');
    await expect(page.locator('[data-profile="expenses"]')).not.toHaveAttribute('aria-busy', 'true');
    const own = () => page.evaluate(() => (JSON.parse(localStorage.getItem('mypet_expenses') || '{}').items || []).map((x) => x.title));

    await page.locator('#ex-add').click();
    await page.locator('#ex-form [name=amount]').fill('250000');
    await page.locator('#ex-form [name=title]').fill('Hạt khô thử nghiệm');
    await page.locator('#ex-form [type=submit]').click();
    await expect(page.locator('#ex-items')).toContainText('Hạt khô thử nghiệm');
    expect(await own()).toEqual(['Hạt khô thử nghiệm']);

    await page.getByRole('button', { name: 'Sửa khoản: Hạt khô thử nghiệm' }).click();
    await page.locator('#ex-delete').click();
    await expect(page.locator('#ex-items')).not.toContainText('Hạt khô thử nghiệm');
    expect(await own()).toEqual([]);

    await page.getByRole('button', { name: /Hoàn tác/ }).click();
    await expect(page.locator('#ex-items')).toContainText('Hạt khô thử nghiệm');
    expect(await own()).toEqual(['Hạt khô thử nghiệm']);

    // The profile's cost box reads the same store through PetData's summary
    await page.goto('pet-profile.html?pet=milo');
    const cost = await page.evaluate(() => PetData.get('milo', 'summary').then((s) => s.cost));
    const listed = await page.evaluate(() => Expenses.list().then(({ all }) => costMonth(all.filter((x) => x.pet === 'milo')).total));
    expect(cost.total).toBe(listed);
    expect(cost.byCat.length).toBeGreaterThan(0);
  });

  test('transfer: send a request, the profile shows it and blocks delete, cancel clears both', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('mypet_transfers') || '[]').map((t) => t.pet));
    await page.goto('pet-transfer.html?pet=milo');
    await page.locator('#tr-next').click();
    await page.locator('#tr-name').fill('Trần Minh Châu');
    await page.locator('#tr-phone').fill('0987654321');
    await page.locator('#tr-form [name=agree]').check();
    await page.locator('#tr-next').click();
    await page.locator('#tr-submit').click();
    await expect(page.locator('#tr-done')).toBeVisible();
    expect(await stored()).toEqual(['milo']);

    // Back on the transfer page the request is listed as pending
    await page.goto('pet-transfer.html');
    await expect(page.locator('#tr-pending')).toContainText('Trần Minh Châu');

    await page.goto('pet-profile.html?pet=milo');
    const bar = page.locator('#pp-transfer-bar');
    await expect(bar).toContainText('Trần Minh Châu');
    await page.locator('#pp-more-btn').click();
    await page.locator('#pp-delete').click();
    await expect(page.locator('#ask-msg')).toContainText('Yêu cầu chuyển chủ đang chờ');
    await page.locator('#ask-dlg [data-ask="yes"]').click();

    await bar.getByRole('button', { name: 'Hủy yêu cầu' }).click();
    await page.locator('#ask-dlg [data-ask="yes"]').click();
    await expect(bar).toBeHidden();
    await expect(page.locator('#pp-switch')).toBeFocused();
    expect(await stored()).toEqual([]);
  });

  test('transfer: cancel right from the done screen', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('pet-transfer.html?pet=milo');
    await page.locator('#tr-next').click();
    await page.locator('#tr-name').fill('Lê Văn Bình');
    await page.locator('#tr-phone').fill('0911222333');
    await page.locator('#tr-form [name=agree]').check();
    await page.locator('#tr-next').click();
    await page.locator('#tr-submit').click();
    await page.locator('#tr-cancel').click();
    await page.locator('#ask-dlg [data-ask="yes"]').click();
    await expect(page.locator('#tr-done-title')).toHaveText('Đã hủy yêu cầu chuyển');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('mypet_transfers') || '[]'))).toEqual([]);
  });

  test('vet booking request at a partner clinic is saved and listed in the account', async ({ page }) => {
    await fresh(page, { login: true });
    errors = watchErrors(page);
    await page.goto('vet-booking.html?id=130&pet=milo');
    await page.locator('input[name=reason][value=sick]').check();
    await page.locator('#btn-next').click();
    await page.locator('#booking-form [name=date]').fill(isoIn(4));
    await page.locator('#booking-form [name=date]').dispatchEvent('change');
    await page.locator('#booking-form [name=part][value=morning]').check();
    await page.locator('#booking-form [name=fullName]').fill('Nguyễn Văn An');
    await page.locator('#booking-form [name=phone]').fill('0912 345 678');
    await page.locator('#btn-submit').click();
    await expect(page.locator('#booking-done')).toBeVisible();

    const list = await page.evaluate(() => JSON.parse(localStorage.getItem('mypet_appointments') || '[]'));
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ clinicId: '130', petId: 'milo', reason: 'sick', part: 'morning', slot: '' });

    await page.goto('account.html?section=appointments');
    await expect(page.locator('.appt-card')).toHaveCount(1);
  });

  test('vet booking at a clinic that is not a partner shows its own channel, not the form', async ({ page }) => {
    await fresh(page);
    errors = watchErrors(page);
    await page.goto('vet-booking.html?id=1');
    await expect(page.locator('#booking-layout')).toBeHidden();
    await expect(page.locator('#vb-elsewhere')).toBeVisible();
    await expect(page.locator('#vb-else-actions .btn--primary')).toHaveAttribute('href', /^tel:/);
  });
});
