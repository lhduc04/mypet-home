// PetID lookup page: search on the left, tips or the result on the right.
import { test, expect, axe, overflow, WIDTHS } from './helpers.mjs';

const CAT = 'MP-3C7A91E05B4D2F86A1C0E9B7D4F25A63';
const state = (page) => page.locator('main');

test('tips first, then the pet in the same place, typing brings the tips back', async ({ page }) => {
  await page.goto('petid-lookup.html');
  const tips = page.locator('.petid-lookup__tips');
  await expect(tips).toBeVisible();
  const x = (await tips.boundingBox()).x;
  await page.locator('#lookup-code').fill(CAT);
  await page.locator('#lookup-button').click();
  await expect(page.locator('#result-name')).toHaveText('Tequila Sunset');
  await expect(tips).toBeHidden();
  await expect(page.locator('#lookup-form')).toBeVisible();
  expect((await page.locator('#lookup-result').boundingBox()).x).toBeGreaterThanOrEqual(x);
  await expect(page.locator('#owner-area')).toHaveText('Chủ nuôi · Ba Đình, Hà Nội');
  await expect(page.locator('#owner-note')).toContainText('chọn ẩn số điện thoại');
  await expect(page.locator('#call-owner')).toBeHidden();
  await page.getByRole('button', { name: 'Notify owner' }).click();
  await expect(page.getByText('Đã gửi. MyPet sẽ nhắn')).toBeVisible();
  await page.locator('#lookup-code').fill('MP-');
  await expect(tips).toBeVisible();
  await expect(page.locator('#lookup-result')).toBeHidden();
});

test('a bad code, an unknown code and chips outside MyPet each get their own answer', async ({ page }) => {
  await page.goto('petid-lookup.html');
  const look = async (code) => { await page.locator('#lookup-code').fill(code); await page.locator('#lookup-button').click(); };
  await look('abc');
  await expect(page.locator('#lookup-error')).toContainText('Mã không hợp lệ');
  await expect(state(page)).toHaveAttribute('data-state', 'idle');
  await look('MP-' + '0'.repeat(32));
  await expect(page.locator('#lookup-status')).toContainText('Không tìm thấy mã PetID');
  await expect(page.locator('.petid-lookup__tips')).toBeVisible();   // where to find the right code
  expect(await axe(page)).toEqual([]);
  await look('123456789012345');
  await expect(page.locator('#lookup-status').getByRole('link')).toHaveAttribute('href', /aaha/);
  await look('956000012345678');
  await expect(page.locator('#chip-head')).toHaveText('Chip đăng ký ở PetLink');
  await expect(page.locator('#lookup-result')).toBeHidden();
  await look('977200009876543');
  await expect(page.locator('#chip-head')).toHaveText('Chip chưa được đăng ký');
});

test('the owner who shows a phone number gets a call button', async ({ page }) => {
  await page.goto('petid-lookup.html');
  await page.evaluate(() => localStorage.setItem('mypet_owner', JSON.stringify({ ownerName: 'Nguyễn Thu Hà', ownerPhone: '0912345678', qrShowPhone: true })));
  await page.goto('petid-lookup.html?code=985141004567891');
  await expect(page.locator('#owner-name')).toHaveText('Hà');
  await expect(page.locator('#call-owner')).toHaveAttribute('href', 'tel:0912345678');
  await expect(page.locator('#owner-note')).toHaveText('Điện thoại: 0912345678');
});

test('phone: a scanned code shows the pet first, "Tra mã khác" brings the search back', async ({ page }) => {
  await page.setViewportSize({ width: WIDTHS.phone, height: 844 });
  await page.goto(`petid-lookup.html?code=${CAT}`);
  await expect(page.locator('#notify-owner')).toBeInViewport();
  await expect(page.locator('#lookup-form')).toBeHidden();
  await expect(page.locator('#result-title')).toBeFocused();
  await page.locator('#lookup-again').click();
  await expect(page.locator('#lookup-code')).toBeFocused();
  await expect(page.locator('#lookup-code')).toHaveValue('');
});

for (const [name, width] of [...Object.entries(WIDTHS), ['narrow', 320]]) {
  test(`results are accessible and fit at ${name} width`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const code of [CAT, '900164000123456']) {
      await page.goto(`petid-lookup.html?code=${code}`);
      await expect(state(page)).toHaveAttribute('data-state', 'result');
      expect(await overflow(page)).toBeLessThanOrEqual(0);
      expect(await axe(page)).toEqual([]);
    }
  });
}
