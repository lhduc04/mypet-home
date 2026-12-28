/* =========================================================
   GIỎ HÀNG + THANH TOÁN – cart.html (mục 2) · checkout.html (mục 3)
   Nạp sau: layout.js (Cart, Account, showToast, askConfirm, loginUrl) → shop-data.js (shopProduct, shopOpts, shopTotals)
   → order-data.js (Orders, PAY_METHODS, PAY_STATUS, PayMock).
   Giỏ chỉ lưu id + số lượng + phân loại; giá, tên, Freeship luôn lấy lại từ shop-data.js. BACKEND: giỏ + giá từ API.
   1. Đọc giỏ     2. Trang giỏ hàng     3. Trang thanh toán
   ========================================================= */

/* ---------- 1. ĐỌC GIỎ ---------- */
// Món trong giỏ kèm sản phẩm. Món không còn bán / phân loại không còn đúng → bỏ khỏi giỏ và báo 1 lần
function cartLines() {
  const items = Cart.items();
  const lines = [];
  items.forEach((it) => {
    const p = shopProduct(it.id);
    const opts = p && shopOpts(p, it.opts);
    if (p && opts) lines.push({ key: Cart.line(it), p, opts, qty: it.qty, price: p.price, freeship: !!p.freeship });
  });
  if (lines.length < items.length) {
    Cart.save(items.filter((it) => lines.some((l) => l.key === Cart.line(it))));
    showToast(`Đã bỏ ${items.length - lines.length} sản phẩm không còn bán khỏi giỏ hàng.`);
  }
  return lines;
}
// Các dòng Tạm tính · Phí giao · Tổng (giá mẫu)
const totalsHTML = (t) => `
  <dt>Tạm tính (${t.count} sản phẩm)</dt><dd>${money(t.subtotal)}</dd>
  <dt>Phí giao hàng <span class="tag tag--sample">Giá mẫu</span></dt><dd>${t.ship ? money(t.ship) : 'Miễn phí'}</dd>
  <dt class="sum-total">Tổng cộng</dt><dd class="sum-total">${money(t.total)}</dd>`;

/* ---------- 2. TRANG GIỎ HÀNG ---------- */
if ($('#cart-page')) {
  const box = $('#cart-lines');

  function lineHTML(l) {
    const name = esc(l.p.name);
    return `
      <li class="cart-line" data-line="${esc(l.key)}">
        <a class="cart-line__img ph" href="product.html?id=${l.p.id}" style="background:${l.p.bg}" tabindex="-1" aria-hidden="true">${shopImg(l.p) || 'Ảnh'}</a>
        <div class="cart-line__info">
          <a class="cart-line__name" href="product.html?id=${l.p.id}">${name}</a>
          ${Object.keys(l.opts).length ? `<span class="muted">${esc(optsText(l.opts))}</span>` : ''}
          <span class="cart-line__unit">${money(l.price)}${l.p.was > l.price ? ` <s>${money(l.p.was)}</s>` : ''}${l.freeship ? ' <span class="ptag ptag--line">Freeship</span>' : ''}</span>
        </div>
        <div class="qty qty--sm" role="group" aria-label="Số lượng ${name}">
          <button type="button" data-qty="-1" aria-label="Giảm số lượng ${name}"${l.qty <= 1 ? ' disabled' : ''}>−</button>
          <span aria-live="polite">${l.qty}</span>
          <button type="button" data-qty="1" aria-label="Tăng số lượng ${name}"${l.qty >= Cart.MAX ? ' disabled' : ''}>+</button>
        </div>
        <strong class="cart-line__sum">${money(l.price * l.qty)}</strong>
        <button type="button" class="text-btn cart-line__rm" data-rm aria-label="Xóa ${name} khỏi giỏ">Xóa</button>
      </li>`;
  }

  function paint() {
    const lines = cartLines();
    $('#cart-empty').hidden = lines.length > 0;
    $('#cart-page').hidden = !lines.length;
    if (!lines.length) return;
    box.innerHTML = lines.map(lineHTML).join('');
    const t = shopTotals(lines);
    $('#cart-totals').innerHTML = totalsHTML(t);
    const gap = SHOP_SHIPPING.freeFrom - t.subtotal;
    $('#cart-free').textContent = t.ship && gap > 0 ? `Mua thêm ${money(gap)} để được miễn phí giao hàng.` : '';
    // Chưa đăng nhập → nút dẫn tới Đăng nhập, xong quay lại thẳng trang thanh toán
    const go = $('#cart-go');
    go.href = Account.loggedIn() ? 'checkout.html' : loginUrl('checkout.html');
    go.textContent = Account.loggedIn() ? `Thanh toán · ${money(t.total)}` : 'Đăng nhập để thanh toán';
  }

  box.addEventListener('click', (e) => {
    const row = e.target.closest('[data-line]');
    if (!row) return;
    const key = row.dataset.line;
    const btn = e.target.closest('[data-qty]');
    if (btn) {
      const it = Cart.items().find((x) => Cart.line(x) === key);
      if (!it) { paint(); return; }
      const step = Number(btn.dataset.qty);
      if (!Cart.setQty(key, it.qty + step)) { showToast('Không lưu được giỏ hàng.'); return; }
      paint();
      // Vẽ lại → nút cũ mất; đặt con trỏ lại đúng nút đó (nút đã tắt ở 1 / 99 → nút còn lại)
      const again = $$('[data-line]', box).find((r) => r.dataset.line === key);
      const same = again && $(`[data-qty="${step}"]`, again);
      if (same) (same.disabled ? $(`[data-qty="${-step}"]`, again) : same).focus();
      return;
    }
    if (e.target.closest('[data-rm]')) {
      // Đồ của chính mình → bỏ ngay, có Hoàn tác (quy ước chung)
      const rows = $$('[data-line]', box);
      const at = rows.indexOf(row);
      const name = $('.cart-line__name', row).textContent;
      const removed = Cart.remove(key);
      if (!removed) { showToast('Không lưu được giỏ hàng.'); return; }
      paint();
      const left = $$('[data-rm]', box);
      (left[Math.min(at, left.length - 1)] || $('#cart-title')).focus();
      showToast(`Đã xóa "${name}" khỏi giỏ.`, {
        undo: () => {
          if (!Cart.put(removed)) { showToast('Không hoàn tác được.'); return; }
          paint();
          const back = $$('[data-line]', box).find((r) => r.dataset.line === key);
          if (back) $('[data-rm]', back).focus();
          showToast('Đã thêm lại vào giỏ.');
        }
      });
    }
  });
  // Tab khác đổi giỏ → vẽ lại
  window.addEventListener('storage', (e) => { if (e.key === Cart.KEY) paint(); });
  paint();
}

/* ---------- 3. TRANG THANH TOÁN ---------- */
if ($('#co-form')) {
  const form = $('#co-form');
  let lines = [];

  function paintSummary() {
    lines = cartLines();
    $('#co-items').innerHTML = lines.map((l) => `
      <li><span>${esc(l.p.name)}${Object.keys(l.opts).length ? `<em>${esc(optsText(l.opts))}</em>` : ''}<em>× ${l.qty}</em></span><strong>${money(l.price * l.qty)}</strong></li>`).join('');
    const t = shopTotals(lines);
    $('#co-totals').innerHTML = totalsHTML(t);
    $('#co-submit').textContent = `Đặt hàng · ${money(t.total)}`;
    return t;
  }

  if (!Account.loggedIn()) {
    $('#co-gate').hidden = false;
    $('#co-login').href = loginUrl('checkout.html');
  } else if (!cartLines().length) {
    $('#co-empty').hidden = false;
  } else {
    form.hidden = false;
    paintSummary();

    // Phương thức thanh toán (PAY_METHODS trong order-data.js), mặc định COD
    $('#co-pay').innerHTML = Object.entries(PAY_METHODS).map(([id, m], i) => `
      <label class="pay-opt"><input type="radio" name="pay" value="${id}"${i === 0 ? ' checked' : ''}>
        <span><strong>${esc(m.label)}</strong><em>${esc(m.hint)}</em></span></label>`).join('');

    // Điền sẵn từ thông tin tài khoản (dùng chung với form Đặt lịch, Thêm thú cưng…)
    const me = Account.get();
    form.name.value = me.ownerName || '';
    form.phone.value = me.ownerPhone || '';
    form.province.value = me.ownerProvince || '';
    form.ward.value = me.ownerWard || '';
    form.street.value = me.ownerStreet || '';
    form.saveAddr.checked = !me.ownerProvince;   // tài khoản chưa có địa chỉ → mặc định lưu lại

    // Tab khác đổi giỏ trong lúc đang điền → cập nhật phần tóm tắt
    window.addEventListener('storage', (e) => {
      if (e.key !== Cart.KEY || form.hidden) return;
      if (!cartLines().length) { form.hidden = true; $('#co-empty').hidden = false; return; }
      paintSummary();
      showToast('Giỏ hàng vừa thay đổi ở tab khác, phần tóm tắt đã cập nhật.');
    });
  }

  const RULES = {
    name: (v) => (!v ? 'Vui lòng nhập họ và tên người nhận.' : v.length < 2 ? 'Họ tên quá ngắn.' : ''),
    phone: (v) => (!v ? 'Vui lòng nhập số điện thoại.' : isPhone(v) ? '' : PHONE_MSG),
    province: (v) => (v ? '' : 'Vui lòng nhập tỉnh / thành phố.'),
    ward: (v) => (v ? '' : 'Vui lòng nhập phường / xã.'),
    street: (v) => (v ? '' : 'Vui lòng nhập số nhà, tên đường.')
  };
  function check(name) {
    const input = form[name];
    const msg = RULES[name](input.value.trim());
    $(`#e-co-${name}`).textContent = msg;
    input.setAttribute('aria-invalid', String(!!msg));
    return !msg;
  }
  // Sửa ô đang báo lỗi → kiểm tra lại ngay để chữ đỏ mất khi đã đúng
  form.addEventListener('input', (e) => {
    const n = e.target.name;
    if (RULES[n] && e.target.getAttribute('aria-invalid') === 'true') check(n);
  });

  let sending = false;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (sending) return;   // bấm 2 lần liền → chỉ tạo 1 đơn
    const bad = Object.keys(RULES).filter((n) => !check(n));
    if (bad.length) { form[bad[0]].focus(); return; }

    // Tính lại từ giỏ ngay lúc bấm (giá lấy từ shop-data.js, không lấy số đang hiện trên trang)
    const shown = $('#co-totals').textContent;
    const t = paintSummary();
    if (!lines.length) { form.hidden = true; $('#co-empty').hidden = false; return; }
    if ($('#co-totals').textContent !== shown) { showToast('Giỏ hàng vừa thay đổi. Kiểm tra lại đơn rồi bấm Đặt hàng.'); return; }

    sending = true;
    $('#co-submit').disabled = true;
    const v = (n) => form[n].value.trim();
    const pay = form.pay.value in PAY_METHODS ? form.pay.value : 'cod';
    // BACKEND: POST /api/orders { items: [{ id, qty, opts }], receiver, note, pay } → máy chủ tính giá, phí giao, tạo đơn
    //          rồi POST /api/payments (PayMock.start thay cho bước này)
    const order = Orders.add({
      items: lines.map((l) => ({ id: l.p.id, name: l.p.name, price: l.price, qty: l.qty, opts: l.opts, freeship: l.freeship })),
      subtotal: t.subtotal, ship: t.ship, total: t.total,
      receiver: { name: v('name'), phone: phoneDigits(v('phone')), address: [v('street'), v('ward'), v('province')].join(', ') },
      note: v('note'),
      pay,
      payStatus: PayMock.start(pay)
    });
    if (!order) {
      sending = false;
      $('#co-submit').disabled = false;
      showToast('Không lưu được đơn hàng: trình duyệt đang chặn hoặc đã đầy bộ nhớ. Giỏ hàng vẫn còn nguyên.');
      return;
    }
    if (form.saveAddr.checked) Account.save({ ownerProvince: v('province'), ownerWard: v('ward'), ownerStreet: v('street') });
    Cart.clear();

    // Màn hình đặt xong
    form.hidden = true;
    $('#done-id').textContent = order.id;
    $('#done-total').textContent = money(order.total);
    $('#done-pay').textContent = {
      cod: 'Thanh toán khi nhận hàng. MyPet sẽ gọi xác nhận đơn trước khi giao.',
      bank: 'Chuyển khoản theo thông tin dưới đây. Đơn được xác nhận sau khi MyPet nhận được tiền.',
      wallet: 'Thanh toán qua ví điện tử. Đơn được xác nhận sau khi ví báo đã nhận tiền.'
    }[pay];
    if (pay === 'bank') {
      // Chưa có tài khoản nhận tiền thật (null) → không hiện dòng đó; KHÔNG điền số tài khoản mẫu (site công khai)
      const b = PayMock.bankInfo(order);
      $('#done-bank').innerHTML = [['Ngân hàng', b.bank], ['Số tài khoản', b.account], ['Chủ tài khoản', b.holder], ['Số tiền', money(order.total)], ['Nội dung', b.memo]]
        .filter(([, val]) => val).map(([k, val]) => `<dt>${k}</dt><dd>${esc(val)}</dd>`).join('');
      if (!b.account) $('#done-pay').textContent = 'Chuyển khoản sau khi MyPet gọi xác nhận đơn. Thông tin tài khoản nhận tiền gửi kèm tin xác nhận; ghi nội dung chuyển khoản như bên dưới.';
      $('#done-bank').hidden = false;
    }
    $('#co-done').hidden = false;
    $('#co-done h1').focus();
    window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
  });
}
