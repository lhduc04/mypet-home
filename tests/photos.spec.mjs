// Sample photos on adoption, lost, stray and knowledge pages.
import { test, expect } from '@playwright/test';
import { fresh, watchErrors } from './helpers.mjs';

// Pages and the frames that must each hold a photo that really loads
const PAGES = {
  'adopt.html': '.acard__img',
  'adopt-detail.html?id=muc': '.agallery__main',
  'lost.html': '.lcard__img',
  'lost-detail.html?id=3': '#d-main',
  'stray-detail.html?id=tb-3': '#s-main',
  'knowledge.html': '.circle-card__img, .kt-card .card__img',
  'knowledge-list.html': '.kt-card .card__img',
  'article.html?id=19': '.kt-art__cover, .kt-card .card__img'
};
for (const [url, frame] of Object.entries(PAGES)) {
  test(`every frame has a photo: ${url}`, async ({ page }) => {
    await fresh(page, { login: true });
    const errors = watchErrors(page);
    await page.goto(url);
    await expect(page.locator(frame).first()).toBeAttached();
    const bad = await page.evaluate(async (sel) => {
      const out = [];
      for (const box of document.querySelectorAll(sel)) {
        const img = box.querySelector('img');
        if (!img) { out.push('no img: ' + box.textContent.trim()); continue; }
        img.loading = 'eager';
        await img.decode().catch(() => out.push(img.getAttribute('src')));
      }
      return out;
    }, frame);
    expect(bad).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('own posts show the pet photo, and never an image path from storage', async ({ page }) => {
  await fresh(page, { login: true });
  await page.goto('lost.html');
  const base = { status: 'lost', kind: 'lost', species: 'dog', desc: 'x', area: 'Cầu Giấy', at: new Date().toISOString(), bg: '#F4E9D8', x: 5, y: 5, sightings: [] };
  const srcs = await page.evaluate(async (b) => {
    const { postImg } = await import('/assets/js/core/layout.js');
    return [{ ...b, fromPet: 'milo' }, { ...b, img: 'https://example.com/x.jpg' }, b].map((p) => String(postImg(p)).match(/src="([^"]*)"/)?.[1] || '');
  }, base);
  expect(srcs).toEqual(['assets/images/pets/dog-golden.jpg', '', '']);
});
