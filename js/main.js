/* =========================================================
   MYPET – TƯƠNG TÁC TRANG CHỦ (JavaScript thuần, không thư viện)
   1. Tiện ích chung        5. Cơ sở thú y + bộ lọc
   2. Header + mega menu    6. Thất lạc, bài viết, hồ sơ mẫu
   3. Hỗ trợ 24/7           7. Form tìm kiếm, nhận tin
   4. Banner tự chạy        8. Link chưa có trang (bản demo)
   ========================================================= */

/* ---------- 1. TIỆN ÍCH CHUNG ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Chống chèn mã độc khi đưa chữ vào HTML (dữ liệu thật sau này lấy từ API)
const esc = (str) => String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (id, cls = 'icon') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const orTodo = (value, placeholder) => (value === null || value === undefined ? placeholder : value);

let toastTimer;
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
}

/* ---------- 2. HEADER + MEGA MENU ---------- */
const navList = $('#nav-list');
const mega = $('#mega');
const backdrop = $('#backdrop');
let openMenuId = null;

navList.innerHTML = NAV_ITEMS.map((item) => `
  ${item.sepBefore ? '<span class="nav-sep" aria-hidden="true"></span>' : ''}
  <button type="button" class="nav-btn ${item.main ? 'nav-btn--main' : ''}" data-menu="${item.id}" aria-expanded="false" aria-controls="mega">
    ${item.icon ? icon(item.icon, 'icon icon--sm') : ''}${esc(item.label)}${icon('i-chev', 'icon icon--xs')}
  </button>`).join('');

function renderMega(menu) {
  if (menu.type === 'cols') {
    const cols = menu.cols.map((col) => `
      <div class="mega__col">
        <a class="mega__col-title" href="#">${esc(col.title)} ›</a>
        ${col.links.map((l) => `<a href="#">${esc(l)}</a>`).join('')}
      </div>`).join('');
    return `
      <div class="container mega__cols">
        ${cols}
        <div class="mega__promo">
          <h3>${esc(menu.promo.title)}</h3>
          <p>${esc(menu.promo.desc)}</p>
          <a class="btn btn--primary btn--sm" href="#">${esc(menu.promo.cta)}</a>
        </div>
      </div>`;
  }
  // type === 'cards'
  const cards = menu.cards.map((c) => `
    <a class="mega-card" href="#">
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
        ${menu.links.map((l) => `<a href="#">${esc(l)}</a>`).join('')}
      </div>
    </div>`;
}

function openMenu(id) {
  closeHelp();
  openMenuId = id;
  mega.innerHTML = renderMega(MEGA_MENUS[id]);
  mega.hidden = false;
  backdrop.hidden = false;
  $$('.nav-btn').forEach((btn) => btn.setAttribute('aria-expanded', String(btn.dataset.menu === id)));
}

function closeMenu() {
  openMenuId = null;
  mega.hidden = true;
  backdrop.hidden = true;
  $$('.nav-btn').forEach((btn) => btn.setAttribute('aria-expanded', 'false'));
}

navList.addEventListener('click', (e) => {
  const btn = e.target.closest('.nav-btn');
  if (!btn) return;
  const id = btn.dataset.menu;
  openMenuId === id ? closeMenu() : openMenu(id);
});
backdrop.addEventListener('click', closeMenu);

/* ---------- 3. HỖ TRỢ 24/7 ---------- */
const helpBtn = $('#btn-help');
const helpMenu = $('#help-menu');

function closeHelp() {
  helpMenu.hidden = true;
  helpBtn.setAttribute('aria-expanded', 'false');
}
helpBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const willOpen = helpMenu.hidden;
  closeMenu();
  helpMenu.hidden = !willOpen;
  helpBtn.setAttribute('aria-expanded', String(willOpen));
});
document.addEventListener('click', (e) => {
  if (!helpMenu.hidden && !e.target.closest('.dropdown')) closeHelp();
});

// Phím Esc đóng mọi menu đang mở
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (openMenuId) { const btn = $(`.nav-btn[data-menu="${openMenuId}"]`); closeMenu(); btn.focus(); }
  if (!helpMenu.hidden) { closeHelp(); helpBtn.focus(); }
});

/* ---------- 4. BANNER TỰ CHẠY ---------- */
// Đo chiều cao header để màn hình đầu tiên vừa khít (CSS dùng biến --header-h)
const siteHeader = $('#site-header');
function updateHeaderHeight() {
  document.documentElement.style.setProperty('--header-h', siteHeader.offsetHeight + 'px');
}
updateHeaderHeight();
new ResizeObserver(updateHeaderHeight).observe(siteHeader);

const SLIDE_MS = 5000;              // mỗi slide hiện 5 giây
const hero = $('#hero');
const slides = $$('.hero__slide', hero);
const dots = $$('.hero__dot', hero);
let current = 0;
let elapsed = 0;
let lastTime = null;
let pausedByHover = false;
let pausedByFocus = false;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function goTo(index) {
  current = (index + slides.length) % slides.length;
  elapsed = 0;
  slides.forEach((s, i) => {
    s.classList.toggle('is-active', i === current);
    s.setAttribute('aria-hidden', String(i !== current));
    // Không cho nhấn Tab vào nút của slide đang ẩn
    $$('a, button', s).forEach((el) => { el.tabIndex = i === current ? 0 : -1; });
  });
  dots.forEach((d, i) => d.setAttribute('aria-current', String(i === current)));
  paintBars();
}

function paintBars() {
  const progress = Math.min(elapsed / SLIDE_MS, 1);
  dots.forEach((d, i) => {
    const fill = i < current ? 1 : i === current ? progress : 0;
    $('.hero__fill', d).style.width = (fill * 100) + '%';
  });
}

function tick(time) {
  if (lastTime === null) lastTime = time;
  const delta = time - lastTime;
  lastTime = time;
  const paused = reduceMotion || pausedByHover || pausedByFocus || document.hidden;
  if (!paused) {
    elapsed += delta;
    if (elapsed >= SLIDE_MS) goTo(current + 1);
    else paintBars();
  }
  requestAnimationFrame(tick);
}

dots.forEach((d) => d.addEventListener('click', () => goTo(Number(d.dataset.go))));
hero.addEventListener('mouseenter', () => { pausedByHover = true; });
hero.addEventListener('mouseleave', () => { pausedByHover = false; });
hero.addEventListener('focusin', (e) => { pausedByFocus = e.target.matches(':focus-visible'); });   // chỉ dừng khi dùng bàn phím
hero.addEventListener('focusout', () => { pausedByFocus = false; });

goTo(0);
requestAnimationFrame(tick);

/* ---------- 5. CƠ SỞ THÚ Y + BỘ LỌC ---------- */
const filters = {
  sort: 'near',             // 'near' | 'rating' | null
  area: '',
  distance: '',
  services: [],
  species: [],
  openNow: false,
  emergency247: false,
  inpatient: false,
  rating4: false
};

const panel = $('#filter-panel');
const filterBtn = $('#btn-filter');

// Tạo các ô tích từ dữ liệu
$('#f-services').insertAdjacentHTML('beforeend', FILTER_OPTIONS.services
  .map((s) => `<label class="check"><input type="checkbox" name="services" value="${esc(s)}"> ${esc(s)}</label>`).join(''));
$('#f-species').insertAdjacentHTML('beforeend', FILTER_OPTIONS.species
  .map((s) => `<label class="check"><input type="checkbox" name="species" value="${esc(s)}"> ${esc(s)}</label>`).join(''));

function matches(clinic) {
  // Trường có giá trị null = chưa có dữ liệu → không khẳng định là phù hợp
  if (filters.area && clinic.district !== filters.area) return false;
  if (filters.distance && !(clinic.distanceKm !== null && clinic.distanceKm <= Number(filters.distance))) return false;
  if (filters.services.some((s) => !clinic.services.includes(s))) return false;
  if (filters.species.length && !(clinic.species && filters.species.every((s) => clinic.species.includes(s)))) return false;
  if (filters.openNow && clinic.openNow !== true) return false;
  if (filters.emergency247 && clinic.emergency247 !== true) return false;
  if (filters.inpatient && clinic.inpatient !== true) return false;
  if (filters.rating4 && !(clinic.rating !== null && clinic.rating >= 4)) return false;
  return true;
}

function sortClinics(list) {
  const key = filters.sort === 'rating' ? 'rating' : filters.sort === 'near' ? 'distanceKm' : null;
  if (!key) return list;
  const dir = key === 'rating' ? -1 : 1;
  // Cơ sở chưa có dữ liệu xếp cuối, giữ nguyên thứ tự gốc
  return [...list].sort((a, b) => {
    if (a[key] === null && b[key] === null) return 0;
    if (a[key] === null) return 1;
    if (b[key] === null) return -1;
    return (a[key] - b[key]) * dir;
  });
}

function clinicCard(c) {
  const rating = c.rating === null ? '★ [Điểm]' : `★ ${c.rating.toFixed(1)}`;
  const distance = c.distanceKm === null ? '[Khoảng cách]' : `${c.distanceKm} km`;
  const hours = orTodo(c.hours, '[Giờ mở cửa]');
  const badges = [];
  if (c.emergency247) badges.push('Cấp cứu 24/7');
  if (c.inpatient) badges.push('Có nội trú');
  return `
    <article class="card">
      <div class="card__img">Ảnh cơ sở</div>
      <div class="card__body">
        <h3 class="card__title">${esc(c.name)}</h3>
        <div class="card__meta">${esc(rating)} · ${esc(distance)} · ${esc(hours)}</div>
        <div class="card__tags">
          ${c.services.map((s) => `<span class="tag">${esc(s)}</span>`).join('')}
          ${badges.length ? badges.map((b) => `<span class="tag">${esc(b)}</span>`).join('') : '<span class="tag tag--todo">[Năng lực đã xác minh]</span>'}
        </div>
        <div class="card__addr">${esc(c.address)}</div>
        <div class="card__actions">
          <a class="btn btn--outline btn--sm" href="#">Xem chi tiết</a>
          <a class="btn btn--primary btn--sm" href="tel:${esc(c.phone)}">Gọi đặt lịch</a>
        </div>
      </div>
    </article>`;
}

function activeFilterCount() {
  return (filters.area ? 1 : 0) + (filters.distance ? 1 : 0) + filters.services.length + filters.species.length
    + ['openNow', 'emergency247', 'inpatient', 'rating4'].filter((k) => filters[k]).length;
}

function renderClinics() {
  const result = sortClinics(CLINICS.filter(matches));
  const list = $('#vet-list');
  if (result.length) {
    list.innerHTML = result.map(clinicCard).join('');
  } else {
    list.innerHTML = `
      <div class="empty-state">
        <strong>Chưa có cơ sở phù hợp</strong>
        <p class="muted">Dữ liệu về năng lực, giờ mở cửa và đánh giá của các cơ sở đang chờ MyPet cập nhật.</p>
        <button type="button" class="btn btn--outline btn--sm" data-action="reset-filters">Xóa bộ lọc</button>
      </div>`;
  }
  $('#vet-result').textContent = `Đang hiện ${result.length} / ${CLINICS.length} cơ sở`;

  const count = activeFilterCount();
  const badge = $('#filter-count');
  badge.hidden = count === 0;
  badge.textContent = count;

  // Đồng bộ trạng thái chip lọc nhanh
  $$('.chip[data-chip]').forEach((chip) => {
    const key = chip.dataset.chip;
    const on = key === 'near' || key === 'rating' ? filters.sort === key : filters[key];
    chip.setAttribute('aria-pressed', String(on));
  });
}

// Chip lọc nhanh
$$('.chip[data-chip]').forEach((chip) => {
  chip.addEventListener('click', () => {
    const key = chip.dataset.chip;
    if (key === 'near' || key === 'rating') filters.sort = filters.sort === key ? null : key;
    else filters[key] = !filters[key];
    renderClinics();
  });
});

// Đưa trạng thái hiện tại vào bảng lọc khi mở
function fillPanel() {
  panel.area.value = filters.area;
  panel.distance.value = filters.distance;
  $$('input[name="services"]', panel).forEach((i) => { i.checked = filters.services.includes(i.value); });
  $$('input[name="species"]', panel).forEach((i) => { i.checked = filters.species.includes(i.value); });
  ['openNow', 'emergency247', 'inpatient', 'rating4'].forEach((k) => { panel[k].checked = filters[k]; });
}

function togglePanel(open) {
  panel.hidden = !open;
  filterBtn.setAttribute('aria-expanded', String(open));
  if (open) { fillPanel(); panel.area.focus(); }
}

filterBtn.addEventListener('click', () => togglePanel(panel.hidden));

panel.addEventListener('submit', (e) => {
  e.preventDefault();                     // không tải lại trang
  filters.area = panel.area.value;
  filters.distance = panel.distance.value;
  filters.services = $$('input[name="services"]:checked', panel).map((i) => i.value);
  filters.species = $$('input[name="species"]:checked', panel).map((i) => i.value);
  ['openNow', 'emergency247', 'inpatient', 'rating4'].forEach((k) => { filters[k] = panel[k].checked; });
  togglePanel(false);
  renderClinics();
  filterBtn.focus();
});

function resetFilters() {
  Object.assign(filters, { sort: 'near', area: '', distance: '', services: [], species: [], openNow: false, emergency247: false, inpatient: false, rating4: false });
  fillPanel();
  renderClinics();
}
$('#btn-filter-reset').addEventListener('click', resetFilters);
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-action="reset-filters"]')) resetFilters();
});

renderClinics();

/* ---------- 6. THẤT LẠC, BÀI VIẾT, HỒ SƠ MẪU ---------- */
$('#lost-list').innerHTML = LOST_PETS.map((p) => `
  <article class="lost-card">
    <div class="lost-card__img">Ảnh bé</div>
    <div class="lost-card__body">
      <div class="lost-card__name">${esc(orTodo(p.name, '[Tên bé]'))} · ${esc(orTodo(p.kind, '[Loài, giống]'))}</div>
      <div class="muted">Mất tại ${esc(orTodo(p.place, '[Phường, quận]'))} · ${esc(orTodo(p.time, '[Thời gian]'))}</div>
      <a class="btn btn--sm" href="#" data-demo="Báo đã thấy bé cần backend: lưu tin và gửi thông báo cho chủ nuôi.">Tôi đã thấy bé</a>
    </div>
  </article>`).join('');

$('#post-list').innerHTML = POSTS.map((p) => `
  <article class="card">
    <div class="card__img card__img--warm">Ảnh minh họa</div>
    <div class="card__body">
      <span class="post-tag">${esc(p.tag)}</span>
      <h3 class="card__title">${esc(p.title)}</h3>
      <p class="post-desc">${esc(p.desc)}</p>
      <a class="link-strong" href="#">Đọc tiếp →</a>
    </div>
  </article>`).join('');

// Tab trong thẻ hồ sơ mẫu (dùng được cả bằng phím mũi tên)
const tabs = $$('.tab');
function selectTab(tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    $('#' + t.getAttribute('aria-controls')).hidden = !on;
  });
  tab.focus();
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') selectTab(tabs[(i + 1) % tabs.length]);
    if (e.key === 'ArrowLeft') selectTab(tabs[(i - 1 + tabs.length) % tabs.length]);
  });
});

/* ---------- 7. FORM TÌM KIẾM, NHẬN TIN ---------- */
$('#search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = $('#search-input').value.trim();
  if (!q) { $('#search-input').focus(); return; }
  showToast(`Tìm "${q}" cần backend: tra cứu cơ sở, sản phẩm và bài viết trong database.`);
});

$('#btn-location').addEventListener('click', () => {
  showToast('Chọn khu vực: bản demo đang cố định Hà Nội.');
});

$('#newsletter').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = $('#nl-email').value.trim();
  const error = $('#nl-error');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { error.textContent = 'Vui lòng nhập email hợp lệ.'; $('#nl-email').focus(); return; }
  if (!$('#nl-consent').checked) { error.textContent = 'Vui lòng đồng ý với Chính sách bảo mật.'; $('#nl-consent').focus(); return; }
  error.textContent = '';
  e.target.reset();
  showToast('Đăng ký thành công (demo). Bản thật cần backend để lưu email.');
});

/* ---------- 8. LINK CHƯA CÓ TRANG (BẢN DEMO) ---------- */
// Link href="#" sẽ không nhảy lên đầu trang mà hiện thông báo nhỏ
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href="#"]');
  if (!link) return;
  e.preventDefault();
  const name = link.textContent.replace(/\s+/g, ' ').replace('→', '').trim();
  showToast(link.dataset.demo || `"${name}" chưa có trang trong bản demo.`);
});
