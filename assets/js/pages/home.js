/* Home page (index.html). Header, footer, cart and search live in layout.js.
   3 Layout from settings · 4 Auto banner · 5 Vet clinics and filters · 6 Lost pets, articles, sample profile */

/* 3. Layout from Settings › Home. The block and shortcut lists live in prefs.js
   (UIPrefs.HOME_BLOCKS, UIPrefs.SHORTCUTS); users pick them on account.html. The banner stays first;
   data-home-block blocks follow in the chosen order, before the "Tùy chỉnh trang chủ" link and the
   "Gia nhập cộng đồng" block (always last). Runs before home-fullscreen.js, so nothing flickers. */
(() => {
  const p = UIPrefs.get();
  const rest = $('#home-rest');
  const tune = $('#home-tune');
  p.homeOrder.forEach((id) => {
    const block = $(`[data-home-block="${id}"]`, rest);
    if (!block) return;
    rest.insertBefore(block, tune);
    block.hidden = p.homeHidden.includes(id);
  });
  $('.quick-wrap').hidden = p.quickOff;
  $('#home-quick').innerHTML = p.shortcuts.map((id) => UIPrefs.SHORTCUTS.find((s) => s.id === id))
    .map((s) => `<a class="quick__item" href="${s.href}"><span class="quick__icon">${icon(s.icon)}</span>${esc(s.label)}</a>`).join('');
  tune.hidden = !Account.loggedIn();   // the settings page needs login
})();

/* 4. Auto banner */
// Measure the header so the first screen fits exactly (CSS reads --header-h)

const SLIDE_MS = 5000;              // 5 seconds per slide
const hero = $('#hero');
const slides = $$('.hero__slide', hero);
const dots = $$('.hero__dot', hero);
let current = 0;
let elapsed = 0;
let lastTime = null;
let pausedByHover = false;
let pausedByFocus = false;
// Device or settings ask for reduced motion: the banner stays
// still (checked every time, so a change applies at once)
const reduceMotion = () => UIPrefs.reduced();

function goTo(index) {
  current = (index + slides.length) % slides.length;
  elapsed = 0;
  slides.forEach((s, i) => {
    s.classList.toggle('is-active', i === current);
    s.setAttribute('aria-hidden', String(i !== current));
    // Keep Tab out of hidden slides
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
  const paused = reduceMotion() || pausedByHover || pausedByFocus || document.hidden;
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
hero.addEventListener('focusin', (e) => { pausedByFocus = e.target.matches(':focus-visible'); });   // pause only for keyboard focus
hero.addEventListener('focusout', () => { pausedByFocus = false; });

goTo(0);
requestAnimationFrame(tick);

/* 5. Vet clinics and filters */
const filters = {
  sort: 'near',
  area: '',
  distance: '',
  services: [],
  species: [],
  openNow: false,
  emergency247: false,
  inpatient: false,
  rating4: false
};
// No clinic has coordinates yet: hide the "Gần bạn" chip
// and the distance filter (they would show an empty list)
if (!CLINICS.some((c) => c.distanceKm !== null)) {
  [$('.chip[data-chip="near"]'), $('#f-distance'), $('label[for="f-distance"]')].forEach((el) => { if (el) el.hidden = true; });
}

const panel = $('#filter-panel');
const filterBtn = $('#btn-filter');

// Build checkboxes and the area list from the data
$('#f-services').insertAdjacentHTML('beforeend', FILTER_OPTIONS.services
  .map((s) => `<label class="check"><input type="checkbox" name="services" value="${esc(s.label)}"> ${esc(s.label)}</label>`).join(''));
$('#f-species').insertAdjacentHTML('beforeend', FILTER_OPTIONS.species
  .map((s) => `<label class="check"><input type="checkbox" name="species" value="${esc(s.label)}"> ${esc(s.label)}</label>`).join(''));
$('#f-area').insertAdjacentHTML('beforeend', [...new Set(CLINICS.map((c) => c.district).filter(Boolean))]
  .sort((a, b) => a.localeCompare(b, 'vi')).map((d) => `<option>${esc(d)}</option>`).join(''));

function matches(clinic) {
  // A null field means no data, so it never counts as a match
  if (filters.area && clinic.district !== filters.area) return false;
  if (filters.distance && !(clinic.distanceKm !== null && clinic.distanceKm <= Number(filters.distance))) return false;
  if (filters.services.some((s) => !clinic.services.includes(s))) return false;
  if (filters.species.length && !(clinic.species && filters.species.every((s) => clinic.species.includes(s)))) return false;
  if (filters.openNow && isOpenNow(clinic) !== true) return false;
  if (filters.emergency247 && clinic.emergency247 !== true) return false;
  if (filters.inpatient && clinic.inpatient !== true) return false;
  if (filters.rating4 && !(clinic.rating !== null && clinic.rating >= 4)) return false;
  return true;
}

// Clinic card (clinicCard), sorting (sortClinics), opening hours (isOpenNow) live in clinic.js
const HOME_LIMIT = 5;   // 5 clinics on the home page (one row); the full list is on vets.html

function activeFilterCount() {
  return (filters.area ? 1 : 0) + (filters.distance ? 1 : 0) + filters.services.length + filters.species.length
    + ['openNow', 'emergency247', 'inpatient', 'rating4'].filter((k) => filters[k]).length;
}

function renderClinics() {
  const result = sortClinics(CLINICS.filter(matches), filters.sort).slice(0, HOME_LIMIT);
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

  // Sync the quick filter chips
  $$('.chip[data-chip]').forEach((chip) => {
    const key = chip.dataset.chip;
    const on = key === 'near' || key === 'rating' ? filters.sort === key : filters[key];
    chip.setAttribute('aria-pressed', String(on));
  });
}

// Quick filter chips
$$('.chip[data-chip]').forEach((chip) => {
  chip.addEventListener('click', () => {
    const key = chip.dataset.chip;
    if (key === 'near' || key === 'rating') filters.sort = filters.sort === key ? null : key;
    else filters[key] = !filters[key];
    renderClinics();
  });
});

// Copy the current state into the filter panel on open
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
  e.preventDefault();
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

/* 6. Lost pets, articles, sample profile */
// The 3 latest "Bé bị mất" posts, from the same source as the lost page (allLostPosts(): own posts + samples)
$('#lost-list').innerHTML = allLostPosts().filter((p) => p.status === 'lost')
  .sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 3).map((p) => `
  <article class="lost-card">
    <div class="lost-card__img" style="background:${p.bg}">Ảnh bé</div>
    <div class="lost-card__body">
      <div class="lost-card__name">${esc(p.name)} · ${esc(p.desc)}</div>
      <div class="muted">Mất tại ${esc(p.area)} · ${lostAgo(p.at)}</div>
      <a class="btn btn--sm" href="lost-detail.html?id=${encodeURIComponent(p.id)}">Tôi đã thấy bé</a>
    </div>
  </article>`).join('');

$('#post-list').innerHTML = POSTS.map((p) => `
  <article class="card">
    <div class="card__img card__img--warm">Ảnh minh họa</div>
    <div class="card__body">
      <span class="post-tag">${esc(p.tag)}</span>
      <h3 class="card__title">${esc(p.title)}</h3>
      <p class="post-desc">${esc(p.desc)}</p>
      <a class="link-strong" href="article.html?id=${p.id}">Đọc tiếp →</a>
    </div>
  </article>`).join('');

// Tabs in the sample profile card (arrow keys work too)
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
