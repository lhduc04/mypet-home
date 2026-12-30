// Main user journeys, end to end on the sample data. Each test starts from empty storage.
import { test, expect } from '@playwright/test';
import { fresh, watchErrors, isoIn } from './helpers.mjs';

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
