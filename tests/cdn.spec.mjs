// The QR libraries come from a CDN. A slow or blocked CDN must not hold up the page around them.
import { test, expect } from '@playwright/test';
import { fresh } from './helpers.mjs';

// Keeps every CDN request waiting until release() lets them through (or fails them)
async function holdCdn(page) {
  const held = [];
  await page.route(/unpkg\.com/, (route) => { held.push(route); });
  // The Google Fonts stylesheet blocks scripts too; answer it here so only the QR libraries are measured
  await page.route(/fonts\.googleapis\.com/, (route) => route.fulfill({ contentType: 'text/css', body: '' }));
  return { held, release: (how) => Promise.all(held.splice(0).map(how)) };
}

// Stand-in for the library, so the test needs no network; integrity would refuse it, so the tag loses that attribute
const stub = (js) => (route) => route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: js });
async function dropIntegrity(page, file) {
  await page.route(`**/${file}*`, async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: (await res.text()).replace(/ integrity="[^"]+"/g, '') });
  });
}

test('pet profile: draws while the QR library is still loading, and the open card gets its QR later', async ({ page }) => {
  await fresh(page, { login: true });
  await dropIntegrity(page, 'pet-profile.html');
  const cdn = await holdCdn(page);
  await page.goto('pet-profile.html?pet=mochi&card=1', { waitUntil: 'commit' });
  await expect(page.locator('#site-header a').first()).toBeVisible();
  await expect(page.locator('#pp-name')).toHaveText('Mochi');
  await expect(page.locator('#pp-petcard')).toBeVisible();
  await expect(page.locator('#petcard-back svg')).toHaveCount(0);
  await expect(page.locator('#petcard-png')).toBeDisabled();
  await page.locator('#petcard-flip').click();
  await cdn.release(stub('window.qrcode = () => ({ addData() {}, make() {}, getModuleCount: () => 21, isDark: (r, c) => (r + c) % 2 === 0 });'));
  await expect(page.locator('#petcard-back svg')).toHaveCount(1);
  await expect(page.locator('#petcard-png')).toBeEnabled();
  await expect(page.locator('#petcard')).toHaveClass(/is-flipped/);   // the redraw keeps the side on show
});

test('PetID lookup: works while the scan library is loading, and ?scan=camera waits for it', async ({ page }) => {
  await fresh(page);
  await page.addInitScript(() => {   // a camera the page may use; the stub scanner below never opens it
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.reject(new Error('unused')) } });
  });
  await dropIntegrity(page, 'petid-lookup.html');
  const cdn = await holdCdn(page);
  await page.goto('petid-lookup.html?scan=camera', { waitUntil: 'commit' });
  await expect(page.locator('#site-header a').first()).toBeVisible();
  await expect(page.locator('#lookup-error')).toHaveText('');
  await cdn.release(stub('window.Html5QrcodeSupportedFormats = {}; window.Html5Qrcode = class { start() { return Promise.resolve(); } stop() { return Promise.resolve(); } };'));
  await expect(page.locator('#camera-panel')).toBeVisible();
});

test('PetID lookup: says so when the scan library cannot load', async ({ page }) => {
  await fresh(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.reject(new Error('unused')) } });
  });
  const cdn = await holdCdn(page);
  await page.goto('petid-lookup.html', { waitUntil: 'commit' });
  await expect(page.locator('#site-header a').first()).toBeVisible();
  await page.locator('#camera-button').click();
  await expect(page.locator('#lookup-error')).toContainText('đang tải');
  await cdn.release((route) => route.abort());
  await page.waitForLoadState('load');
  await page.locator('#camera-button').click();
  await expect(page.locator('#lookup-error')).toContainText('Không tải được công cụ quét');
});