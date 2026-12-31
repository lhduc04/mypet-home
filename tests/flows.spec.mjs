// Main user journeys, end to end on the sample data. Each test starts from empty storage.
import { test, expect, isoIn, qrPath } from './helpers.mjs';

test.describe('flows', () => {
  test.use({ login: true });

  test('add a pet: two steps, saved with its record, then shown on the profile', async ({ page }) => {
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
    const cost = await page.evaluate(async () => {
      const { PetData } = await import('/assets/js/data/pet-data.js');
      return PetData.get('milo', 'summary').then((s) => s.cost);
    });
    const listed = await page.evaluate(async () => {
      const { Expenses, costMonth } = await import('/assets/js/data/pet-care-data.js');
      return Expenses.list().then(({ all }) => costMonth(all.filter((x) => x.pet === 'milo')).total);
    });
    expect(cost.total).toBe(listed);
    expect(cost.byCat.length).toBeGreaterThan(0);
  });

  test('transfer: send a request, the profile shows it and blocks delete, cancel clears both', async ({ page }) => {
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
    await expect(page.locator('#pp-name')).toBeFocused();
    expect(await stored()).toEqual([]);
  });

  test('transfer: cancel right from the done screen', async ({ page }) => {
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

  test('members: invite, change permissions, deleting a pet drops its permissions, remove', async ({ page }) => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('mypet_members') || 'null'));
    await page.goto('account.html?section=members');
    await expect(page.locator('#mb-list')).toContainText('Người cùng chăm (mẫu)');   // sample member on first visit
    expect(await stored()).toBeNull();

    await page.locator('#mb-invite-open').click();
    await page.locator('#mb-email').fill('chi.hoa@example.com');
    await page.locator('#mb-name').fill('Chị Hoa');
    await page.getByRole('button', { name: 'Gửi lời mời' }).click();
    await expect(page.locator('#mb-list')).toContainText('Chị Hoa');
    const invited = (await stored()).find((m) => m.email === 'chi.hoa@example.com');
    expect(invited).toMatchObject({ status: 'pending', perms: { milo: { view: true, edit: false }, mochi: { view: true } } });
    await expect(page.locator(`[data-mb-edit="${invited.id}"]`)).toBeFocused();

    await page.locator(`[data-mb-edit="${invited.id}"]`).click();
    await page.getByRole('checkbox', { name: 'Milo: Sửa' }).check();
    await page.locator('#mb-save').click();
    await expect(page.locator('#mb-list')).toContainText('Milo: Xem, Sửa');
    expect((await stored()).find((m) => m.id === invited.id).perms.milo).toMatchObject({ view: true, edit: true });

    // Deleting Mochi on its profile clears Mochi from every member's permissions
    await page.goto('pet-profile.html?pet=mochi');
    await page.locator('#pp-more-btn').click();
    await page.locator('#pp-delete').click();
    await expect(page.locator('#ask-msg')).toContainText('Xóa hồ sơ Mochi');
    await page.locator('#ask-dlg [data-ask="yes"]').click();
    await expect(page.locator('#pp-name')).not.toHaveText('Mochi');
    expect((await stored()).every((m) => !m.perms || !('mochi' in m.perms))).toBe(true);

    // Presenter mode plays the invitee accepting
    await page.goto('account.html?section=members&demo=1');
    await page.locator(`[data-mb-accept="${invited.id}"]`).click();
    await expect(page.locator(`[data-mb-edit="${invited.id}"]`)).toBeFocused();
    expect((await stored()).find((m) => m.id === invited.id).status).toBe('accepted');

    await page.locator(`[data-mb-edit="${invited.id}"]`).click();
    await page.locator('#mb-remove').click();
    await page.locator('#ask-dlg [data-ask="yes"]').click();
    await expect(page.locator('#mb-list')).not.toContainText('Chị Hoa');
    await expect(page.locator('#h-mb-list')).toBeFocused();
    expect((await stored()).map((m) => m.id)).toEqual(['m-mau']);
  });

  test('orders: checkout by transfer and COD, then demo payment, next step and cancel in the account', async ({ page }) => {
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('mypet_orders') || '[]'));
    async function checkout(pay) {
      await page.goto('petshop.html');
      await page.evaluate(async () => {
        const { PRODUCTS } = await import('/assets/js/data/shop-data.js');
        const { Cart } = await import('/assets/js/core/layout.js');
        const p = PRODUCTS.find((x) => !(x.options || []).length); Cart.add(p.id, 1, {});
      });
      await page.goto('checkout.html');
      const f = page.locator('#co-form');
      await f.locator('[name=name]').fill('Nguyễn Văn An');
      await f.locator('[name=phone]').fill('0912 345 678');
      await f.locator('[name=province]').fill('Hà Nội');
      await f.locator('[name=ward]').fill('Phường Cầu Giấy');
      await f.locator('[name=street]').fill('Số 12 Trần Thái Tông');
      await f.locator(`[name=pay][value=${pay}]`).check();
      await page.locator('#co-submit').click();
      await expect(page.locator('#co-done')).toBeVisible();
      return (await page.locator('#done-id').textContent()).trim();
    }
    const bank = await checkout('bank');
    const cod = await checkout('cod');
    const byId = async (id) => (await stored()).find((o) => o.id === id);
    expect(await byId(bank)).toMatchObject({ status: 'pending', pay: 'bank', payStatus: 'awaiting-payment' });
    expect(await byId(cod)).toMatchObject({ status: 'pending', pay: 'cod', payStatus: 'cod' });

    await page.goto('account.html?section=orders&demo=1');
    await expect(page.locator('#orders .app-card')).toHaveCount(2);
    // A transfer order waits for payment before it can move on
    await expect(page.locator(`[data-ord-next="${bank}"]`)).toHaveCount(0);
    await page.locator(`[data-ord-paid="${bank}"]`).click();
    await expect(page.locator(`#ord-${bank}`)).toBeFocused();
    expect((await byId(bank)).payStatus).toBe('paid');
    await page.locator(`[data-ord-next="${bank}"]`).click();
    await expect(page.locator(`#ord-${bank}`)).toBeFocused();
    expect((await byId(bank)).status).toBe('shipping');

    await page.locator(`[data-ord-cancel="${cod}"]`).click();
    await page.locator('#ask-dlg [data-ask="yes"]').click();
    await expect(page.locator(`#ord-${cod}`)).toBeFocused();
    expect(await byId(cod)).toMatchObject({ status: 'cancelled', payStatus: 'not-charged' });
    await expect(page.locator(`[data-ord-cancel="${bank}"]`)).toHaveCount(0);   // shipping: no longer cancellable
  });

  test('adoption: own post locks the pet and blocks delete until removed', async ({ page }) => {
    await page.goto('adopt.html');
    // Seed a post through the store, shaped like a sample ready pet (the 3-step post form has its own checks)
    expect(await page.evaluate(async () => {
      const { ADOPT_PETS, AdoptPosts } = await import('/assets/js/data/adopt-data.js');
      const s = ADOPT_PETS.find((p) => !p.mine && p.status === 'ready');
      return AdoptPosts.add({ ...s, id: 'mine-milo', name: 'Milo', fromPet: 'milo', createdAt: new Date().toISOString() });
    })).toBe(true);

    await page.goto('adopt-post.html');
    await expect(page.locator('#po-pets input[value="milo"]')).toBeDisabled();

    await page.goto('pet-profile.html?pet=milo');
    await page.locator('#pp-more-btn').click();
    await page.locator('#pp-delete').click();
    await expect(page.locator('#ask-msg')).toContainText('Tin cho nuôi đang đăng');
    await page.locator('#ask-dlg [data-ask="yes"]').click();

    await page.goto('adopt-detail.html?id=mine-milo');
    await page.locator('[data-unpost]:visible').first().click();
    await page.locator('#ask-dlg [data-ask="yes"]').click();
    await expect(page.getByText('Đã gỡ tin của bạn.')).toBeVisible();   // the list page shows it, then drops ?removed
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('mypet_adopt_my_posts') || '[]'))).toEqual([]);
  });

  test('adoption: an open application shows on detail and apply, then moves on and is withdrawn', async ({ page }) => {
    await page.goto('adopt.html');
    const petId = await page.evaluate(async () => {
      const { ADOPT_PETS, AdoptApps } = await import('/assets/js/data/adopt-data.js');
      const s = ADOPT_PETS.find((p) => !p.mine && p.status === 'ready');
      AdoptApps.add({ id: 'NN-TEST01', petId: s.id, status: 'in-review', createdAt: new Date().toISOString(), answers: {} });
      return s.id;
    });
    const status = () => page.evaluate(() => JSON.parse(localStorage.getItem('mypet_adopt_apps')).find((a) => a.id === 'NN-TEST01').status);

    await page.goto(`adopt-detail.html?id=${petId}`);
    await expect(page.getByRole('link', { name: 'Xem đơn của bạn' }).first()).toBeVisible();
    await page.goto(`adopt-apply.html?id=${petId}`);
    await expect(page.locator('#ap-gate')).toContainText('Bạn đã nộp đơn');

    await page.goto('account.html?section=adoptions&demo=1');
    await page.locator('[data-app-next="NN-TEST01"]').click();
    await expect(page.locator('#app-NN-TEST01 a')).toBeFocused();
    expect(await status()).toBe('in-talks');
    await page.locator('[data-app-withdraw="NN-TEST01"]').click();
    await page.locator('#ask-dlg [data-ask="yes"]').click();
    await expect(page.locator('#apps-title')).toBeFocused();
    expect(await status()).toBe('closed');
  });

  test('lost: own post in Tin của tôi blocks delete, is edited, marked home and removed', async ({ page }) => {
    await page.goto('lost.html');
    // Seed through the store, the shape lost-report.js writes (the 4-step form has its own checks)
    expect(await page.evaluate(async () => {
      const { LostMine } = await import('/assets/js/data/lost-data.js');
      return LostMine.addPost({
      id: 'm-test1', kind: 'lost', status: 'lost', species: 'dog', fromPet: 'milo', name: 'Milo', desc: 'Corgi vàng', area: 'Cầu Giấy',
      at: new Date().toISOString(), createdAt: new Date().toISOString(), petid: true, breed: 'Corgi', color: 'Vàng',
      marks: 'Chủ nuôi chưa nhập thêm', wear: 'Không đeo gì', bg: '#F4E9D8', x: 40, y: 40, sightings: []
    });
    })).toBe(true);
    const post = () => page.evaluate(() => (JSON.parse(localStorage.getItem('mypet_lost_mine')).posts || [])[0]);

    await page.goto('pet-profile.html?pet=milo');
    await page.locator('#pp-more-btn').click();
    await page.locator('#pp-delete').click();
    await expect(page.locator('#ask-msg')).toContainText('Tin báo mất chưa đóng');
    await page.locator('#ask-dlg [data-ask="yes"]').click();

    await page.goto('lost.html?tab=mine');
    await expect(page.locator('#n-mine')).toHaveText('1');
    await expect(page.locator('#mlp-m-test1')).toHaveText('Milo');
    await page.locator('[data-ml-edit="m-test1"]').click();
    await page.locator('#lost-edit-dlg [name=desc]').fill('Corgi vàng, đuôi cụt');
    await page.locator('#lost-edit-dlg [type=submit]').click();
    await expect(page.locator('#mlp-m-test1 a')).toBeFocused();
    expect((await post()).desc).toBe('Corgi vàng, đuôi cụt');

    await page.locator('[data-ml-home="m-test1"]').click();
    await expect(page.locator('#mlp-m-test1 a')).toBeFocused();
    expect((await post()).status).toBe('home');

    await page.locator('[data-ml-remove="m-test1"]').click();
    await page.locator('#ask-dlg [data-ask="yes"]').click();
    await expect(page.locator('#my-lost')).toContainText('Bạn chưa có tin hay đơn nào');
    expect(await post()).toBeUndefined();
  });

  test('lost: stray claim is sent once, then moves on and is withdrawn in the account', async ({ page }) => {
    await page.goto('lost.html');
    const id = await page.evaluate(async () => {
      const { STRAY_NOTICES, strayStatus } = await import('/assets/js/data/lost-data.js');
      return STRAY_NOTICES.find((n) => strayStatus(n) === 'awaiting-owner').id;
    });
    await page.goto(`stray-detail.html?id=${id}`);
    const form = page.locator('#claim-form');
    await expect(form).toBeVisible();
    if (await page.locator('#claim-other').isVisible()) await form.locator('[name=petName]').fill('Bé Vàng');
    await form.locator('[name=proof][value=photo]').check();
    await form.locator('[name=phone]').fill('0912345678');
    await form.locator('[name=commit]').check();
    await form.locator('[type=submit]').click();
    await expect(page.locator('#claim-done')).toBeFocused();
    const claim = () => page.evaluate(() => JSON.parse(localStorage.getItem('mypet_lost_mine')).claims[0]);
    const c = await claim();
    expect(c).toMatchObject({ noticeId: id, status: 'under-review' });

    await page.reload();   // one open claim per notice: the form stays closed
    await expect(page.locator('#claim-done')).toBeVisible();
    await expect(form).toBeHidden();

    await page.goto('account.html?section=lost-posts&demo=1');
    await page.locator(`[data-ml-next="${c.id}"]`).click();
    await expect(page.locator(`#mlc-${c.id} a`)).toBeFocused();
    expect((await claim()).status).toBe('pickup-set');
    await page.locator(`[data-ml-withdraw="${c.id}"]`).click();
    await page.locator('#ask-dlg [data-ask="yes"]').click();
    await expect(page.locator(`#mlc-${c.id} a`)).toBeFocused();
    expect((await claim()).status).toBe('closed');
  });

  test('vet booking request at a partner clinic is saved and listed in the account', async ({ page }) => {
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

    expect(list[0].share.length).toBeGreaterThan(0);
    const id = list[0].id;
    const rec = () => page.evaluate((x) => JSON.parse(localStorage.getItem('mypet_appointments')).find((a) => a.id === x), id);

    // An upcoming appointment blocks deleting Milo
    await page.goto('pet-profile.html?pet=milo');
    await page.locator('#pp-more-btn').click();
    await page.locator('#pp-delete').click();
    await expect(page.locator('#ask-msg')).toContainText('Lịch hẹn thú y sắp tới');
    await page.locator('#ask-dlg [data-ask="yes"]').click();

    await page.goto('account.html?section=appointments&demo=1');
    await expect(page.locator('.appt-card')).toHaveCount(1);
    await page.locator(`[data-ap-confirm="${id}"]`).click();
    await expect(page.locator(`#ap-${id} a`)).toBeFocused();
    expect(await rec()).toMatchObject({ status: 'confirmed', slot: '08:00' });

    await page.locator(`[data-ap-unshare="${id}"]`).click();
    await page.locator('#ask-dlg [data-ask="yes"]').click();
    await expect(page.locator('.appt-card')).toContainText('Đã ngừng chia sẻ hồ sơ với cơ sở.');
    expect((await rec()).share).toEqual([]);

    await page.locator(`[data-ap-cancel="${id}"]`).click();
    await page.locator('#ask-dlg [data-ask="yes"]').click();
    await expect(page.locator('#ap-title')).toBeFocused();
    expect((await rec()).status).toBe('cancelled');
  });

  test('pet card: the back shows a QR that holds only the PetID', async ({ page }) => {
    await page.goto('pet-profile.html?pet=milo');
    await page.locator('#pp-card-open').click();
    await expect(page.locator('#petcard-back svg[role=img]')).toHaveAttribute('aria-label', 'Mã QR tra cứu PetID của Milo');
    const petId = await page.evaluate(async () => (await import('/assets/js/data/data.js')).accountPet('milo').petId);
    expect(petId).toMatch(/^MP-[0-9A-F]{32}$/);
    await expect(page.locator('#petcard-back svg path')).toHaveAttribute('d', await qrPath(page, petId));
  });
});

test('vet booking at a clinic that is not a partner shows its own channel, not the form', async ({ page }) => {
  await page.goto('vet-booking.html?id=1');
  await expect(page.locator('#booking-layout')).toBeHidden();
  await expect(page.locator('#vb-elsewhere')).toBeVisible();
  await expect(page.locator('#vb-else-actions .btn--primary')).toHaveAttribute('href', /^tel:/);
});

test('found report: the clinic keeping the pet is required, picked from the real list and shown on the post', async ({ page }) => {
  await page.goto('found-report.html');
  const next = page.locator('#btn-next');
  await next.click();
  await page.locator('[name="place"]').fill('Công viên Nghĩa Đô');
  await page.locator('[name="foundDate"]').fill(isoIn(0));
  await next.click();
  await next.click();
  await page.locator('[name="phone"]').fill('0912345678');
  await page.locator('[name="consent"]').check();
  const clinic = page.locator('[name="clinic"]');
  await expect(clinic).toBeHidden();
  await page.locator('.choice', { hasText: 'Đã gửi cơ sở thú y' }).click();
  await page.locator('#btn-submit').click();
  await expect(page.locator('#report-done')).toBeHidden();   // no clinic picked yet
  await clinic.selectOption('1');
  await expect(page.locator('#pv-keep')).toHaveText('Đã gửi cơ sở thú y: Bệnh viện thú y PetHealth Cầu Giấy');
  await page.locator('#btn-submit').click();
  await page.locator('#done-view').click();
  await expect(page.locator('#d-kept a')).toHaveAttribute('href', 'vet-detail.html?id=1');
});

test('sign-up pages list all 34 provinces', async ({ page }) => {
  for (const [url, sel] of [['register.html', '#reg-city'], ['register-partner.html', '#p-province']]) {
    await page.goto(url);
    await expect(page.locator(`${sel} option`)).toHaveCount(35);   // plus "Chọn tỉnh / thành phố"
  }
});
