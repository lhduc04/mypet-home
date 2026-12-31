/* Vet pages: vets.html (list and map), vet-detail.html (one clinic), vet-booking.html (booking request). Each part runs only for its <main data-vets="...">.
   1 Shared · 2 List · 3 Detail · 4 Booking request */
import { foldText, html, isoDay, isPhone, PHONE_MSG, prettyPhone } from '../core/util.js';
import { FILTER_OPTIONS, CLINICS } from '../data/clinic-data.js';
import { ACCOUNT_PETS, accountPet } from '../data/account-pets.js';
import {
  showToast, $, layoutToggle, icon, $$, SiteSearch, petPic, Account, paintSteps, loginUrl
} from '../core/layout.js';
import { APPT_SHARE, APPT_REASON, APPT_PART, Appointments } from '../data/appointment-data.js';
import {
  optionLabel, typeLabel, isOpenNow, bookingMode, openBadge, directionsUrl, findClinic, sortClinics, clinicCard,
  clinicPhoto, hoursOn, hoursTextLine, WEEKDAYS, weekdayIndex, formatHours, openStatus, bookingAction, formatPhone,
  BOOKING_TEXT, toMinutes
} from '../core/clinic.js';
import { listFilter } from '../core/list-filter.js';

/* 1. Shared */
const QS = new URLSearchParams(location.search);

// User location. ONLY on a click; never ask for permission on page load.
function askLocation(onDone) {
  if (!navigator.geolocation) { showToast('Trình duyệt không hỗ trợ lấy vị trí. Hãy chọn khu vực.'); onDone(false); return; }
  navigator.geolocation.getCurrentPosition(
    () => { onDone(true); showToast('Đã lấy vị trí của bạn.'); },
    () => { onDone(false); showToast('Không lấy được vị trí. Bạn vẫn có thể chọn khu vực.'); },
    { timeout: 10000, maximumAge: 600000 }
  );
}

/* 2. List (vets.html) */
if ($('[data-vets="list"]')) {
  const OPT = FILTER_OPTIONS;
  const FLAGS = ['open', 'online', 'emergency', 'stay', 'rating4'];          // on / off filters
  const LISTS = { types: 'type', services: 'service', species: 'species' };   // multi-choice groups → URL names
  // Quick chips in the bar. The other flags and lists are checkboxes in the dialog
  const QUICK_FLAGS = { open: 'Đang mở cửa', emergency: 'Cấp cứu 24/7', online: 'Đặt lịch online' };
  const FORM_FLAGS = { stay: 'Có lưu trú', rating4: 'Từ 4★ trở lên' };
  const FORM_LISTS = ['services', 'species'];
  const HAS_RATINGS = CLINICS.some((c) => c.rating !== null);       // no real ratings yet: hide the rating filter
  const HAS_KM = CLINICS.some((c) => c.distanceKm !== null);        // no clinic coordinates yet: hide the distance filter (it would give nothing)
  const idsFromUrl = (key, list) => (QS.get(key) || '').split(',').filter((id) => list.some((o) => o.id === id));

  // Filter state, read from the URL so menu / banner links
  // open the right view, for example vets.html?emergency=1
  const state = {
    q: QS.get('q') || '',
    province: OPT.provinces.includes(QS.get('province')) ? QS.get('province') : OPT.provinces[0],
    district: QS.get('district') || '',
    km: HAS_KM && OPT.distances.includes(Number(QS.get('km'))) ? QS.get('km') : '',
    types: idsFromUrl('type', OPT.types),
    services: idsFromUrl('service', OPT.services),
    species: idsFromUrl('species', OPT.species),
    open: QS.get('open') === '1',
    online: QS.get('online') === '1',   // books online: through MyPet or the clinic's own page
    emergency: QS.get('emergency') === '1',
    stay: QS.get('stay') === '1',
    rating4: HAS_RATINGS && QS.get('rating4') === '1',
    view: QS.get('view') === 'map' ? 'map' : 'list'
  };
  let clinics = [];
  let loaded = false;
  let result = [];
  let selectedId = null;   // clinic selected on the map
  let located = false;
  // How many cards show. Kept in history.state so coming back from a clinic page shows the same list; a new filter starts over.
  const PAGE_SIZE = 15;
  let shown = Math.max(PAGE_SIZE, Number(history.state?.shown) || 0);
  let shownFor = null;   // the filters `shown` belongs to

  /* 2a. Filter */
  const labelsOf = (list, ids) => ids.map((id) => optionLabel(list, id));
  function matches(c) {
    if (state.q) {
      const text = foldText([c.name, c.address, c.district, typeLabel(c), ...c.services].join(' '));
      if (!foldText(state.q).split(/\s+/).every((word) => text.includes(word))) return false;
    }
    if (c.province !== state.province) return false;
    if (state.district && c.district !== state.district) return false;
    // A null field means no data, so it never counts as a match
    if (state.km && !(c.distanceKm !== null && c.distanceKm <= Number(state.km))) return false;
    if (state.types.length && !state.types.includes(c.type)) return false;
    if (labelsOf(OPT.services, state.services).some((s) => !c.services.includes(s))) return false;
    if (state.species.length && !(c.species && labelsOf(OPT.species, state.species).every((s) => c.species.includes(s)))) return false;
    if (state.open && isOpenNow(c) !== true) return false;
    if (state.online && bookingMode(c) === 'phone') return false;
    if (state.emergency && c.emergency247 !== true) return false;
    if (state.stay && c.inpatient !== true) return false;
    if (state.rating4 && !(c.rating !== null && c.rating >= 4)) return false;
    return true;
  }
  // Filters set in the dialog (and the keyword), each with its own removable chip in the bar
  function filterItems() {
    const item = (label, change, keyword) => ({ label, keyword, drop() { change(); fillForm(); render(); } });
    return [
      state.q && item(`Từ khóa: “${state.q}”`, () => { state.q = ''; searchInput.value = ''; }, true),
      state.district && item(state.district, () => { state.district = ''; }),
      state.km && item(`Trong ${state.km} km`, () => { state.km = ''; }),
      ...FORM_LISTS.flatMap((k) => state[k].map((id) => item(optionLabel(OPT[k], id), () => { state[k] = state[k].filter((x) => x !== id); }))),
      ...Object.entries(FORM_FLAGS).map(([k, label]) => state[k] && item(label, () => { state[k] = false; }))
    ].filter(Boolean);
  }

  // Title for the current view (links from the menu, footer, banner)
  const TITLES = { 'clinic': 'Phòng khám thú y', 'hospital': 'Bệnh viện thú y', 'vaccination': 'Dịch vụ tiêm phòng', 'lab-test': 'Xét nghiệm và chẩn đoán' };
  function pageTitle() {
    if (state.emergency) return 'Cấp cứu thú y 24/7';
    if (state.stay) return 'Khách sạn thú cưng';
    if (state.online) return 'Cơ sở đặt lịch online';
    if (state.types.length === 1) return TITLES[state.types[0]];
    if (state.services.length === 1 && TITLES[state.services[0]]) return TITLES[state.services[0]];
    return 'Cơ sở thú y';
  }

  // Write the filters to the URL so reload and "Quay lại danh sách" keep them
  function saveToUrl() {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.province !== OPT.provinces[0]) p.set('province', state.province);
    if (state.district) p.set('district', state.district);
    if (state.km) p.set('km', state.km);
    Object.entries(LISTS).forEach(([k, param]) => { if (state[k].length) p.set(param, state[k].join(',')); });
    FLAGS.forEach((k) => { if (state[k]) p.set(k, '1'); });
    if (state.view === 'map') p.set('view', 'map');
    const qs = p.toString();
    try { history.replaceState({ shown }, '', qs ? `?${qs}` : location.pathname); } catch (e) { /* some browsers block it on file:// */ }
  }

  /* 2b. Render results */
  const grid = $('#vgrid');
  const paintLayout = layoutToggle($('#vres-view'), grid, 'vets');   // grid / list buttons (layout.js); the map is handled in 2d
  const EMPTY_HTML = html`
    <div class="empty-state">
      <strong>Không tìm thấy phòng khám phù hợp</strong>
      <p class="muted">Thử bỏ bớt bộ lọc hoặc đổi khu vực. Nhiều cơ sở chưa có dữ liệu giờ mở cửa, dịch vụ, cấp cứu nên chưa lọc được theo các mục này.</p>
      <button type="button" class="btn btn--outline btn--sm" data-action="clear">Xóa bộ lọc</button>
    </div>`;
  const ERROR_HTML = html`
    <div class="empty-state empty-state--error" role="alert">
      <strong>Không tải được danh sách cơ sở</strong>
      <p class="muted">Kiểm tra kết nối mạng rồi thử lại.</p>
      <button type="button" class="btn btn--primary btn--sm" data-action="retry">Thử lại</button>
    </div>`;
  const SKELETON_HTML = html`${Array.from({ length: 6 }, () => html`
    <div class="skel" aria-hidden="true"><div class="skel__img"></div><div class="skel__line"></div><div class="skel__line skel__line--short"></div><div class="skel__line"></div></div>`)}`;

  const summaryHtml = (c) => html`
    <div class="vsum__info">
      <span class="card__type">${typeLabel(c)}</span>
      <strong class="vsum__name">${c.name}</strong>
      <span class="muted">${c.address}</span>
      <span class="card__meta">${html.join([openBadge(c), c.emergency247 === true && html`<span class="tag tag--sos">Cấp cứu 24/7</span>`].filter(Boolean), ' · ')}</span>
    </div>
    <div class="vsum__actions">
      <a class="btn btn--primary btn--sm" href="${directionsUrl(c)}" target="_blank" rel="noopener">${icon('i-pin', 'icon icon--sm')}Chỉ đường</a>
      <a class="btn btn--outline btn--sm" href="vet-detail.html?id=${c.id}">Xem chi tiết</a>
    </div>`;

  function renderMap() {
    if (!result.some((c) => c.id === selectedId)) selectedId = result.length ? result[0].id : null;
    $('#vmap-pins').innerHTML = html`${result.filter((c) => c.x !== null && c.y !== null).map((c) => html`
      <button type="button" class="vpin ${c.emergency247 === true ? 'vpin--sos' : ''}" style="left:${c.x}%;top:${c.y}%"
        data-id="${c.id}" aria-pressed="${String(c.id === selectedId)}" aria-label="${c.name}">${icon('i-paw', 'icon icon--xs')}</button>`)}`;
    $('#vmap-list').innerHTML = result.length
      ? html`${result.map((c) => html`
        <li><button type="button" class="vmap-item" data-id="${c.id}" aria-pressed="${String(c.id === selectedId)}">
          <strong>${c.name}</strong><span>${typeLabel(c)} · ${c.district || ''}</span>
        </button></li>`)}`
      : html`<li class="muted vmap-list__empty">Không có cơ sở phù hợp.</li>`;
    const c = findClinic(selectedId);
    $('#vsum').innerHTML = c ? summaryHtml(c) : EMPTY_HTML;
  }

  function render() {
    const filters = JSON.stringify({ ...state, view: '' });
    if (shownFor !== null && shownFor !== filters) shown = PAGE_SIZE;
    shownFor = filters;
    result = sortClinics(clinics.filter(matches), 'near');   // real location: nearest first
    const title = pageTitle();
    $('#page-title').textContent = title;
    $('#crumb-title').textContent = title;
    document.title = `${title} – MyPet`;

    $('#vres-count').textContent = `${result.length} cơ sở tại ${state.province}`;
    const items = filterItems();
    const quickOn = state.types.length > 0 || Object.keys(QUICK_FLAGS).some((k) => state[k]);
    paintFilter({ items, done: `Xem ${result.length} cơ sở`, canClear: items.length > 0 || quickOn });
    paintQuick();
    $('#vres-view [data-view="map"]').setAttribute('aria-pressed', String(state.view === 'map'));
    paintLayout(state.view === 'list');   // map view: clear the grid / list mark

    grid.hidden = state.view !== 'list';
    $('#vmapview').hidden = state.view !== 'map';
    if (state.view === 'list') grid.innerHTML = result.length ? html`${result.slice(0, shown).map((c) => clinicCard(c))}` : EMPTY_HTML;
    else renderMap();
    const left = result.length - shown;
    $('#vmore').hidden = state.view !== 'list' || left <= 0;
    $('#vmore-btn').textContent = `Xem thêm ${Math.min(PAGE_SIZE, left)} cơ sở (còn ${left})`;
    saveToUrl();
  }
  $('#vmore-btn').addEventListener('click', () => {
    const from = shown;
    shown += PAGE_SIZE;
    render();
    $$('.card__title a', grid)[from]?.focus();   // keyboard: go on from the first new clinic
  });

  /* 2c. Filters */
  const form = $('#vf-form');
  const checkboxes = (name, list) => html`${list.map((o) =>
    html`<label class="check"><input type="checkbox" name="${name}" value="${o.id}"> ${o.label}</label>`)}`;
  $('#vf-quick').innerHTML = html`${Object.entries(QUICK_FLAGS).map(([k, label]) => html`<button type="button" class="chip" data-flag="${k}">${label}</button>`)}${OPT.types.map((t) => html`<button type="button" class="chip" data-type="${t.id}">${t.label}</button>`)}`;
  function paintQuick() {
    $$('#vf-quick .chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.flag ? state[b.dataset.flag] : state.types.includes(b.dataset.type))));
  }
  paintQuick();
  $('#vf-quick').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    const { flag, type } = b.dataset;
    if (flag) state[flag] = !state[flag];
    else state.types = state.types.includes(type) ? state.types.filter((t) => t !== type) : [...state.types, type];
    if (loaded) render(); else paintQuick();
  });
  $('#vf-services').innerHTML = checkboxes('services', OPT.services);
  $('#vf-species').innerHTML = checkboxes('species', OPT.species);
  $('#vf-km').innerHTML = html`${[['', 'Mọi khoảng cách']].concat(OPT.distances.map((d) => [String(d), `${d} km`]))
    .map(([value, label]) => html`<label class="pick"><input type="radio" name="km" value="${value}"><span>${label}</span></label>`)}`;
  $('#vf-rating').hidden = !HAS_RATINGS;
  $('#vf-km').closest('fieldset').hidden = !HAS_KM;

  // Area: province select in the bar (FILTER_OPTIONS.provinces, tied to the form by its form attribute) +
  // district / ward select in the dialog, built from the chosen province's clinics
  form.elements.province.innerHTML = html`${OPT.provinces.map((p) => html`<option>${p}</option>`)}`;
  function fillDistricts() {
    const list = [...new Set(CLINICS.filter((c) => c.province === state.province).map((c) => c.district).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'vi'));
    if (!list.includes(state.district)) state.district = '';
    form.elements.district.innerHTML = html`<option value="">Tất cả khu vực</option>${list.map((d) => html`<option>${d}</option>`)}`;
  }
  // Copy the state into the filter fields
  function fillForm() {
    const f = form.elements;
    f.province.value = state.province;
    f.district.value = state.district;
    $$('input[name="km"]', form).forEach((r) => { r.checked = r.value === state.km; });
    FORM_LISTS.forEach((k) => $$(`input[name="${k}"]`, form).forEach((i) => { i.checked = state[k].includes(i.value); }));
    Object.keys(FORM_FLAGS).forEach((k) => { f[k].checked = state[k]; });
  }
  // Every change filters at once (no Apply button)
  function onFormChange(e) {
    const f = form.elements;
    // Province changed: reload its districts / wards (an area that no longer exists goes back to "Tất cả")
    if (e.target.name === 'province') { state.province = f.province.value; fillDistricts(); f.district.value = state.district; }
    state.district = f.district.value;
    state.km = f.km.value;
    FORM_LISTS.forEach((k) => { state[k] = $$(`input[name="${k}"]:checked`, form).map((i) => i.value); });
    Object.keys(FORM_FLAGS).forEach((k) => { state[k] = f[k].checked; });
    if (e.target.name === 'km' && state.km && !located) askLocation((ok) => { located = ok; });
    if (loaded) render();
  }
  form.addEventListener('change', onFormChange);
  form.elements.province.addEventListener('change', onFormChange);   // sits outside the form element
  form.addEventListener('submit', (e) => e.preventDefault());

  function clearFilters() {
    Object.assign(state, { q: '', district: '', km: '', types: [], services: [], species: [], open: false, online: false, emergency: false, stay: false, rating4: false });
    $('#search-input').value = '';
    fillForm();
    render();
  }
  const paintFilter = listFilter({ onClear: clearFilters });
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'clear') { clearFilters(); $('#lf-open').focus(); }
    if (btn.dataset.action === 'retry') start();
  });

  /* 2d. Grid / list (both data-view="list") or map */
  $('#vres-view').addEventListener('click', (e) => {
    const b = e.target.closest('.seg__btn');
    if (!b || !loaded) return;
    state.view = b.dataset.view;
    render();
  });
  // Clicking a pin or a clinic name shows a summary card under the map
  $('#vmapview').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]');
    if (!b) return;
    const kind = b.classList.contains('vpin') ? 'vpin' : 'vmap-item';
    selectedId = Number(b.dataset.id);
    renderMap();
    const again = $(`#vmapview .${kind}[data-id="${selectedId}"]`);   // keep the keyboard position
    if (again) again.focus();
  });

  /* 2e. Header search box (see SiteSearch in layout.js) */
  const searchInput = $('#search-input');
  searchInput.placeholder = 'Tìm cơ sở thú y theo tên, dịch vụ, khu vực…';
  searchInput.value = state.q;
  let typing;
  searchInput.addEventListener('input', () => {
    clearTimeout(typing);
    typing = setTimeout(() => { state.q = searchInput.value.trim(); if (loaded) render(); }, 250);
  });
  SiteSearch.onSearch = (q) => {
    state.q = q;
    if (loaded) render();
    $('#vresults').scrollIntoView({ behavior: UIPrefs.scroll(), block: 'start' });
  };

  /* 2f. Load data. BACKEND: docs/api.md#vets-and-appointments. The demo waits 0.5 s
     so the loading skeleton shows. Add ?demo=error to see the error state (Retry then succeeds). */
  let failOnce = QS.get('demo') === 'error';
  const loadClinics = () => new Promise((resolve, reject) => {
    setTimeout(() => {
      if (failOnce) { failOnce = false; reject(new Error('demo')); } else resolve(CLINICS);
    }, 500);
  });
  function start() {
    $('#vresults').setAttribute('aria-busy', 'true');
    $('#vres-count').textContent = 'Đang tải danh sách cơ sở…';
    grid.hidden = false;
    $('#vmapview').hidden = true;
    $('#vmore').hidden = true;
    grid.innerHTML = SKELETON_HTML;
    loadClinics()
      .then((data) => { clinics = data; loaded = true; render(); })
      .catch(() => { grid.innerHTML = ERROR_HTML; $('#vres-count').textContent = ''; })
      .finally(() => $('#vresults').removeAttribute('aria-busy'));
  }

  fillDistricts();
  fillForm();
  start();
}

/* 3. Detail (vet-detail.html?id=…) */
if ($('[data-vets="detail"]')) {
  const c = findClinic(QS.get('id'));
  if (!c) {
    $('#vd-content').hidden = true;
    $('#vd-missing').hidden = false;
    $('#vd-crumb').textContent = 'Không tìm thấy';
  } else {
    document.title = `${c.name} – MyPet`;
    $('#vd-crumb').textContent = c.name;
    $('#vd-name').textContent = c.name;
    $('#vd-address').textContent = c.address;
    $('.vhead__cover').insertAdjacentHTML('beforeend', clinicPhoto(c));

    // Tags: type, verified, 24/7 emergency, sample data
    const badges = [html`<span class="tag">${typeLabel(c)}</span>`];
    if (c.verified === true) badges.push(html`<span class="tag tag--ok">✓ Đã xác minh</span>`);

    if (c.emergency247 === true) badges.push(html`<span class="tag tag--sos">Cấp cứu 24/7</span>`);
    if (c.partner) badges.push(html`<span class="tag tag--ok">Đối tác MyPet</span>`);
    $('#vd-badges').innerHTML = html`${badges}`;

    const today = hoursOn(c);
    // No opening hours: hide the "Hôm nay" row. Text-only hours
    // (hoursText) are shown as written, without claiming open or closed.
    $('#vd-today').hidden = !today && !hoursTextLine(c);
    if (today) $('#vd-today').innerHTML = html`${icon('i-clock', 'icon icon--sm')}<span>Hôm nay (${WEEKDAYS[weekdayIndex()]}): ${formatHours(today)} · ${openStatus(c)}</span>`;
    else if (hoursTextLine(c)) $('#vd-today').innerHTML = html`${icon('i-clock', 'icon icon--sm')}<span>${hoursTextLine(c)}</span>`;

    // Back to the list: coming from vets.html returns to the same filters
    let back = 'vets.html';
    try { const ref = new URL(document.referrer); if (ref.pathname.endsWith('/vets.html')) back = ref.href; } catch (e) { /* no previous page */ }
    $('#vd-actions').innerHTML = html`
      ${bookingAction(c)}
      ${c.phone && bookingMode(c) !== 'phone' && html`<a class="btn btn--outline" href="tel:${c.phone}">${icon('i-phone', 'icon icon--sm')}Gọi điện</a>`}
      <a class="btn btn--outline" href="${directionsUrl(c)}" target="_blank" rel="noopener">${icon('i-pin', 'icon icon--sm')}Chỉ đường</a>
      <a class="btn btn--outline" href="${back}">← Danh sách</a>`;

    // About: intro, then only facts the record holds (null = source silent, so the row is left out)
    const has = (arr) => !!(arr && arr.length);
    $('#vd-intro').textContent = c.intro || '';
    $('#vd-intro').hidden = !c.intro;
    const facts = [['Loại hình', typeLabel(c)]];
    if (has(c.species)) facts.push(['Nhận khám', c.species.join(', ')]);
    if (c.emergency247 === true) facts.push(['Cấp cứu', 'Trực 24/7']);
    if (c.inpatient === true) facts.push(['Lưu trú', 'Có lưu chuồng, theo dõi nội trú']);
    if (c.rating !== null) facts.push(['Đánh giá', `★ ${c.rating.toFixed(1)}${c.reviewCount ? ` · ${c.reviewCount} đánh giá trên Google Maps` : ''}`]);
    $('#vd-facts').innerHTML = html`${facts.map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`)}`;
    $('#vd-doctors').innerHTML = has(c.doctors) ? html`${c.doctors.map((x) => html`<li>${x}</li>`)}` : '';
    $('#vd-equipment').innerHTML = has(c.equipment) ? html`${c.equipment.map((x) => html`<li>${x}</li>`)}` : '';
    $('#vd-doctors').parentElement.hidden = !has(c.doctors);
    $('#vd-equipment').parentElement.hidden = !has(c.equipment);
    $('#vd-team').hidden = !has(c.doctors) && !has(c.equipment);
    // c.sourceUrl stays in the data (clinic-data.js) but is not shown (user, 2026-12-30: no source notes)

    // Services by group (without groups, the known services as one list)
    const groups = c.serviceGroups || (c.services.length ? [{ group: 'Dịch vụ', items: c.services }] : []);
    $('#vd-services').innerHTML = html`${groups.map((g) => html`
      <tr><th scope="row">${g.group}</th><td><ul class="vsvc">${g.items.map((s) => html`<li>${s}</li>`)}</ul></td></tr>`)}`;
    $('#vd-services').closest('.detail-sec').hidden = !groups.length;

    // Contact: only rows the clinic provided; the address carries the directions link
    $('#vd-contact').innerHTML = html`<dt>Địa chỉ</dt><dd>${c.address}<br><a href="${directionsUrl(c)}" target="_blank" rel="noopener">Mở Google Maps</a></dd>
      ${c.phone && html`<dt>Điện thoại</dt><dd><a href="tel:${c.phone}">${formatPhone(c.phone)}</a></dd>`}
      <dt>Đặt lịch</dt><dd>${BOOKING_TEXT[bookingMode(c)]}</dd>
      ${c.website && html`<dt>Website</dt><dd><a href="${c.website}" target="_blank" rel="noopener">${c.website}</a></dd>`}
      ${c.social && html`<dt>Mạng xã hội</dt><dd>${c.social}</dd>`}`;

    // Hours Monday → Sunday, today in bold. Missing hours / emergency
    // note hides that part (both missing hides the section)
    const todayIdx = weekdayIndex();
    $('#vd-hours').innerHTML = c.hours ? html`${WEEKDAYS.map((day, i) => html`
      <tr class="${i === todayIdx ? 'is-today' : ''}"${i === todayIdx && html` aria-current="date"`}>
        <th scope="row">${day}${i === todayIdx ? ' (hôm nay)' : ''}</th>
        <td>${formatHours(c.hours[i])}</td>
      </tr>`)}` : '';
    $('#vd-hours').closest('table').hidden = !c.hours;
    $('#vd-hours-text').textContent = c.hoursText || '';
    $('#vd-hours-text').hidden = !c.hoursText;
    $('#vd-emergency').textContent = c.emergencyNote || '';
    $('#vd-emergency').closest('.hint').hidden = !c.emergencyNote;
    $('#vd-hours').closest('.detail-sec').hidden = !c.hours && !c.hoursText && !c.emergencyNote;
  }
}
/* 4. Booking request (vet-booking.html). One request = one pet, one reason, a day and a part of the day;
   the clinic calls back to set the time. Only clinics with bookingMode 'mypet' take the form; any other
   ?id= gets a notice with its own channel (clinic.js bookingAction). */
if ($('[data-vets="booking"]')) {
  const asked = findClinic(QS.get('id'));
  if (asked) $('#vb-crumb').innerHTML = html`<a href="vet-detail.html?id=${asked.id}">${asked.name}</a> › `;
  if (asked && bookingMode(asked) !== 'mypet') showElsewhere(asked);
  else bookingForm(asked);

  /* 4a. Clinic books on its own page or by phone */
  function showElsewhere(c) {
    const mode = bookingMode(c);
    $('#booking-layout').hidden = true;
    $('#vb-elsewhere').hidden = false;
    $('#vb-else-name').textContent = c.name;
    $('#vb-else-text').textContent = mode === 'web'
      ? 'Cơ sở này nhận đặt lịch trên trang riêng của họ, nơi có lịch trống và giờ khám do cơ sở quản lý.'
      : c.phone ? 'Cơ sở này nhận đặt lịch qua điện thoại. Gọi để hỏi giờ trống và chốt lịch.'
        : 'Cơ sở chưa có kênh đặt lịch trên MyPet. Xem trang chi tiết để biết địa chỉ và giờ mở cửa.';
    $('#vb-else-actions').innerHTML = html`${bookingAction(c)}
      ${mode === 'web' && c.phone && html`<a class="btn btn--outline" href="tel:${c.phone}">${icon('i-phone', 'icon icon--sm')}Gọi điện</a>`}
      <a class="btn btn--outline" href="vet-detail.html?id=${c.id}">Xem chi tiết cơ sở</a>
      <a class="link-strong" href="vets.html?online=1">Cơ sở khác đặt lịch online →</a>`;
  }

  function bookingForm(fixed) {
    const form = $('#booking-form');
    const f = form.elements;
    const steps = $$('.rstep', form);
    const PARTNERS = CLINICS.filter((c) => bookingMode(c) === 'mypet');
    let current = 0;
    let clinic = fixed;

    // "Thú cưng của tôi": account pets (ACCOUNT_PETS, created pets included, deleted ones gone). BACKEND: docs/api.md#pets
    const petInfo = (p) => [p.speciesLabel, p.breed, p.age].filter(Boolean).join(' · ');
    const viDate = (iso) => iso.split('-').reverse().join('/');   // 2026-12-09 → 09/12/2026
    const dayOf = (iso) => new Date(`${iso}T00:00`);
    const TODAY = isoDay();

    /* 4b. Step 1: clinic, pet, profile sharing, reason.
       "Xem chi tiết" opens vet-detail in a new tab: the form is not saved, leaving the page would lose it. */
    const detailLink = (c, text) => html`<a class="link-strong" href="vet-detail.html?id=${c.id}" target="_blank" rel="noopener">${text}<span class="visually-hidden"> (mở tab mới)</span></a>`;
    if (fixed) {
      $('#vb-clinic').innerHTML = html`
        <div class="vb-clinic">
          <span class="vb-clinic__img ph clinic-cover" aria-hidden="true">${icon('i-steth')}${clinicPhoto(fixed)}</span>
          <span class="vb-clinic__text"><strong>${fixed.name}</strong><span class="muted">${fixed.address}</span></span>
          <span class="vb-clinic__acts">${detailLink(fixed, 'Xem chi tiết')}<a class="link-strong" href="vet-booking.html">Đổi cơ sở</a></span>
        </div>`;
    } else {
      $('#vb-clinic').innerHTML = html`
        <label class="field">Cơ sở thú y
          <select name="clinic" aria-describedby="err-clinic">
            <option value="">Chọn cơ sở nhận đặt lịch qua MyPet</option>
            ${PARTNERS.map((c) => html`<option value="${c.id}">${c.name} · ${c.district || ''}</option>`)}
          </select>
          <span class="f-err" id="err-clinic" aria-live="polite"></span>
        </label>
        <span class="vb-clinic__acts"><span id="vb-clinic-detail"></span><a class="link-strong" href="vets.html?online=1">Cơ sở khác đặt lịch online →</a></span>`;
    }
    // Picked from the list: the link follows the choice (empty while none is picked)
    const paintClinicDetail = () => { const d = $('#vb-clinic-detail'); if (d) d.innerHTML = clinic ? detailLink(clinic, 'Xem chi tiết cơ sở đã chọn') : ''; };

    $('#vb-pets').innerHTML = html`${ACCOUNT_PETS.map((p) => html`
      <label class="choice"><input type="radio" name="pet" value="${p.id}">${petPic(p, 'choice__img ph', 'Ảnh')}
        <span><strong>${p.name}</strong><em>${petInfo(p)}</em></span></label>`)}
      <label class="choice"><input type="radio" name="pet" value="new"><span class="choice__img ph">+</span>
        <span><strong>Bé chưa có hồ sơ</strong><em>Nhập nhanh tên và loài</em></span></label>`;
    if (accountPet(QS.get('pet'))) f.pet.value = QS.get('pet');

    // Profile sharing (pets with a profile only): switch on by default, every part ticked
    $('#vb-share-list').innerHTML = html`${Object.entries(APPT_SHARE).map(([k, label]) =>
      html`<label class="pick"><input type="checkbox" name="shareItems" value="${k}" checked><span>${label}</span></label>`)}`;
    const shareKeys = () => (accountPet(f.pet.value) && f.share.checked ? $$('input[name="shareItems"]:checked', form).map((i) => i.value) : []);
    function paintPet() {
      $('#vb-new-pet').hidden = f.pet.value !== 'new';
      $('#vb-share').hidden = !accountPet(f.pet.value);
      $('#vb-share-items').disabled = !f.share.checked;
    }

    $('#vb-reasons').innerHTML = html`${Object.entries(APPT_REASON).map(([k, label]) =>
      html`<label class="pick"><input type="radio" name="reason" value="${k}"><span>${label}</span></label>`)}`;

    /* 4c. Step 2: day and part of the day, then contact */
    $('#vb-parts').innerHTML = html`${Object.entries(APPT_PART).map(([k, p]) =>
      html`<label class="pick"><input type="radio" name="part" value="${k}" disabled><span>${p.label}<small>${p.from}–${p.to}</small></span></label>`)}`;
    f.date.min = TODAY;

    // Opening hours of one day: 'closed', [open, close] in minutes, or null when unknown.
    // Clinics without an hours table fall back to one range in hoursText ("08:00–20:00").
    function dayWindow(c, day) {
      const h = hoursOn(c, day);
      if (h === 'Nghỉ') return 'closed';
      const m = (h || c.hoursText || '').match(/(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/);
      return m ? [toMinutes(m[1]), toMinutes(m[2])] : null;
    }
    // A part is open when at least an hour of it falls inside opening hours (today: from an hour after now)
    function paintParts() {
      const iso = f.date.value;
      const day = iso && iso >= TODAY ? dayOf(iso) : null;
      const win = clinic && day ? dayWindow(clinic, day) : null;
      const now = new Date();
      const soonest = iso === TODAY ? now.getHours() * 60 + now.getMinutes() + 60 : 0;
      let free = 0;
      $$('input[name="part"]', form).forEach((r) => {
        const p = APPT_PART[r.value];
        let ok = !!day && win !== 'closed';
        if (ok) {
          const lo = Math.max(toMinutes(p.from), win ? win[0] : 0, soonest);
          const hi = Math.min(toMinutes(p.to), win ? win[1] : 24 * 60);
          ok = hi - lo >= 60;
        }
        r.disabled = !ok;
        if (!ok && r.checked) r.checked = false;
        if (ok) free += 1;
      });
      let note;
      if (!day) note = 'Chọn ngày để xem buổi còn nhận.';
      else if (!clinic) note = 'Chọn cơ sở ở bước 1 để xem giờ mở cửa.';
      else if (win === 'closed') note = `${WEEKDAYS[weekdayIndex(day)]} cơ sở nghỉ. Hãy chọn ngày khác.`;
      else if (win) note = `Giờ mở cửa ${WEEKDAYS[weekdayIndex(day)]}: ${hoursOn(clinic, day) ? formatHours(hoursOn(clinic, day)) : clinic.hoursText}.`;
      else note = 'Cơ sở chưa cập nhật giờ mở cửa.';
      if (day && clinic && win !== 'closed' && !free) note += ' Ngày này không còn buổi nhận, hãy chọn ngày khác.';
      $('#vb-hours-text').textContent = note;
    }

    const owner = Account.get();   // layout.js skips corrupt data and blocked storage
    if (owner.ownerName) f.fullName.value = owner.ownerName;
    if (owner.ownerPhone) f.phone.value = owner.ownerPhone;

    /* 4d. Per-step checks: red error under the field, valid fields unchanged */
    const ERR = { clinic: 'err-clinic', pet: 'err-pet', petName: 'err-petName', reason: 'err-reason', date: 'err-date', part: 'err-part', fullName: 'err-fullName', phone: 'err-phone' };
    const STEP_FIELDS = [['clinic', 'pet', 'petName', 'reason'], ['date', 'part', 'fullName', 'phone']];
    function setError(name, msg) {
      const box = document.getElementById(ERR[name]);
      if (box) box.textContent = msg || '';
      const el = f[name];
      if (el && el.tagName && el.type !== 'radio') el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    function stepErrors(i) {
      const errs = {};
      if (i === 0) {
        if (!clinic) errs.clinic = 'Chọn cơ sở thú y bạn muốn đặt lịch.';
        if (!f.pet.value) errs.pet = 'Chọn thú cưng cần khám.';
        else if (f.pet.value === 'new' && !f.petName.value.trim()) errs.petName = 'Nhập tên bé.';
        if (!f.reason.value) errs.reason = 'Chọn lý do khám.';
      }
      if (i === 1) {
        if (!f.date.value) errs.date = 'Chọn ngày mong muốn.';
        else if (f.date.value < TODAY) errs.date = 'Chọn ngày từ hôm nay trở đi.';
        else if (!f.part.value) errs.part = 'Chọn một buổi còn nhận.';
        if (!f.fullName.value.trim()) errs.fullName = 'Nhập họ và tên.';
        if (!f.phone.value.trim()) errs.phone = 'Nhập số điện thoại.';
        else if (!isPhone(f.phone.value)) errs.phone = PHONE_MSG;
      }
      return errs;
    }
    function validate(i) {
      const errs = stepErrors(i);
      STEP_FIELDS[i].forEach((name) => setError(name, errs[name]));
      const first = STEP_FIELDS[i].find((name) => errs[name]);
      if (first) {
        const el = f[first];
        const target = el && el.tagName ? el : $(`input[name="${first}"]:not(:disabled)`, form) || f.date;
        target.focus();
      }
      return !first;
    }

    /* 4e. Steps */
    function showStep(i) {
      current = i;
      paintSteps(i, { steps, stepper: '#stepper', back: '#btn-back', next: '#btn-next', submit: '#btn-submit' });
    }
    function goTo(i) {
      showStep(i);
      window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
      const first = $('input:not(:disabled), select, textarea', steps[i]);
      if (first) first.focus({ preventScroll: true });
    }
    $('#btn-next').addEventListener('click', () => { if (validate(current)) goTo(current + 1); });
    $('#btn-back').addEventListener('click', () => goTo(current - 1));

    /* 4f. Preview (right column) */
    function summary() {
      const pet = accountPet(f.pet.value);
      const newName = f.petName.value.trim();
      const iso = f.date.value;
      const part = APPT_PART[f.part.value];
      return {
        clinic,
        pet: pet ? `${pet.name} · ${petInfo(pet)}` : (f.pet.value === 'new' && newName ? `${newName} · ${f.petSpecies.value} (chưa có hồ sơ)` : ''),
        reason: APPT_REASON[f.reason.value] || '',
        share: !pet ? '' : (shareKeys().map((k) => APPT_SHARE[k]).join(' · ') || 'Không chia sẻ'),
        time: [part ? part.label : '', iso ? `${WEEKDAYS[weekdayIndex(dayOf(iso))]} ${viDate(iso)}` : ''].filter(Boolean).join(', '),
        contact: [f.fullName.value.trim(), prettyPhone(f.phone.value)].filter(Boolean).join(' · '),
        note: f.note.value.trim()
      };
    }
    function preview() {
      const s = summary();
      $('#pv-clinic').textContent = s.clinic ? s.clinic.name : 'Chưa chọn cơ sở (bước 1)';
      $('#pv-address').textContent = s.clinic ? s.clinic.address : '';
      $('#pv-pet').textContent = s.pet || 'Chưa chọn (bước 1)';
      $('#pv-reason').textContent = s.reason || 'Chưa chọn (bước 1)';
      $('#pv-share').textContent = s.share || (f.pet.value === 'new' ? 'Bé chưa có hồ sơ' : 'Chọn bé ở bước 1');
      $('#pv-time').textContent = s.time ? `${s.time} · cơ sở gọi chốt giờ` : 'Chưa chọn (bước 2)';
      $('#pv-contact').textContent = s.contact || 'Chưa nhập (bước 2)';
      $('#vb-note-count').textContent = `${f.note.value.length} / 500`;
    }

    // Editing a field clears its error and updates the preview
    form.addEventListener('input', (e) => { if (ERR[e.target.name]) setError(e.target.name, ''); preview(); });
    form.addEventListener('change', (e) => {
      const name = e.target.name;
      if (ERR[name]) setError(name, '');
      if (name === 'clinic') { clinic = findClinic(e.target.value); paintParts(); paintClinicDetail(); }
      if (name === 'pet') setError('petName', '');
      if (name === 'pet' || name === 'share') paintPet();
      if (name === 'date') { setError('part', ''); paintParts(); }
      preview();
    });

    /* 4g. Submit → confirmation screen */
    const submitBtn = $('#btn-submit');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (current !== steps.length - 1 || !validate(current)) return;
      submitBtn.disabled = true;               // no double send
      submitBtn.textContent = 'Đang gửi…';
      const s = summary();
      // Saved for Account › appointments (appointment-data.js). BACKEND: docs/api.md#vets-and-appointments
      setTimeout(() => {
        const rec = Appointments.add({
          clinicId: s.clinic.id, clinicName: s.clinic.name, clinicAddress: s.clinic.address || '',
          pet: s.pet, petId: accountPet(f.pet.value) ? f.pet.value : '',   // pet-profile blocks deleting a pet with appointments
          share: shareKeys(), reason: f.reason.value, date: f.date.value, part: f.part.value, slot: '',
          fullName: f.fullName.value.trim(), phone: prettyPhone(f.phone.value), note: s.note
        });
        submitBtn.disabled = false;
        submitBtn.textContent = 'Gửi yêu cầu đặt lịch';
        if (!rec) { showToast('Không lưu được lịch hẹn: trình duyệt đang chặn hoặc đã đầy bộ nhớ. Thử lại sau.'); return; }
        showDone(s, rec);
      }, 700);
    });
    function showDone(s, rec) {
      $('#done-code').textContent = rec.id;
      // Logged out: the link goes through login and back to the appointments section
      $('#done-mine').href = Account.loggedIn() ? 'account.html?section=appointments' : loginUrl('account.html?section=appointments');
      $('#done-summary').innerHTML = html`${[['Cơ sở', s.clinic.name], ['Thú cưng', s.pet], ['Lý do', s.reason], ...(s.share ? [['Chia sẻ hồ sơ', s.share]] : []),
        ['Thời gian', `${s.time} · chờ chốt giờ`], ['Liên hệ', s.contact], ...(s.note ? [['Mô tả', s.note]] : [])]
        .map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`)}`;
      $('#done-phone').textContent = prettyPhone(f.phone.value);
      $('#done-clinic').href = `vet-detail.html?id=${s.clinic.id}`;
      showScreen(true);
      $('#booking-done h1').focus({ preventScroll: true });
    }
    function showScreen(done) {
      form.hidden = done;
      $('#booking-aside').hidden = done;
      $('#booking-layout').classList.toggle('is-done', done);
      $('#booking-done').hidden = !done;
      window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
    }
    // Another pet, same clinic: keep clinic, day, part and contact; clear the pet, reason, note and sharing
    $('#done-again').addEventListener('click', () => {
      $$('input[name="pet"], input[name="reason"]', form).forEach((r) => { r.checked = false; });
      f.petName.value = '';
      f.note.value = '';
      f.share.checked = true;
      $$('input[name="shareItems"]', form).forEach((i) => { i.checked = true; });
      paintPet();
      paintParts();
      preview();
      showScreen(false);
      goTo(0);
    });

    showStep(0);
    paintPet();
    paintParts();
    preview();
  }
}
