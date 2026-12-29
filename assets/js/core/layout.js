/* =========================================================
   MYPET – PHẦN DÙNG CHUNG CHO MỌI TRANG (layout.js)
   Header, footer, bộ icon và các tiện ích được viết MỘT lần ở đây.
   Mỗi trang chỉ cần:
     <body data-page="home|petshop|lost">
       <div id="site-header"></div> ... <div id="site-footer"></div>
     <script src="assets/js/data/data.js"></script>
     <script src="assets/js/core/layout.js"></script>
     <script src="assets/js/pages/<trang>.js"></script>
   1. Tiện ích chung, tài khoản   4. Menu thả xuống (Hỗ trợ 24/7, Thông báo, Tài khoản), phím Esc
   1b. Thông báo (chuông)
   2. Chèn header/footer          5. Giỏ hàng (lưu trong trình duyệt)
   3. Menu + mega menu            6. Tìm kiếm, nhận tin, link demo
   ========================================================= */

/* ---------- 1. TIỆN ÍCH CHUNG ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
// Chống chèn mã độc khi đưa chữ vào HTML (dữ liệu thật sau này lấy từ API)
const esc = (str) => String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (id, cls = 'icon') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
// Ảnh bé dùng chung mọi trang: ảnh đã chọn (p.photo, hoặc của bé cùng id trong ACCOUNT_PETS) hoặc ô màu + chữ cái đầu.
// cls = class khung ảnh của từng trang (kích thước, bo góc); fallback = chữ khi chưa có ảnh (mặc định chữ cái đầu tên).
function petPic(p, cls, fallback) {
  const own = typeof accountPet === 'function' ? accountPet(p.id) : null;
  const photo = [p.photo, own && own.photo].find((v) => typeof petPhotoOk === 'function' && petPhotoOk(v));
  const text = fallback !== undefined ? fallback : Array.from(String(p.name || '?'))[0];
  return `<span class="${cls} pet-pic${photo ? ' has-photo' : ''}" style="background:${p.bg || p.backgroundColor || ''}" aria-hidden="true">${photo ? `<img src="${photo}" alt="" decoding="async">` : esc(text)}</span>`;
}
const orTodo = (value, placeholder) => (value === null || value === undefined ? placeholder : value);
// Link Đăng nhập rồi quay lại đúng trang (auth.js chỉ nhận next dạng "ten-trang.html?…")
const loginUrl = (next) => `login.html?next=${encodeURIComponent(next)}`;
const PAGE = document.body.dataset.page || 'home';

let toastTimer;
// showToast(msg, { undo }): có undo → thêm nút "Hoàn tác" (bấm hoặc Ctrl/⌘ + Z), toast ở lâu hơn và dừng đếm khi rê chuột / đặt con trỏ vào.
// Dùng cho xóa đồ người dùng tự ghi: xóa ngay, không hỏi lại; undo() tự ghi lại và báo kết quả.
function showToast(message, { undo } = {}) {
  const toast = $('#toast');
  const ms = undo ? 7000 : 3200;
  const hide = () => { toast.hidden = true; toast.replaceChildren(); };
  const arm = () => { clearTimeout(toastTimer); toastTimer = setTimeout(hide, ms); };
  toast.replaceChildren(message);
  if (undo) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'toast__undo';
    b.textContent = 'Hoàn tác';
    b.setAttribute('aria-keyshortcuts', 'Control+Z');
    b.addEventListener('click', () => { clearTimeout(toastTimer); hide(); undo(); }, { once: true });
    toast.append(' ', b);
  }
  toast.onmouseenter = toast.onfocusin = () => clearTimeout(toastTimer);
  toast.onmouseleave = toast.onfocusout = arm;
  toast.hidden = false;
  arm();
}
// Form nhiều bước (báo mất, báo nhặt được, thêm thú cưng, chuyển chủ, đặt lịch, nộp đơn / đăng tin nhận nuôi):
// hiện bước i, tô thanh bước (is-done + aria-current="step"), ẩn / hiện nút Quay lại · Tiếp · Gửi.
// Phần riêng của từng form (đặt con trỏ, tóm tắt, nút Bỏ qua, kiểm tra ô) để trang tự làm sau khi gọi.
function paintSteps(i, { steps, stepper, back, next, submit }) {
  const last = i === steps.length - 1;
  steps.forEach((s, n) => { s.hidden = n !== i; });
  $$(`${stepper} li`).forEach((li, n) => {
    li.classList.toggle('is-done', n < i);
    if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  });
  $(back).hidden = i === 0;
  $(next).hidden = last;
  $(submit).hidden = !last;
}

// Nút trong ô "chưa có gì" bấm hộ nút chính của trang: <button data-proxy="#hb-add"> → cùng luồng với nút "+ Thêm bản ghi".
// Bộ chọn chỉ lấy từ markup của chính trang (không từ dữ liệu người dùng).
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-proxy]');
  if (b) document.querySelector(b.dataset.proxy)?.click();
});
document.addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'z') return;
  const b = document.querySelector('#toast:not([hidden]) .toast__undo');
  const t = e.target;
  if (!b || t.closest?.('input, textarea, select, [contenteditable="true"]') || document.querySelector('dialog[open]')) return;
  e.preventDefault();
  b.click();
});

// Hộp xác nhận cùng kiểu trang, thay window.confirm (dùng cho việc ảnh hưởng người khác: rút đơn, gỡ tin, xóa thành viên…).
// Trả Promise<boolean>: true = bấm nút đồng ý; Hủy / Esc / bấm ra ngoài = false. Chữ ghi bằng textContent (\n = xuống dòng).
// Nút đang chọn sẵn là Hủy để lỡ bấm Enter không làm việc nguy hiểm. Xóa đồ tự ghi thì dùng showToast(…, { undo }) thay vì hỏi.
// cancel: null → chỉ còn 1 nút (báo cho biết, không hỏi), luôn trả true.
function askConfirm(message, { ok = 'Đồng ý', cancel = 'Hủy', danger = false } = {}) {
  let dlg = document.getElementById('ask-dlg');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'ask-dlg';
    dlg.className = 'ask-dlg';
    dlg.setAttribute('aria-describedby', 'ask-msg');
    dlg.innerHTML = '<p class="ask-dlg__msg" id="ask-msg"></p><div class="ask-dlg__acts"><button type="button" class="btn btn--outline btn--sm" data-ask="no"></button><button type="button" class="btn btn--sm" data-ask="yes"></button></div>';
    document.body.append(dlg);
  }
  if (!dlg.showModal) { if (cancel === null) { window.alert(message); return Promise.resolve(true); } return Promise.resolve(window.confirm(message)); }
  const yes = dlg.querySelector('[data-ask="yes"]');
  const no = dlg.querySelector('[data-ask="no"]');
  dlg.querySelector('#ask-msg').textContent = message;
  yes.textContent = ok;
  no.textContent = cancel;
  yes.className = `btn btn--sm ${danger ? 'btn--danger' : 'btn--primary'}`;
  return new Promise((resolve) => {
    const done = (v) => {
      dlg.removeEventListener('click', onClick);
      dlg.removeEventListener('close', onClose);
      if (dlg.open) dlg.close();
      resolve(v);
    };
    const onClick = (e) => {
      const b = e.target.closest('[data-ask]');
      if (b) { done(b.dataset.ask === 'yes'); return; }
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();   // bấm vào lề trong hộp cũng có target = dialog → chỉ tính khi nằm ngoài khung
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) done(false);
    };
    // Esc. Hộp vừa đóng rồi mở lại ngay: sự kiện close của lần trước tới muộn khi hộp mới đang mở → bỏ qua
    const onClose = () => { if (!dlg.open) done(false); };
    dlg.addEventListener('click', onClick);
    dlg.addEventListener('close', onClose);
    dlg.showModal();
    no.hidden = cancel === null;   // cancel: null → hộp báo 1 nút (VD "chưa xóa được vì…")
    (cancel === null ? yes : no).focus();
  });
}

// Chia sẻ link trang đang xem: copyLink() sao chép; shareLink() mở bảng chia sẻ của máy (điện thoại), máy không có thì sao chép.
// Nút data-share="native" chỉ nên hiện khi canNativeShare (gọi trước khi vẽ).
const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
function copyLink(url = location.href, okMsg = 'Đã sao chép link.') {
  return (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject())
    .then(() => showToast(okMsg))
    .catch(() => showToast('Không sao chép được, hãy copy link trên thanh địa chỉ.'));
}
function shareLink({ title = document.title, text = '', url = location.href } = {}) {
  if (!canNativeShare) return copyLink(url);
  return navigator.share({ title, text, url }).catch((e) => { if (e && e.name !== 'AbortError') copyLink(url); });
}

// Phím tắt (khi không gõ trong ô nhập và không có hộp thoại đang mở):
//   "/" → ô tìm của trang (data-shortcut="search" đang hiện), không có thì ô tìm trên header
//   "N" → nút data-shortcut="new" đang hiện (VD "+ Thêm khoản chi"). Ô / nút nên ghi aria-keyshortcuts để trình đọc màn hình biết.
const isShown = (el) => !!(el && el.getClientRects().length);
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
  if (document.querySelector('dialog[open]')) return;
  if (e.key === '/') {
    const box = [...document.querySelectorAll('[data-shortcut="search"]')].find(isShown) || document.getElementById('search-input');
    if (isShown(box)) { e.preventDefault(); box.focus(); if (box.select) box.select(); }
  } else if (e.key === 'n' || e.key === 'N') {
    const b = [...document.querySelectorAll('[data-shortcut="new"]')].find(isShown);
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
  }
});

// Thanh lối tắt có mũi tên mở rộng (trang loài ở Kiến thức, Petshop). CSS: .quick--expand trong style.css.
// Hàng đầu hiện sẵn `shown` mục; mũi tên tròn nhỏ ở giữa mép dưới → kéo ra (có hiệu ứng) các mục còn lại.
//   box:   khung <div class="quick quick--expand" id="…"> (cần có id)
//   items: mảng chuỗi HTML, mỗi chuỗi là 1 mục .quick__item (link hoặc nút)
//   label: tên gọi các mục, dùng cho chữ gợi ý ở mũi tên, VD "Xem thêm 3 chủ đề"
// Trả về hàm setOpen(true/false) để mở / đóng từ bên ngoài.
function quickExpand(box, items, { shown = 5, label = 'mục' } = {}) {
  const extra = items.slice(shown);
  box.innerHTML = `<div class="quick__row">${items.slice(0, shown).join('')}</div>${extra.length ? `
    <div class="quick__more" id="${box.id}-more"><div class="quick__clip"><div class="quick__row">${extra.join('')}</div></div></div>
    <button type="button" class="quick__toggle" aria-controls="${box.id}-more">${icon('i-chev')}</button>` : ''}`;
  const toggle = $('.quick__toggle', box);
  function setOpen(open) {
    if (!toggle) return;
    const text = open ? `Thu gọn ${label}` : `Xem thêm ${extra.length} ${label}`;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', text);   // nút chỉ có mũi tên: trình đọc màn hình đọc chữ này
    toggle.title = text;                       // di chuột vào mũi tên thì hiện chữ gợi ý
    $('.quick__more', box).classList.toggle('is-open', open);   // hiệu ứng kéo ra do CSS lo
  }
  if (toggle) toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  setOpen(false);
  return setOpen;
}

// Hàng ô tròn ảnh to trượt ngang (Kiến thức "Khám phá theo loài", Petshop "Mua theo thú cưng"). CSS: .circles trong style.css.
//   box:        khung <div class="circles" id="…">
//   items:      [{ href, label, bg, img }] – img null → ô hiện nền màu bg + chữ "Ảnh …"
//   labelledby: id của tiêu đề phía trên (trình đọc màn hình đọc tên danh sách)
// Nút ‹ › chỉ hiện khi còn ô bị khuất ở phía đó; bấm → trượt gần 1 khung nhìn (CSS scroll-snap cho dừng đúng đầu 1 ô).
function circleRail(box, items, { labelledby = '' } = {}) {
  box.innerHTML = `
    <button type="button" class="circles__nav circles__nav--prev" aria-label="Xem phía trước" hidden>${icon('i-chev')}</button>
    <ul class="circles__track" role="list"${labelledby ? ` aria-labelledby="${labelledby}"` : ''}>${items.map((c) => `
      <li class="circles__item">
        <a class="circle-card" href="${c.href}">
          <span class="circle-card__img ph" style="background:${c.bg}">${c.img ? `<img src="${esc(c.img)}" alt="" loading="lazy">` : `Ảnh ${esc(c.label.toLowerCase())}`}</span>
          <span class="circle-card__name">${esc(c.label)}</span>
        </a>
      </li>`).join('')}
    </ul>
    <button type="button" class="circles__nav circles__nav--next" aria-label="Xem thêm" hidden>${icon('i-chev')}</button>`;
  const track = $('.circles__track', box);
  const prev = $('.circles__nav--prev', box);
  const next = $('.circles__nav--next', box);
  function update() {
    const max = track.scrollWidth - track.clientWidth;   // trượt được tối đa bao nhiêu px (0 = vừa đủ chỗ, không cần nút)
    const focused = document.activeElement;
    prev.hidden = track.scrollLeft <= 2;
    next.hidden = track.scrollLeft >= max - 2;
    // Nút đang được chọn bằng bàn phím mà vừa bị ẩn (trượt hết) → chuyển sang nút còn lại, không để mất con trỏ
    if (focused === next && next.hidden && !prev.hidden) prev.focus();
    if (focused === prev && prev.hidden && !next.hidden) next.focus();
  }
  const slide = (dir) => track.scrollBy({
    left: dir * Math.max(track.clientWidth * 0.8, 200),
    behavior: UIPrefs.scroll()   // máy / Cài đặt chung bật "giảm chuyển động": nhảy ngay (prefs.js)
  });
  prev.addEventListener('click', () => slide(-1));
  next.addEventListener('click', () => slide(1));
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

// Nút Lưới / Hàng dọc ở trang danh sách (Petshop, Thú y, Nhận nuôi, Thất lạc, Kiến thức).
// Web nhớ lựa chọn RIÊNG cho từng trang (UIPrefs.views trong prefs.js; "Khôi phục mặc định" đưa về Lưới).
// Chọn Hàng → khung thẻ có class .is-rows; kiểu 1 thẻ = 1 hàng ngang viết trong CSS riêng của từng trang.
//   seg:  nhóm nút .seg chứa 2 nút [data-layout="luoi"] và [data-layout="hang"]
//   grid: khung chứa các thẻ
//   key:  tên trang để lưu lựa chọn, VD 'petshop'
// Trả về paint(listShown): trang có thêm nút Bản đồ (Thú y, Thất lạc) gọi paint(false) khi đang xem bản đồ
// → bỏ đánh dấu cả 2 nút Lưới / Hàng.
function layoutToggle(seg, grid, key) {
  function paint(listShown = true) {
    const v = UIPrefs.view(key);
    grid.classList.toggle('is-rows', v === 'hang');
    $$('[data-layout]', seg).forEach((b) => b.setAttribute('aria-pressed', String(listShown && b.dataset.layout === v)));
  }
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('[data-layout]');
    if (!b) return;
    UIPrefs.setView(key, b.dataset.layout);
    paint();
  });
  paint();
  return paint;
}

// Tài khoản người nuôi – bản demo lưu trong trình duyệt (localStorage), chưa có máy chủ.
//   mypet_session = '1'  → đang đăng nhập. Vào bằng login.html (SĐT/email + mật khẩu bất kỳ)
//                          hoặc thêm ?dangnhap=1 vào link bất kỳ; ?dangnhap=0 để đăng xuất.
//   mypet_owner = {...}  → thông tin người nuôi, DÙNG CHUNG: hồ sơ (account.html) sửa ở đây,
//                          form tạo hồ sơ thú cưng (dòng "Chủ nuôi"), form Đại sứ, form Đặt lịch đọc lại để điền sẵn.
// BACKEND: loggedIn() → kiểm tra phiên đăng nhập; get() → GET /api/me; save() → PATCH /api/me.
const Account = {
  SESSION: 'mypet_session',
  OWNER: 'mypet_owner',
  loggedIn() {
    try { return localStorage.getItem(this.SESSION) === '1'; } catch (e) { return false; }
  },
  login() { try { localStorage.setItem(this.SESSION, '1'); } catch (e) { /* trình duyệt chặn lưu: bỏ qua */ } },
  logout() { try { localStorage.removeItem(this.SESSION); } catch (e) { /* bỏ qua */ } },
  get() {
    return readObj(this.OWNER);
  },
  // Chỉ ghi đè các ô được truyền vào, các ô khác giữ nguyên
  save(patch) {
    const data = { ...this.get(), ...patch };
    writeJSON(this.OWNER, data);
    return data;
  },
  // Tên gọi = chữ cuối của họ tên ("Nguyễn Văn An" → "An"); chữ cái đầu của tên gọi dùng làm ảnh đại diện tạm
  firstName: (name) => (name || '').trim().split(/\s+/).pop() || '',
  initial(name) { return (this.firstName(name)[0] || '').toUpperCase(); }
};
const LOGIN_QS = new URLSearchParams(location.search).get('dangnhap');
if (LOGIN_QS === '1') Account.login();
if (LOGIN_QS === '0') Account.logout();

// Ô tròn ảnh đại diện: có ảnh thì hiện ảnh, chưa có thì hiện chữ cái đầu của tên (chưa có tên: icon người)
function avatarHTML(owner, cls = 'avatar-me') {
  if (owner.ownerAvatar) return `<span class="${cls}"><img src="${esc(owner.ownerAvatar)}" alt=""></span>`;
  const letter = Account.initial(owner.ownerName);
  return `<span class="${cls}" aria-hidden="true">${letter ? esc(letter) : icon('i-user', 'icon icon--sm')}</span>`;
}

// Đầu menu tài khoản: ảnh + họ tên + SĐT
const accountWhoHTML = (me) => `${avatarHTML(me, 'avatar-me avatar-me--lg')}
  <span><strong>${esc(me.ownerName || 'Chưa có tên')}</strong><span>${esc(me.ownerPhone || 'Chưa có số điện thoại')}</span></span>`;

// Vẽ lại tên + ảnh trên header khi người dùng vừa đổi (trang Tài khoản gọi sau khi lưu)
function paintAccountHeader() {
  const btn = $('#btn-account');
  if (!btn) return;
  const me = Account.get();
  const short = Account.firstName(me.ownerName) || 'Tài khoản';
  $('.avatar-me', btn).outerHTML = avatarHTML(me);
  $('.account-text__action', btn).textContent = short;
  btn.setAttribute('aria-label', `Xin chào ${short} – menu tài khoản`);
  $('#account-menu .account-who').innerHTML = accountWhoHTML(me);
}

// Nút tài khoản trên header: chưa đăng nhập → link Đăng nhập; đã đăng nhập → nút mở menu tài khoản
function accountHeaderHTML() {
  if (!Account.loggedIn()) return `
      <a class="header-link header-link--account" href="login.html" aria-label="Đăng nhập">
        <svg class="icon icon--lg" aria-hidden="true"><use href="#i-user"/></svg>
        <span class="account-text">
          <span class="account-text__hello">Xin chào</span>
          <span class="account-text__action">Đăng nhập</span>
        </span>
      </a>`;
  const me = Account.get();
  const shortName = Account.firstName(me.ownerName);
  return `
      <div class="dropdown">
        <button type="button" class="header-link header-link--account" id="btn-account" aria-expanded="false" aria-controls="account-menu" aria-label="Xin chào ${esc(shortName || 'Tài khoản')} – menu tài khoản">
          ${avatarHTML(me)}
          <span class="account-text">
            <span class="account-text__hello">Xin chào</span>
            <span class="account-text__action">${esc(shortName || 'Tài khoản')}</span>
          </span>
          <svg class="icon icon--xs" aria-hidden="true"><use href="#i-chev"/></svg>
        </button>
        <div class="dropdown__menu" id="account-menu" hidden>
          <div class="account-who">${accountWhoHTML(me)}</div>
          <hr>
          <a href="account.html">Hồ sơ của tôi</a>
          <a href="pet-profile.html">Thú cưng của tôi</a>
          <a href="account.html?muc=lich-hen">Lịch hẹn thú y</a>
          <a href="account.html?muc=don-hang">Đơn hàng Petshop</a>
          <a href="account.html?muc=cai-dat-chung">Cài đặt chung</a>
          <hr>
          <button type="button" class="dropdown__item" data-logout>Đăng xuất</button>
        </div>
      </div>`;
}

/* ---------- 1b. THÔNG BÁO (chuông trên header, chỉ khi đã đăng nhập) ----------
   Bản demo: danh sách MẪU, ngày tính từ hôm nay. 3 việc chăm sóc khớp với TODOS ở profile.js (Milo tiêm dại còn 6 ngày,
   Mochi tẩy giun còn 12 ngày, Bông khám lần đầu còn 14 ngày) – sửa 1 bên thì sửa cả bên kia.
   Đã đọc lưu trong trình duyệt: mypet_notif_read = [id…]. Bấm 1 thông báo = đã đọc rồi mở link.
   BACKEND: GET /api/me/notifications · POST /api/me/notifications/read { ids | all } */
const NOTIF_KEY = 'mypet_notif_read';
const notifDue = (n) => `hạn ${isoDayIn(n).slice(8, 10)}/${isoDayIn(n).slice(5, 7)} · còn ${n} ngày`;
// group: 'care' = Lịch chăm sóc sắp tới · 'update' = Cập nhật MyPet. pet: id bé (nếu thông báo về 1 bé). ago: cách đây mấy ngày (0 = hôm nay), at: giờ
function notifList() {
  return [
    { id: 'c-milo-dai', pet: 'milo', group: 'care', icon: 'i-calendar', title: 'Tiêm nhắc lại vắc xin dại', sub: `Milo · ${notifDue(6)}`, ago: 0, at: '08:00', href: `pet-calendar.html?ngay=${isoDayIn(6)}&pet=milo` },
    { id: 'c-mochi-giun', pet: 'mochi', group: 'care', icon: 'i-calendar', title: 'Tẩy giun định kỳ', sub: `Mochi · ${notifDue(12)}`, ago: 0, at: '08:00', href: `pet-calendar.html?ngay=${isoDayIn(12)}&pet=mochi` },
    { id: 'c-bong-kham', pet: 'bong', group: 'care', icon: 'i-calendar', title: 'Khám sức khỏe lần đầu', sub: `Bông · ${notifDue(14)}`, ago: 1, at: '08:00', href: `pet-calendar.html?ngay=${isoDayIn(14)}&pet=bong` },
    { id: 'u-member', group: 'update', icon: 'i-user', title: 'Đã chấp nhận lời mời cùng chăm', sub: 'Người cùng chăm giờ xem được hồ sơ Milo và Mochi', ago: 2, at: '19:42', href: 'account.html?muc=thanh-vien' },
    { id: 'u-lost', group: 'update', icon: 'i-alert', title: 'Có bé thất lạc gần bạn', sub: 'Chó Poodle nâu, vòng cổ đỏ · Cầu Giấy', ago: 3, at: '07:15', href: 'lost.html' },
    { id: 'u-health', pet: 'milo', group: 'update', icon: 'i-check', title: 'Đơn thuốc đã vào sổ sức khỏe', sub: 'Milo · khám da tại Phòng khám Thú y An Bình (mẫu)', ago: 20, at: '16:30', href: 'pet-profile.html?pet=milo' },
    { id: 'u-petid', pet: 'milo', group: 'update', icon: 'i-shield', title: 'PetID của Milo đã được kích hoạt', sub: 'Người nhặt được bé quét mã QR là liên hệ được bạn', ago: 400, at: '10:05', href: 'pet-profile.html?pet=milo' }
  ].filter((n) => !n.pet || accountPet(n.pet));   // bé đã xóa hồ sơ (PetsDeleted ở data.js) → bỏ thông báo của bé
}
const NOTIF_READ_SEED = ['u-health', 'u-petid'];   // lần đầu: 2 thông báo cũ coi như đã đọc
function notifRead() {
  const v = readJSON(NOTIF_KEY);   // null = chưa từng lưu (hoặc hỏng)
  if (v === null) return new Set(NOTIF_READ_SEED);
  return new Set(Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
}
function saveNotifRead(set) { writeJSON(NOTIF_KEY, [...set]); }
const notifWhen = (n) => (n.ago === 0 ? `Hôm nay ${n.at}` : n.ago === 1 ? `Hôm qua ${n.at}` : n.ago < 30 ? `${n.ago} ngày trước`
  : isoDayIn(-n.ago).split('-').reverse().join('/'));

function notifHeaderHTML() {
  if (!Account.loggedIn()) return '';
  return `
      <div class="dropdown dropdown--notif">
        <button type="button" class="header-link header-link--icon" id="btn-notif" aria-expanded="false" aria-controls="notif-menu" aria-label="Thông báo">
          <svg class="icon icon--lg" aria-hidden="true"><use href="#i-bell"/></svg>
          <span class="notif-badge" id="notif-count" aria-hidden="true" hidden></span>
        </button>
        <div class="dropdown__menu notif-menu" id="notif-menu" hidden>
          <div class="notif-head"><h2>Thông báo</h2><button type="button" class="notif-head__all" data-notif-all>Đánh dấu đã đọc hết</button></div>
          <div class="notif-body" id="notif-list"></div>
          <a class="notif-foot" href="pet-calendar.html">Xem lịch chăm sóc của các bé</a>
        </div>
      </div>`;
}
function paintNotifs() {
  const list = $('#notif-list');
  if (!list) return;
  const read = notifRead();
  const all = notifList();
  const unread = all.filter((n) => !read.has(n.id)).length;
  const item = (n) => `
    <a class="notif-item${read.has(n.id) ? '' : ' is-unread'}" href="${n.href}" data-notif="${n.id}">
      <span class="notif-item__icon">${icon(n.icon)}</span>
      <span class="notif-item__text"><strong>${esc(n.title)}</strong><span>${esc(n.sub)}</span><time>${notifWhen(n)}</time></span>
      ${read.has(n.id) ? '' : '<span class="notif-item__dot"><span class="visually-hidden">Chưa đọc</span></span>'}
    </a>`;
  list.innerHTML = [['care', 'Lịch chăm sóc sắp tới'], ['update', 'Cập nhật MyPet']].map(([g, label]) => `
    <section class="notif-group" aria-label="${label}"><h3>${label}</h3>${all.filter((n) => n.group === g).map(item).join('')}</section>`).join('');
  const badge = $('#notif-count');
  badge.hidden = !unread;
  badge.textContent = unread > 9 ? '9+' : unread;
  $('#btn-notif').setAttribute('aria-label', unread ? `Thông báo, ${unread} chưa đọc` : 'Thông báo');
  $('[data-notif-all]').disabled = !unread;
}

/* ---------- 2. CHÈN HEADER, FOOTER ---------- */
const SPRITE_HTML = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-paw" viewBox="0 0 24 24"><g fill="currentColor"><circle cx="6" cy="9" r="2.1"/><circle cx="10" cy="5.5" r="2.1"/><circle cx="14" cy="5.5" r="2.1"/><circle cx="18" cy="9" r="2.1"/><path d="M12 10.5c-3 0-6 3.6-6 6.3 0 1.9 1.5 2.7 3 2.7 1.3 0 2-.7 3-.7s1.7.7 3 .7c1.5 0 3-.8 3-2.7 0-2.7-3-6.3-6-6.3z"/></g></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></g></symbol>
  <symbol id="i-pin" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></g></symbol>
  <symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 5h16v10H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="i-chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-user" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></g></symbol>
  <symbol id="i-qr" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v.01M14 21h7v-4"/></g></symbol>
  <symbol id="i-steth" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M10 13v3a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="12" r="2"/></g></symbol>
  <symbol id="i-alert" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/></g></symbol>
  <symbol id="i-bell" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-calendar" viewBox="0 0 24 24"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-bag" viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-book" viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-filter" viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></g></symbol>
  <symbol id="i-clock" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></g></symbol>
  <symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></symbol>
  <symbol id="i-flag" viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-cart" viewBox="0 0 24 24"><path d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h9.4a1 1 0 0 0 1-.8L20 8H6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="19" r="1.5" fill="currentColor"/><circle cx="17" cy="19" r="1.5" fill="currentColor"/></symbol>
  <symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-sms" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 10h.01M12 10h.01M16 10h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="m3 7 9 6 9-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-truck" viewBox="0 0 24 24"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-return" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-card" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 10h18M7 15h3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="m9 12 2 2 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <!-- i-heart: viền rỗng; đặt CSS --icon-fill: currentColor để tô kín (VD nút "Đã lưu" ở adopt.css) -->
  <symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" style="fill: var(--icon-fill, none)"/></symbol>
  <!-- Chế độ màu Sáng / Tối / Theo máy (trang Tài khoản › Cài đặt chung) -->
  <symbol id="i-sun" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></g></symbol>
  <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="i-monitor" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></g></symbol>
  <!-- Kiểu xem Lưới / Hàng dọc ở trang danh sách; "Tùy chỉnh trang chủ" (thanh trượt); tay nắm kéo thả (6 chấm) -->
  <symbol id="i-grip" viewBox="0 0 24 24"><g fill="currentColor"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></g></symbol>
  <symbol id="i-grid" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></g></symbol>
  <symbol id="i-rows" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="5" height="5" rx="1"/><rect x="3.5" y="14.5" width="5" height="5" rx="1"/><path d="M12 6h8.5M12 8.5h5M12 16h8.5M12 18.5h5"/></g></symbol>
  <symbol id="i-sliders" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></g></symbol>
  <!-- Ô dịch vụ trong bảng tìm kiếm: Spa, Pet Hotel, TT Cứu hộ, Cộng đồng, Pet Cafe -->
  <symbol id="i-spa" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="15" r="5"/><circle cx="17" cy="7" r="3"/><circle cx="18.5" cy="16" r="1.5"/><path d="M6 3v3M4.5 4.5h3"/></g></symbol>
  <symbol id="i-home" viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v9H4zM10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-shield-heart" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6z"/><path d="M12 15.5s-3-1.8-3-4a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2.2-3 4-3 4z"/></g></symbol>
  <symbol id="i-users" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.8-3.5 3.2-5.5 6-5.5s5.2 2 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.5c2.3.2 3.9 1.9 4.5 4.5"/></g></symbol>
  <symbol id="i-cup" viewBox="0 0 24 24"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</svg>
`;

const HEADER_HTML = `
<a class="skip-link" href="#main">Bỏ qua menu, đến nội dung chính</a>
<header class="site-header" id="site-header">
  <!-- Tầng 1: logo, tìm kiếm, tài khoản -->
  <div class="container header-top">
    <a class="logo" href="index.html" aria-label="MyPet – Trang chủ">
      <svg class="logo__icon" aria-hidden="true"><use href="#i-paw"/></svg>
      <span class="logo__text">
        <span class="logo__name">MyPet</span>
        <span class="logo__tagline">Vì thú cưng hạnh phúc hơn</span>
      </span>
    </a>

    <form class="search" id="search-form" role="search" aria-label="Tìm trên MyPet">
      <label for="search-input" class="visually-hidden">Tìm kiếm</label>
      <input id="search-input" type="search" placeholder="Tên thú cưng, PetID, cơ sở thú y, dịch vụ…" autocomplete="off"
        role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="search-panel" aria-keyshortcuts="/">
      <button type="submit" class="search__submit" aria-label="Tìm">
        <svg class="icon" aria-hidden="true"><use href="#i-search"/></svg>
      </button>
    </form>
    <!-- Bảng gợi ý của ô tìm (mục 6): ngoài form vì form bo tròn + overflow hidden; JS đặt vị trí ngay dưới ô -->
    <div class="ssearch" id="search-panel" role="listbox" aria-label="Gợi ý tìm kiếm" hidden></div>

    <div class="header-actions">
      <div class="dropdown dropdown--help">
        <button type="button" class="header-link" id="btn-help" aria-expanded="false" aria-controls="help-menu" aria-label="Hỗ trợ 24/7">
          <svg class="icon icon--brand" aria-hidden="true"><use href="#i-chat"/></svg>
          <span>Hỗ trợ 24/7</span>
          <svg class="icon icon--xs" aria-hidden="true"><use href="#i-chev"/></svg>
        </button>
        <div class="dropdown__menu" id="help-menu" hidden>
          <p class="dropdown__note">Đội ngũ MyPet hỗ trợ mọi lúc</p>
          ${SITE_CONTACT.zalo ? `<a href="${esc(SITE_CONTACT.zalo)}" target="_blank" rel="noopener">Chat qua Zalo</a>` : ''}
          ${SITE_CONTACT.hotline ? `<a href="tel:${esc(phoneDigits(SITE_CONTACT.hotline))}">Hotline: ${esc(SITE_CONTACT.hotline)}</a>` : ''}
          ${SITE_CONTACT.zalo || SITE_CONTACT.hotline ? '<hr>' : ''}
          <a href="help.html">Trung tâm trợ giúp</a>
          <a href="account.html?muc=lich-hen">Tra cứu lịch hẹn</a>
          ${SITE_CONTACT.app ? `<a href="${esc(SITE_CONTACT.app)}" target="_blank" rel="noopener">Tải app MyPet</a>` : '' }
        </div>
      </div>
      <a class="btn btn--primary btn--sm header-cta" href="add-pet.html">
        <svg class="icon icon--sm" aria-hidden="true"><use href="#i-qr"/></svg>
        Đăng ký PetID
      </a>
      ${notifHeaderHTML()}
      <!-- Giỏ hàng: chỉ hiện trên các trang Petshop (body data-page="petshop"); biểu tượng + số ở góc, cùng kiểu chuông -->
      <a class="header-link header-link--icon" href="cart.html" id="cart-link" title="Giỏ hàng" aria-label="Giỏ hàng" hidden>
        <svg class="icon" aria-hidden="true"><use href="#i-cart"/></svg>
        <span class="notif-badge" id="cart-count" aria-hidden="true" hidden></span>
      </a>      ${accountHeaderHTML()}
    </div>
  </div>

  <!-- Tầng 2: menu chính (JS tạo các nút từ NAV_ITEMS trong data.js) -->
  <nav class="main-nav" aria-label="Danh mục chính">
    <div class="container main-nav__inner">
      <div class="main-nav__list" id="nav-list"></div>
      <div class="main-nav__quick">
        <a class="pill pill--green" href="pet-profile.html" data-nav="profile">
          <svg class="icon icon--sm" aria-hidden="true"><use href="#i-paw"/></svg>
          Hồ sơ thú cưng
        </a>
        <a class="pill pill--orange" href="lost.html" data-nav="lost">
          <svg class="icon icon--sm" aria-hidden="true"><use href="#i-alert"/></svg>
          Báo mất thú cưng
        </a>
      </div>
    </div>
  </nav>

  <!-- Mega menu (JS đổ nội dung theo mục đang mở) -->
  <div class="mega" id="mega" hidden></div>
</header>
<div class="backdrop" id="backdrop" hidden></div>`;

// Footer: chỉ hiện dòng liên hệ / mạng xã hội đã có giá trị trong SITE_CONTACT (data.js)
function footerContactHTML() {
  const c = SITE_CONTACT;
  const lines = [c.company, c.address, c.hotline && `Hotline: ${c.hotline}`, c.email && `Email: ${c.email}`].filter(Boolean).map(esc);
  const socials = Object.entries(c.socials).filter(([, url]) => url)
    .map(([name, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>`).join('');
  return (lines.length ? `<address>${lines.join('<br>')}</address>` : '') + (socials ? `<div class="socials">${socials}</div>` : '');
}
const FOOTER_HTML = `
<footer class="site-footer">
  <div class="container footer-grid">
    <div class="footer-brand">
      <div class="footer-brand__name">MyPet</div>
      <p>Đồng hành trọn đời cùng thú cưng</p>
      ${footerContactHTML()}
    </div>
    <nav class="footer-col" aria-label="Về MyPet">
      <h3>Về MyPet</h3>
      <a href="about.html">Giới thiệu</a><a href="knowledge.html">Blog</a><a href="lost.html">Cộng đồng</a><a href="register-partner.html">Trở thành đối tác</a>
    </nav>
    <nav class="footer-col" aria-label="Dịch vụ">
      <h3>Dịch vụ</h3>
      <a href="vets.html?type=phong-kham">Phòng khám thú y</a><a href="vets.html?type=benh-vien">Bệnh viện thú y</a><a href="vets.html?service=tiem-phong">Tiêm phòng</a><a href="vets.html?service=xet-nghiem">Xét nghiệm</a><a href="vets.html?stay=1">Pet hotel</a>
    </nav>
    <nav class="footer-col" aria-label="Hỗ trợ">
      <h3>Hỗ trợ</h3>
      <a href="knowledge.html">Kiến thức chăm sóc</a><a href="pet-declaration-guide.html">Hướng dẫn khai báo</a><a href="account.html">Tài khoản MyPet</a><a href="help.html">Câu hỏi thường gặp</a>
    </nav>
    <form class="newsletter" id="newsletter" novalidate>
      <label for="nl-email" class="newsletter__title">Nhận kiến thức qua email</label>
      <div class="newsletter__row">
        <input id="nl-email" type="email" placeholder="Email của bạn" autocomplete="email">
        <button type="submit" class="btn btn--primary btn--sm">Đăng ký</button>
      </div>
      <label class="check check--light"><input type="checkbox" id="nl-consent"><span>Tôi đồng ý nhận tin từ MyPet và đã đọc <a href="policies.html#bao-mat" target="_blank" rel="noopener">Chính sách bảo mật</a>.</span></label>
      <p class="newsletter__error" id="nl-error" role="alert"></p>
    </form>
  </div>
  <div class="container footer-bottom">
    <span>© 2026 MyPet · Một sản phẩm trong hệ sinh thái TG Corp</span>
    <span class="footer-bottom__links"><a href="policies.html#bao-mat">Chính sách bảo mật</a><a href="policies.html#dieu-khoan">Điều khoản sử dụng</a></span>
  </div>
</footer>
<div class="toast" id="toast" role="status" aria-live="polite" hidden></div>`;

document.body.insertAdjacentHTML('afterbegin', SPRITE_HTML);
$('#site-header').outerHTML = HEADER_HTML;
$('#site-footer').outerHTML = FOOTER_HTML;
// Chế độ trình diễn đang bật → nhãn nhỏ góc dưới trái, bấm "Tắt" là ẩn lại các nút / ghi chú dành cho người trình bày
if (DemoMode.on()) {
  document.body.insertAdjacentHTML('beforeend', '<div class="demo-badge" id="demo-badge" role="status">Chế độ trình diễn<button type="button" id="demo-off">Tắt</button></div>');
  $('#demo-off').addEventListener('click', () => { DemoMode.off(); $('#demo-badge').remove(); });
}
// Liên hệ trong trang tĩnh (help.html, petshop.html): <span data-contact="hotline"> lấy giá trị từ SITE_CONTACT.
// Thiếu giá trị → ẩn dòng [data-contact-row] chứa nó; khối [data-contact-card] không còn dòng nào → ẩn cả khối
$$('[data-contact]').forEach((el) => {
  const v = SITE_CONTACT[el.dataset.contact];
  if (v) el.textContent = v; else (el.closest('[data-contact-row]') || el).hidden = true;
});
$$('[data-contact-card]').forEach((card) => { card.hidden = !$$('[data-contact-row]', card).some((r) => !r.hidden); });

// Chiều cao header (header dính trên cùng) → biến CSS --header-h,
// dùng cho banner trang chủ và các cột dính (bộ lọc, xem trước tin)
const siteHeader = $('#site-header');
function updateHeaderHeight() {
  document.documentElement.style.setProperty('--header-h', siteHeader.offsetHeight + 'px');
}
updateHeaderHeight();
new ResizeObserver(updateHeaderHeight).observe(siteHeader);

// Màn ≤900 (header 4 hàng): cuộn xuống thì ẩn hàng menu + 2 nút nhanh, chỉ còn logo và ô tìm; cuộn lên là hiện lại.
// Header vẫn giữ nguyên chiều cao trong trang (phần dưới chỉ trong suốt, xem .is-compact trong style.css)
// → nội dung không nhảy, --header-h không đổi. Đang mở menu / thả xuống / bảng tìm (aria-expanded="true") thì không thu.
const compactMq = matchMedia('(max-width: 900px)');
let lastY = scrollY, compactTick = false;
function updateCompact() {
  compactTick = false;
  const y = scrollY, dy = y - lastY;
  const busy = !!siteHeader.querySelector('[aria-expanded="true"]');
  if (!compactMq.matches || busy || y < siteHeader.offsetHeight) siteHeader.classList.remove('is-compact');
  else if (dy > 4) siteHeader.classList.add('is-compact');
  else if (dy < -8) siteHeader.classList.remove('is-compact');
  if (Math.abs(dy) > 4) lastY = y;
}
addEventListener('scroll', () => { if (!compactTick) { compactTick = true; requestAnimationFrame(updateCompact); } }, { passive: true });
compactMq.addEventListener('change', updateCompact);
siteHeader.addEventListener('focusin', (e) => { if (e.target.closest('.main-nav')) siteHeader.classList.remove('is-compact'); });
/* ---------- 3. MENU + MEGA MENU ---------- */
const navList = $('#nav-list');
const mega = $('#mega');
const backdrop = $('#backdrop');
let openMenuId = null;

// Mục có href (VD Kiến thức) → link sang thẳng trang; mục không có href → nút mở mega menu
navList.innerHTML = NAV_ITEMS.map((item) => `
  ${item.sepBefore ? '<span class="nav-sep" aria-hidden="true"></span>' : ''}
  ${item.href
    ? `<a class="nav-btn nav-link ${item.main ? 'nav-btn--main' : ''}" href="${esc(item.href)}" data-nav="${item.id}">${item.icon ? icon(item.icon, 'icon icon--sm') : ''}${esc(item.label)}</a>`
    : `<button type="button" class="nav-btn ${item.main ? 'nav-btn--main' : ''}" data-menu="${item.id}" data-nav="${item.id}" aria-expanded="false" aria-controls="mega">
    ${item.icon ? icon(item.icon, 'icon icon--sm') : ''}${esc(item.label)}${icon('i-chev', 'icon icon--xs')}
  </button>`}`).join('') + `
  <a class="nav-btn nav-link" href="petshop.html" data-nav="petshop">${icon('i-bag', 'icon icon--sm')}Petshop</a>`;

// Đánh dấu mục đang ở (Petshop, Báo mất, Cộng đồng…) theo data-page của trang.
// Link thì là "trang hiện tại" (page); nút mở menu thì chỉ là "mục hiện tại" (true).
$$('[data-nav]').forEach((el) => {
  if (el.dataset.nav === PAGE) { el.classList.add('is-active'); el.setAttribute('aria-current', el.tagName === 'A' ? 'page' : 'true'); }
});
// Màn hẹp: hàng menu kéo ngang. Mép phải mờ dần khi còn mục phía sau (bỏ khi đã kéo tới cuối);
// mục đang ở nằm khuất bên phải (VD Petshop) thì kéo hàng menu tới đó lúc mở trang
const navFade = () => navList.classList.toggle('is-end', navList.scrollLeft + navList.clientWidth >= navList.scrollWidth - 2);
const navActive = $('.nav-btn.is-active', navList);
if (navActive) {
  const r = navActive.getBoundingClientRect(), box = navList.getBoundingClientRect();
  if (r.right > box.right) navList.scrollLeft += r.right - box.right + 24;
}
navList.addEventListener('scroll', navFade, { passive: true });
new ResizeObserver(navFade).observe(navList);
navFade();

// Link trong mega menu: { label, href } khi đã có trang, { label, soon: true } khi chưa có
// (nhãn "Sắp có"; bấm thì handler href="#" chung hiện toast data-demo)
const megaLink = (l) => (l.soon
  ? `<a href="#" class="is-soon" data-demo="${esc(l.label)} sắp ra mắt.">${esc(l.label)} <span class="soon">Sắp có</span></a>`
  : `<a href="${esc(l.href)}">${esc(l.label)}</a>`);

function renderMega(menu) {
  if (menu.type === 'cols') {
    const cols = menu.cols.map((col) => `
      <div class="mega__col">
        <a class="mega__col-title" href="${esc(col.href || '#')}">${esc(col.title)} ›</a>
        ${col.links.map(megaLink).join('')}
      </div>`).join('');
    return `
      <div class="container mega__cols">
        ${cols}
        <div class="mega__promo">
          <h3>${esc(menu.promo.title)}</h3>
          <p>${esc(menu.promo.desc)}</p>
          <a class="btn btn--primary btn--sm" href="${menu.promo.href || '#'}">${esc(menu.promo.cta)}</a>
        </div>
      </div>`;
  }
  const cards = menu.cards.map((c) => `
    <a class="mega-card" href="${c.href || '#'}">
      <span class="mega-card__icon">${icon('i-paw')}</span>
      <span class="mega-card__body">
        <span class="mega-card__title">${esc(c.title)}</span>
        <span class="mega-card__desc">${esc(c.desc)}</span>
        <span class="mega-card__cta">${esc(c.cta)} →</span>
      </span>
    </a>`).join('');
  return `
    <div class="container mega__cards-wrap">
      <div class="mega__cards">${cards}</div>
      <div class="mega__links">
        <span class="mega__links-label">${esc(menu.linksLabel)}</span>
        ${menu.links.map(megaLink).join('')}
      </div>
    </div>`;
}

function openMenu(id) {
  closeDropdowns();
  closeSearch();
  openMenuId = id;
  mega.innerHTML = renderMega(MEGA_MENUS[id]);
  mega.hidden = false;
  backdrop.hidden = false;
  $$('.nav-btn[data-menu]').forEach((btn) => btn.setAttribute('aria-expanded', String(btn.dataset.menu === id)));
}
function closeMenu() {
  openMenuId = null;
  mega.hidden = true;
  backdrop.hidden = true;
  $$('.nav-btn[data-menu]').forEach((btn) => btn.setAttribute('aria-expanded', 'false'));
}
navList.addEventListener('click', (e) => {
  const btn = e.target.closest('.nav-btn[data-menu]');
  if (!btn) return;
  const id = btn.dataset.menu;
  openMenuId === id ? closeMenu() : openMenu(id);
});
backdrop.addEventListener('click', closeMenu);

/* ---------- 4. MENU THẢ XUỐNG (HỖ TRỢ 24/7, THÔNG BÁO, TÀI KHOẢN), PHÍM ESC ---------- */
// Mỗi lúc chỉ mở 1 menu: mở cái này thì đóng cái kia (và đóng mega menu)
const dropdowns = [['#btn-help', '#help-menu'], ['#btn-notif', '#notif-menu'], ['#btn-account', '#account-menu']]
  .map(([b, m]) => ({ btn: $(b), menu: $(m) }))
  .filter((d) => d.btn);   // chưa đăng nhập thì không có menu tài khoản, chuông thông báo
paintNotifs();
// Màn hẹp: bảng thông báo cố định theo màn hình, mở ngay dưới nút chuông (header có thể xuống 2 dòng)
$('#btn-notif')?.addEventListener('click', (e) => {
  $('#notif-menu').style.setProperty('--notif-top', `${Math.round(e.currentTarget.getBoundingClientRect().bottom + 6)}px`);
});
// Bấm 1 thông báo: đánh dấu đã đọc rồi đi theo link · "Đánh dấu đã đọc hết": vẽ lại, giữ menu mở
$('#notif-menu')?.addEventListener('click', (e) => {
  const read = notifRead();
  const a = e.target.closest('[data-notif]');
  if (a) { read.add(a.dataset.notif); saveNotifRead(read); return; }
  if (e.target.closest('[data-notif-all]')) {
    notifList().forEach((n) => read.add(n.id));
    saveNotifRead(read);
    paintNotifs();
    $('#notif-menu .notif-head h2').setAttribute('tabindex', '-1');
    $('#notif-menu .notif-head h2').focus();   // nút vừa bấm bị khóa → đưa con trỏ về tiêu đề, không rơi khỏi menu
    showToast('Đã đánh dấu đã đọc tất cả thông báo.');
  }
});
function closeDropdowns() {
  dropdowns.forEach(({ btn, menu }) => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); });
}
dropdowns.forEach(({ btn, menu }) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = menu.hidden;
    closeMenu();
    closeDropdowns();
    closeSearch();   // bảng gợi ý tìm kiếm (mục 6): mở menu khác thì đóng
    menu.hidden = !willOpen;
    btn.setAttribute('aria-expanded', String(willOpen));
  });
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('.dropdown')) closeDropdowns();
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (openMenuId) { const btn = $(`.nav-btn[data-menu="${openMenuId}"]`); closeMenu(); btn.focus(); }
  const open = dropdowns.find((d) => !d.menu.hidden);
  if (open) { closeDropdowns(); open.btn.focus(); }
});

// Đăng xuất (demo): xóa phiên, giữ thông tin người nuôi để các form vẫn điền sẵn.
// Đang ở trang Tài khoản → về trang chủ; trang khác → tải lại để header về "Đăng nhập"
// (bỏ ?dangnhap=1 khỏi link nếu có, không thì tải lại sẽ tự đăng nhập lại).
// Nút nào có data-logout (menu header, menu trái trang Tài khoản) đều dùng chung.
$$('[data-logout]').forEach((btn) => btn.addEventListener('click', () => {
  Account.logout();   // BACKEND: POST /api/logout
  const url = new URL(location.href);
  url.searchParams.delete('dangnhap');
  if (PAGE === 'account') location.assign('index.html');
  else if (url.href !== location.href) location.replace(url.href);
  else location.reload();
}));

/* ---------- 5. GIỎ HÀNG ----------
   mypet_cart = [{ id, qty, opts }] – id sản phẩm trong shop-data.js, qty 1–99, opts = phân loại đã chọn { 'Cỡ': 'M …' }.
   Chỉ lưu id + số lượng: giá luôn lấy lại từ shop-data.js lúc hiện giỏ / thanh toán (giá trong trình duyệt không được tin).
   File này nạp trước shop-data.js nên ở đây chỉ kiểm tra dạng dữ liệu; cart.js bỏ món không còn bán / phân loại sai.
   Cùng sản phẩm + cùng phân loại = 1 dòng (cộng dồn số lượng). Bản thật: API giỏ hàng của backend. */
const Cart = {
  KEY: 'mypet_cart',
  MAX: 99,
  ok(it) {
    return !!it && Number.isInteger(it.id) && it.id > 0 && it.id < 1e6 && Number.isInteger(it.qty) && it.qty >= 1 && it.qty <= this.MAX
      && !!it.opts && typeof it.opts === 'object' && !Array.isArray(it.opts)
      && Object.entries(it.opts).every(([k, v]) => typeof v === 'string' && k.length <= 40 && v.length <= 60);
  },
  // Mã dòng: "id|Nhóm=giá trị;…" (nhóm xếp theo chữ cái)
  line: (it) => `${it.id}|${Object.keys(it.opts).sort().map((k) => `${k}=${it.opts[k]}`).join(';')}`,
  items() {
    return readList(this.KEY).filter((it) => this.ok(it));
  },
  save(list) {
    if (!writeJSON(this.KEY, list)) return false;
    this.render();
    return true;
  },
  count() { return this.items().reduce((s, it) => s + it.qty, 0); },
  // Thêm vào giỏ (cộng dồn, tối đa MAX mỗi dòng). Trả về số lượng của dòng sau khi thêm, hoặc 0 nếu không lưu được
  add(id, qty = 1, opts = {}) {
    const item = { id, qty, opts };
    if (!this.ok(item)) return 0;
    const list = this.items();
    const old = list.find((it) => this.line(it) === this.line(item));
    if (old) old.qty = Math.min(this.MAX, old.qty + qty); else list.push(item);
    return this.save(list) ? (old || item).qty : 0;
  },
  setQty(key, qty) {
    const list = this.items();
    const it = list.find((x) => this.line(x) === key);
    if (!it || !Number.isInteger(qty) || qty < 1) return false;
    it.qty = Math.min(this.MAX, qty);
    return this.save(list);
  },
  // Bỏ 1 dòng → trả về { item, at } để Hoàn tác (put) đặt lại đúng chỗ cũ
  remove(key) {
    const list = this.items();
    const at = list.findIndex((x) => this.line(x) === key);
    if (at < 0) return null;
    const [item] = list.splice(at, 1);
    return this.save(list) ? { item, at } : null;
  },
  put({ item, at }) {
    const list = this.items();
    if (list.some((x) => this.line(x) === this.line(item))) return this.add(item.id, item.qty, item.opts) > 0;
    list.splice(Math.min(at, list.length), 0, item);
    return this.save(list);
  },
  clear() { return this.save([]); },
  render() {
    const n = this.count();
    const badge = $('#cart-count');
    if (!badge) return;
    badge.textContent = n > this.MAX ? `${this.MAX}+` : n;
    badge.hidden = !n;   // giỏ trống: chỉ còn biểu tượng (giống chuông khi đã đọc hết)
    $('#cart-link').setAttribute('aria-label', n ? `Giỏ hàng, ${n} sản phẩm` : 'Giỏ hàng, chưa có sản phẩm');
  }
};
try { localStorage.removeItem('mypet_cart_count'); } catch (e) { /* bản cũ chỉ lưu số đếm: bỏ */ }
if (PAGE === 'petshop') { $('#cart-link').hidden = false; Cart.render(); }
// Tab khác đổi giỏ → số trên header cập nhật theo
window.addEventListener('storage', (e) => { if (e.key === Cart.KEY) Cart.render(); });

/* ---------- 6. TÌM KIẾM, NHẬN TIN, LINK DEMO ---------- */
// Trang nào tự xử lý Enter ở ô tìm trên header thì gán hàm vào đây.
// VD vets.html: tìm → lọc danh sách cơ sở (xem assets/js/pages/vets.js). Chọn tỉnh / thành nằm ngay trên trang đó.
const SiteSearch = { onSearch: null };

/* Bảng gợi ý khi bấm vào ô tìm (đồng bộ màn "Tìm kiếm trên MyPet" của app):
   ô trống → Bé của tôi (đã đăng nhập) · Tìm gần đây · 8 ô dịch vụ
   đang gõ → tra cứu mã (PetID / số microchip 15 số) · bé khớp tên / PetID · cơ sở thú y · ô dịch vụ khớp
   Gõ không cần dấu. ↑↓ chọn, Enter mở, Esc đóng. Chỉ dùng dữ liệu data.js (trang nào cũng nạp).
   Enter khi chưa chọn dòng nào: trang có SiteSearch.onSearch tự xử lý (VD vets.html lọc danh sách), không thì mở dòng đầu. */
// Ô dịch vụ (cùng thứ tự app). Web chưa có trang thì trỏ trang gần nhất; Pet Cafe chưa có gì → "Sắp có"
const SEARCH_TILES = [
  { label: 'Thú y', icon: 'i-steth', href: 'vets.html', keys: 'phong kham benh vien bac si cap cuu tiem phong xet nghiem' },
  { label: 'Spa', icon: 'i-spa', href: 'vets.html?service=spa', keys: 'grooming tam cat tia long lam dep' },
  { label: 'Pet Hotel', icon: 'i-home', href: 'vets.html?stay=1', keys: 'khach san luu tru gui trong' },
  { label: 'TT Cứu hộ', icon: 'i-shield-heart', href: 'adopt.html', keys: 'trung tam cuu ho nhan nuoi' },
  { label: 'Cộng đồng', icon: 'i-users', href: 'lost.html', keys: 'that lac mat tim thay tha rong' },
  { label: 'Kiến thức', icon: 'i-book', href: 'knowledge.html', keys: 'blog bai viet cam nang' },
  { label: 'Pet Shop', icon: 'i-bag', href: 'petshop.html', keys: 'petshop cua hang mua thuc an hat pate do choi phu kien' },
  { label: 'Pet Cafe', icon: 'i-cup', soon: true, keys: 'cafe ca phe' }
];
const SEARCH_RECENT_KEY = 'mypet_search_recent';   // tối đa 5 chuỗi, mới nhất trước
function searchRecent() {
  return readList(SEARCH_RECENT_KEY).filter((s) => typeof s === 'string' && s.trim() && s.length <= 60).slice(0, 5);
}
function rememberSearch(q) {
  q = q.trim().slice(0, 60);
  if (!q) return;
  const list = [q, ...searchRecent().filter((s) => foldText(s) !== foldText(q))].slice(0, 5);
  writeJSON(SEARCH_RECENT_KEY, list);
}
// Mã dán vào ô: PetID MP-… hoặc số microchip 15 số (bỏ dấu cách, gạch, chấm) → trang Tra cứu (petid-lookup.html?code=)
function searchCode(q) {
  const c = q.replace(/\s+/g, '').toUpperCase();
  if (/^MP-[0-9A-F]{32}$/.test(c)) return { code: c, label: 'Tra cứu mã PetID' };
  const d = c.replace(/[.\-:/*_]/g, '');
  if (/^\d{15}$/.test(d)) return { code: d, label: 'Tra cứu số microchip' };
  return null;
}

const sForm = $('#search-form');
const sInput = $('#search-input');
const sPanel = $('#search-panel');
let sActive = -1;   // dòng đang chọn bằng phím ↑↓ (-1 = chưa chọn)
const sItems = () => $$('[data-sr]', sPanel);
const sGroup = (title, body, extra = '') =>
  `<div class="ssearch__group" role="group" aria-label="${esc(title)}"><div class="ssearch__head"><span>${esc(title)}</span>${extra}</div>${body}</div>`;
const sRow = (href, iconHtml, title, sub = '') => `
  <a class="ssearch__row" role="option" data-sr href="${href}">${iconHtml}
    <span class="ssearch__text"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${icon('i-chev', 'icon icon--xs ssearch__go')}</a>`;
const sBadge = (id) => `<span class="ssearch__ico">${icon(id)}</span>`;
const sTile = (t) => t.soon
  ? `<button type="button" class="ssearch__tile" role="option" data-sr data-soon="${esc(t.label)}">${icon(t.icon)}<span>${esc(t.label)}</span><em>Sắp có</em></button>`
  : `<a class="ssearch__tile" role="option" data-sr href="${t.href}">${icon(t.icon)}<span>${esc(t.label)}</span></a>`;
const sWords = (q) => foldText(q).split(/\s+/).filter(Boolean);
const sHit = (words, ...fields) => { const hay = foldText(fields.join(' ')); return words.every((w) => hay.includes(w)); };
// Ô dịch vụ: mỗi chữ gõ phải là đầu 1 từ khóa ("mi" không khớp "grooming")
const sHitStart = (words, ...fields) => { const list = foldText(fields.join(' ')).split(/\s+/); return words.every((w) => list.some((k) => k.startsWith(w))); };

function renderSearch() {
  const q = sInput.value.trim();
  const words = sWords(q);
  const pets = Account.loggedIn() ? ACCOUNT_PETS : [];
  const petRow = (p) => sRow(`pet-profile.html?pet=${encodeURIComponent(p.id)}`, petPic(p, 'ssearch__pet'), p.name, shortPetId(p.petId));
  let html = '';
  if (!words.length) {
    if (pets.length) {
      const more = pets.length > 4 ? `<a class="ssearch__link" href="my-pets.html">Xem tất cả ${pets.length} bé</a>` : '';
      html += sGroup('Bé của tôi', pets.slice(0, 4).map(petRow).join(''), more);
    } else if (!Account.loggedIn()) {
      html += sGroup('Bé của tôi', sRow(loginUrl(location.pathname.split('/').pop() + location.search), sBadge('i-paw'), 'Đăng nhập để xem nhanh hồ sơ các bé'));
    }
    const recent = searchRecent();
    if (recent.length) {
      html += sGroup('Tìm gần đây', `<div class="ssearch__chips">${recent.map((s) =>
        `<button type="button" class="ssearch__chip" role="option" data-sr data-recent="${esc(s)}">${icon('i-clock', 'icon icon--xs')}${esc(s)}</button>`).join('')}</div>`,
      '<button type="button" class="ssearch__link" data-recent-clear>Xóa</button>');
    }
    html += sGroup('Dịch vụ', `<div class="ssearch__tiles">${SEARCH_TILES.map(sTile).join('')}</div>`);
  } else {
    const code = searchCode(q);
    if (code) html += sGroup('Tra cứu', sRow(`petid-lookup.html?code=${encodeURIComponent(code.code)}`, sBadge('i-qr'), code.label, code.code));
    const myPets = pets.filter((p) => sHit(words, p.name, p.petId, p.breed || '', p.speciesLabel || ''));
    if (myPets.length) html += sGroup('Bé của tôi', myPets.slice(0, 5).map(petRow).join(''));
    // Khớp tên / quận luôn tính và xếp trước; khớp địa chỉ / tỉnh chỉ khi gõ từ 3 ký tự (gõ "mi" không ra cả loạt "Hồ Chí Minh")
    const byName = (c) => sHit(words, c.name, c.district || '');
    const wide = words.join('').length >= 3;
    const clinics = CLINICS.filter((c) => byName(c) || (wide && sHit(words, c.name, c.address || '', c.district || '', c.province || '')))
      .sort((a, b) => byName(b) - byName(a));
    if (clinics.length) {
      // vets.html lọc theo 1 tỉnh: "Xem tất cả" mở tỉnh có nhiều cơ sở khớp nhất
      const count = {};
      clinics.forEach((c) => { count[c.province] = (count[c.province] || 0) + 1; });
      const [prov, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
      const all = `<a class="ssearch__link" href="vets.html?q=${encodeURIComponent(q)}&province=${encodeURIComponent(prov)}">Xem ${n} cơ sở${Object.keys(count).length > 1 ? ` ở ${esc(prov)}` : ''}</a>`;
      html += sGroup('Cơ sở thú y', clinics.slice(0, 4).map((c) => sRow(`vet-detail.html?id=${encodeURIComponent(c.id)}`, sBadge('i-steth'), c.name, c.address || c.province)).join(''), all);
    }
    const tiles = SEARCH_TILES.filter((t) => sHitStart(words, t.label, t.keys));
    if (tiles.length) html += sGroup('Dịch vụ', `<div class="ssearch__tiles">${tiles.map(sTile).join('')}</div>`);
    if (!html) html = `<p class="ssearch__empty">Chưa thấy kết quả cho “${esc(q)}”. Thử tên bé, mã PetID, tên hoặc quận của cơ sở thú y.</p>`;
  }
  sPanel.innerHTML = html;
  sItems().forEach((el, i) => { el.id = `ss-${i}`; });
  sActive = -1;
  sInput.removeAttribute('aria-activedescendant');
}
function placeSearch() {
  const r = sForm.getBoundingClientRect();
  const narrow = innerWidth <= 600;
  const left = narrow ? 12 : r.left;
  const width = narrow ? innerWidth - 24 : Math.min(Math.max(r.width, 440), innerWidth - left - 12);
  const top = Math.round(r.bottom + 8);
  Object.assign(sPanel.style, { top: `${top}px`, left: `${Math.round(left)}px`, width: `${Math.round(width)}px`, maxHeight: `${innerHeight - top - 12}px` });
}
function openSearch() {
  if (sPanel.hidden) { closeMenu(); closeDropdowns(); renderSearch(); }
  sPanel.hidden = false;
  sInput.setAttribute('aria-expanded', 'true');
  placeSearch();
}
function closeSearch() {
  if (!sPanel || sPanel.hidden) return;
  sPanel.hidden = true;
  sInput.setAttribute('aria-expanded', 'false');
  sInput.removeAttribute('aria-activedescendant');
  sActive = -1;
}
function moveSearch(step) {
  const items = sItems();
  if (!items.length) return;
  items[sActive]?.classList.remove('is-active');
  sActive = ((sActive + 1 + step + items.length + 1) % (items.length + 1)) - 1;   // đi vòng, qua cả "chưa chọn" (-1)
  if (sActive < 0) { sInput.removeAttribute('aria-activedescendant'); return; }
  items[sActive].classList.add('is-active');
  items[sActive].scrollIntoView({ block: 'nearest' });
  sInput.setAttribute('aria-activedescendant', items[sActive].id);
}

sInput.addEventListener('focus', openSearch);
sInput.addEventListener('click', openSearch);   // đã đóng bằng Esc mà con trỏ vẫn trong ô → bấm lại là mở
sInput.addEventListener('input', () => { renderSearch(); openSearch(); });
sInput.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (sPanel.hidden) openSearch();
    moveSearch(e.key === 'ArrowDown' ? 1 : -1);
  } else if (e.key === 'Escape' && !sPanel.hidden) {
    e.preventDefault();   // đóng bảng, giữ chữ đã gõ (Esc lần nữa mới xóa ô như mặc định)
    closeSearch();
  }
});
sPanel.addEventListener('mousedown', (e) => { if (e.target.closest('[data-sr], button, a')) e.preventDefault(); });   // bấm dòng không làm ô mất con trỏ
sPanel.addEventListener('click', (e) => {
  const clear = e.target.closest('[data-recent-clear]');
  if (clear) { try { localStorage.removeItem(SEARCH_RECENT_KEY); } catch (err) { /* bỏ qua */ } renderSearch(); sInput.focus(); return; }
  const recent = e.target.closest('[data-recent]');
  if (recent) { sInput.value = recent.dataset.recent; renderSearch(); sInput.focus(); return; }
  const soon = e.target.closest('[data-soon]');
  if (soon) { showToast(`${soon.dataset.soon}: tính năng đang phát triển.`); return; }
  if (e.target.closest('a[href]')) { rememberSearch(sInput.value); closeSearch(); }
});
sForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const items = sItems();
  if (!sPanel.hidden && items[sActive]) { items[sActive].click(); return; }
  const q = sInput.value.trim();
  if (!q) { sInput.focus(); openSearch(); return; }
  rememberSearch(q);
  const code = searchCode(q);
  if (code) { location.assign(`petid-lookup.html?code=${encodeURIComponent(code.code)}`); return; }
  if (SiteSearch.onSearch) { closeSearch(); SiteSearch.onSearch(q); return; }
  renderSearch();
  openSearch();
  const first = sItems().find((el) => el.matches('a[href]'));
  if (first) location.assign(first.href);
});
document.addEventListener('click', (e) => { if (!e.target.closest('#search-panel, #search-form')) closeSearch(); });
sForm.addEventListener('focusout', (e) => { if (e.relatedTarget && !e.relatedTarget.closest('#search-panel, #search-form')) closeSearch(); });
sPanel.addEventListener('focusout', (e) => { if (e.relatedTarget && !e.relatedTarget.closest('#search-panel, #search-form')) closeSearch(); });
window.addEventListener('resize', () => { if (!sPanel.hidden) placeSearch(); });
window.addEventListener('scroll', () => { if (!sPanel.hidden) placeSearch(); }, { passive: true });

$('#newsletter').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = $('#nl-email').value.trim();
  const error = $('#nl-error');
  if (!isEmail(email)) { error.textContent = 'Vui lòng nhập email hợp lệ.'; $('#nl-email').focus(); return; }
  if (!$('#nl-consent').checked) { error.textContent = 'Vui lòng đồng ý với Chính sách bảo mật.'; $('#nl-consent').focus(); return; }
  error.textContent = '';
  e.target.reset();
  showToast('Đăng ký thành công. MyPet sẽ gửi kiến thức chăm sóc thú cưng qua email của bạn.');
});

// Link href="#" (trang chưa làm) hiện thông báo nhỏ thay vì nhảy lên đầu trang
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href="#"]');
  if (!link) return;
  e.preventDefault();
  const name = link.textContent.replace(/\s+/g, ' ').replace('→', '').trim();
  showToast(link.dataset.demo || `"${name}" sắp ra mắt.`);
});
