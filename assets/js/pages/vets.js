/* Vet pages: vets.html (list and map), vet-detail.html (one clinic), vet-booking.html (booking request). Loads after data.js (CLINICS, FILTER_OPTIONS, SERVICE_GUIDE), layout.js, clinic.js (cards, hours, sorting). Each part runs only for its <main data-vets="...">.
   1 Shared · 2 List · 3 Detail · 4 Booking form */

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
  const FLAGS = ['open', 'emergency', 'stay', 'rating4'];          // on / off checkboxes
  const LISTS = { types: 'type', services: 'service', species: 'species' };   // multi-choice groups → URL names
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
    if (state.emergency && c.emergency247 !== true) return false;
    if (state.stay && c.inpatient !== true) return false;
    if (state.rating4 && !(c.rating !== null && c.rating >= 4)) return false;
    return true;
  }
  const filterCount = () => (state.district ? 1 : 0) + (state.km ? 1 : 0)
    + state.types.length + state.services.length + state.species.length + FLAGS.filter((k) => state[k]).length;

  // Title for the current view (links from the menu, footer, banner)
  const TITLES = { 'clinic': 'Phòng khám thú y', 'hospital': 'Bệnh viện thú y', 'vaccination': 'Dịch vụ tiêm phòng', 'lab-test': 'Xét nghiệm và chẩn đoán' };
  function pageTitle() {
    if (state.emergency) return 'Cấp cứu thú y 24/7';
    if (state.stay) return 'Khách sạn thú cưng';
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
    try { history.replaceState(null, '', qs ? `?${qs}` : location.pathname); } catch (e) { /* some browsers block it on file:// */ }
  }

  /* 2b. Render results */
  const grid = $('#vgrid');
  const paintLayout = layoutToggle($('#vres-view'), grid, 'vets');   // grid / list buttons (layout.js); the map is handled in 2d
  const EMPTY_HTML = `
    <div class="empty-state">
      <strong>Không tìm thấy phòng khám phù hợp</strong>
      <p class="muted">Thử bỏ bớt bộ lọc hoặc đổi khu vực. Nhiều cơ sở chưa có dữ liệu giờ mở cửa, dịch vụ, cấp cứu nên chưa lọc được theo các mục này.</p>
      <button type="button" class="btn btn--outline btn--sm" data-action="clear">Xóa bộ lọc</button>
    </div>`;
  const ERROR_HTML = `
    <div class="empty-state empty-state--error" role="alert">
      <strong>Không tải được danh sách cơ sở</strong>
      <p class="muted">Kiểm tra kết nối mạng rồi thử lại.</p>
      <button type="button" class="btn btn--primary btn--sm" data-action="retry">Thử lại</button>
    </div>`;
  const SKELETON_HTML = Array.from({ length: 6 }, () => `
    <div class="skel" aria-hidden="true"><div class="skel__img"></div><div class="skel__line"></div><div class="skel__line skel__line--short"></div><div class="skel__line"></div></div>`).join('');

  const summaryHtml = (c) => `
    <div class="vsum__info">
      <span class="card__type">${esc(typeLabel(c))}</span>
      <strong class="vsum__name">${esc(c.name)}</strong>
      <span class="muted">${esc(c.address)}</span>
      <span class="card__meta">${[openBadge(c), c.emergency247 === true ? '<span class="tag tag--sos">Cấp cứu 24/7</span>' : ''].filter(Boolean).join(' · ')}</span>
    </div>
    <div class="vsum__actions">
      <a class="btn btn--primary btn--sm" href="${esc(directionsUrl(c))}" target="_blank" rel="noopener">${icon('i-pin', 'icon icon--sm')}Chỉ đường</a>
      <a class="btn btn--outline btn--sm" href="vet-detail.html?id=${c.id}">Xem chi tiết</a>
    </div>`;

  function renderMap() {
    if (!result.some((c) => c.id === selectedId)) selectedId = result.length ? result[0].id : null;
    $('#vmap-pins').innerHTML = result.filter((c) => c.x !== null && c.y !== null).map((c) => `
      <button type="button" class="vpin ${c.emergency247 === true ? 'vpin--sos' : ''}" style="left:${c.x}%;top:${c.y}%"
        data-id="${c.id}" aria-pressed="${c.id === selectedId}" aria-label="${esc(c.name)}">${icon('i-paw', 'icon icon--xs')}</button>`).join('');
    $('#vmap-list').innerHTML = result.length
      ? result.map((c) => `
        <li><button type="button" class="vmap-item" data-id="${c.id}" aria-pressed="${c.id === selectedId}">
          <strong>${esc(c.name)}</strong><span>${esc(typeLabel(c))} · ${esc(c.district || '')}</span>
        </button></li>`).join('')
      : '<li class="muted vmap-list__empty">Không có cơ sở phù hợp.</li>';
    const c = findClinic(selectedId);
    $('#vsum').innerHTML = c ? summaryHtml(c) : EMPTY_HTML;
  }

  function render() {
    result = sortClinics(clinics.filter(matches), 'near');   // real location: nearest first
    const title = pageTitle();
    $('#page-title').textContent = title;
    $('#crumb-title').textContent = title;
    document.title = `${title} – MyPet`;

    $('#vres-count').textContent = `${result.length} cơ sở tại ${state.province}`;
    $('#vf-done-count').textContent = result.length;
    const n = filterCount();
    $('#vres-filter-count').hidden = n === 0;
    $('#vres-filter-count').textContent = n;
    $('#vres-q').innerHTML = state.q
      ? `<button type="button" class="vres-q" data-action="clear-q" aria-label="Xóa từ khóa ${esc(state.q)}">Từ khóa: “${esc(state.q)}” ${icon('i-x', 'icon')}</button>`
      : '';
    $('#vres-view [data-view="map"]').setAttribute('aria-pressed', String(state.view === 'map'));
    paintLayout(state.view === 'list');   // map view: clear the grid / list mark

    grid.hidden = state.view !== 'list';
    $('#vmapview').hidden = state.view !== 'map';
    if (state.view === 'list') grid.innerHTML = result.length ? result.map(clinicCard).join('') : EMPTY_HTML;
    else renderMap();
    saveToUrl();
  }

  /* 2c. Filters */
  const form = $('#vf-form');
  const checkboxes = (name, list) => list.map((o) =>
    `<label class="check"><input type="checkbox" name="${name}" value="${o.id}"> ${esc(o.label)}</label>`).join('');
  $('#vf-types').innerHTML = checkboxes('types', OPT.types);
  $('#vf-services').innerHTML = checkboxes('services', OPT.services);
  $('#vf-species').innerHTML = checkboxes('species', OPT.species);
  $('#vf-km').innerHTML = [['', 'Mọi khoảng cách']].concat(OPT.distances.map((d) => [String(d), `${d} km`]))
    .map(([value, label]) => `<label class="pick"><input type="radio" name="km" value="${value}"><span>${label}</span></label>`).join('');
  $('#vf-rating').hidden = !HAS_RATINGS;
  $('#vf-km').closest('fieldset').hidden = !HAS_KM;

  // Area: province select (FILTER_OPTIONS.provinces) + district
  // / ward select built from the chosen province's clinics
  form.elements.province.innerHTML = OPT.provinces.map((p) => `<option>${esc(p)}</option>`).join('');
  function fillDistricts() {
    const list = [...new Set(CLINICS.filter((c) => c.province === state.province).map((c) => c.district).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'vi'));
    if (!list.includes(state.district)) state.district = '';
    form.elements.district.innerHTML = '<option value="">Tất cả khu vực</option>' + list.map((d) => `<option>${esc(d)}</option>`).join('');
  }
  // Copy the state into the filter fields
  function fillForm() {
    const f = form.elements;
    f.province.value = state.province;
    f.district.value = state.district;
    $$('input[name="km"]', form).forEach((r) => { r.checked = r.value === state.km; });
    Object.keys(LISTS).forEach((k) => $$(`input[name="${k}"]`, form).forEach((i) => { i.checked = state[k].includes(i.value); }));
    FLAGS.forEach((k) => { f[k].checked = state[k]; });
  }
  // Every change filters at once (no Apply button)
  form.addEventListener('change', (e) => {
    const f = form.elements;
    // Province changed: reload its districts / wards (an area that no longer exists goes back to "Tất cả")
    if (e.target.name === 'province') { state.province = f.province.value; fillDistricts(); f.district.value = state.district; }
    state.district = f.district.value;
    state.km = f.km.value;
    Object.keys(LISTS).forEach((k) => { state[k] = $$(`input[name="${k}"]:checked`, form).map((i) => i.value); });
    FLAGS.forEach((k) => { state[k] = f[k].checked; });
    if (e.target.name === 'km' && state.km && !located) askLocation((ok) => { located = ok; });
    if (loaded) render();
  });
  form.addEventListener('submit', (e) => e.preventDefault());

  function clearFilters() {
    Object.assign(state, { q: '', district: '', km: '', types: [], services: [], species: [], open: false, emergency: false, stay: false, rating4: false });
    $('#search-input').value = '';
    fillForm();
    render();
  }
  $('#vf-clear').addEventListener('click', clearFilters);
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'clear') clearFilters();
    if (btn.dataset.action === 'retry') start();
    if (btn.dataset.action === 'clear-q') { state.q = ''; $('#search-input').value = ''; render(); }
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



  /* 2f. Bottom-sheet filter (tablets, phones) */
  const sheet = $('#vfilter');
  const sheetBtn = $('#vres-filter');
  const sheetBg = $('#vsheet-backdrop');
  const isSheet = window.matchMedia('(max-width: 1023px)');
  function openSheet() {
    sheet.classList.add('is-open');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheetBg.hidden = false;
    sheetBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
    $('#vfilter-title').focus();
  }
  function closeSheet(returnFocus = true) {
    if (!sheet.classList.contains('is-open')) return;
    sheet.classList.remove('is-open');
    sheet.removeAttribute('role');
    sheet.removeAttribute('aria-modal');
    sheetBg.hidden = true;
    sheetBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
    if (returnFocus) sheetBtn.focus();
  }
  sheetBtn.addEventListener('click', openSheet);
  $('#vf-close').addEventListener('click', () => closeSheet());
  $('#vf-done').addEventListener('click', () => closeSheet());
  sheetBg.addEventListener('click', () => closeSheet());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  isSheet.addEventListener('change', () => { if (!isSheet.matches) closeSheet(false); });

  /* 2g. Load data. BACKEND: docs/api.md#vets-and-appointments. The demo waits 0.5 s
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
    const badges = [`<span class="tag">${esc(typeLabel(c))}</span>`];
    if (c.verified === true) badges.push(`<span class="tag tag--ok">✓ Đã xác minh</span>`);

    if (c.emergency247 === true) badges.push('<span class="tag tag--sos">Cấp cứu 24/7</span>');
    if (c.partner) badges.push('<span class="tag tag--ok">Đối tác MyPet</span>');
    if (c.sample) badges.push('<span class="tag tag--sample">Dữ liệu mẫu</span>');
    $('#vd-badges').innerHTML = badges.join('');

    const today = hoursOn(c);
    // No opening hours: hide the "Hôm nay" row. Text-only hours
    // (hoursText) are shown as written, without claiming open or closed.
    $('#vd-today').hidden = !today && !hoursTextLine(c);
    if (today) $('#vd-today').innerHTML = `${icon('i-clock', 'icon icon--sm')}<span>Hôm nay (${WEEKDAYS[weekdayIndex()]}): ${esc(formatHours(today))} · ${openStatus(c)}</span>`;
    else if (hoursTextLine(c)) $('#vd-today').innerHTML = `${icon('i-clock', 'icon icon--sm')}<span>${hoursTextLine(c)}</span>`;

    // Back to the list: coming from vets.html returns to the same filters
    let back = 'vets.html';
    try { const ref = new URL(document.referrer); if (ref.pathname.endsWith('/vets.html')) back = ref.href; } catch (e) { /* no previous page */ }
    $('#vd-actions').innerHTML = `
      <a class="btn btn--primary" href="vet-booking.html?id=${c.id}">${icon('i-calendar', 'icon icon--sm')}Gửi yêu cầu đặt lịch</a>
      ${c.phone
        ? `<a class="btn btn--outline" href="tel:${esc(c.phone)}">${icon('i-phone', 'icon icon--sm')}Gọi điện</a>`
        : `<button type="button" class="btn btn--outline" disabled title="Cơ sở chưa cập nhật số điện thoại">${icon('i-phone', 'icon icon--sm')}Gọi điện</button>`}
      <a class="btn btn--outline" href="${esc(directionsUrl(c))}" target="_blank" rel="noopener">${icon('i-pin', 'icon icon--sm')}Chỉ đường</a>
      <a class="btn btn--outline" href="${esc(back)}">← Danh sách</a>`;

    // About: intro, then only facts the record holds (null = source silent, so the row is left out)
    const has = (arr) => !!(arr && arr.length);
    $('#vd-intro').textContent = c.intro || '';
    $('#vd-intro').hidden = !c.intro;
    const facts = [['Loại hình', typeLabel(c)]];
    if (has(c.species)) facts.push(['Nhận khám', c.species.join(', ')]);
    if (c.emergency247 === true) facts.push(['Cấp cứu', 'Trực 24/7']);
    if (c.inpatient === true) facts.push(['Lưu trú', 'Có lưu chuồng, theo dõi nội trú']);
    if (c.rating !== null) facts.push(['Đánh giá', `★ ${c.rating.toFixed(1)}${c.reviewCount ? ` · ${c.reviewCount} đánh giá trên Google Maps` : ''}`]);
    $('#vd-facts').innerHTML = facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
    $('#vd-doctors').innerHTML = has(c.doctors) ? c.doctors.map((x) => `<li>${esc(x)}</li>`).join('') : '';
    $('#vd-equipment').innerHTML = has(c.equipment) ? c.equipment.map((x) => `<li>${esc(x)}</li>`).join('') : '';
    $('#vd-doctors').parentElement.hidden = !has(c.doctors);
    $('#vd-equipment').parentElement.hidden = !has(c.equipment);
    $('#vd-team').hidden = !has(c.doctors) && !has(c.equipment);
    // Where the record comes from (https only)
    let src = null;
    try { src = c.sourceUrl ? new URL(c.sourceUrl) : null; } catch (e) { src = null; }
    $('#vd-source').hidden = !(src && src.protocol === 'https:');
    if (!$('#vd-source').hidden) $('#vd-source').innerHTML = `Thông tin lấy từ <a href="${esc(src.href)}" target="_blank" rel="noopener">${esc(src.hostname.replace(/^www\./, ''))}</a>${c.sample ? ', chưa được cơ sở xác nhận' : ''}.`;

    // Services by group (without groups, the known services as one list)
    const groups = c.serviceGroups || (c.services.length ? [{ group: 'Dịch vụ', items: c.services }] : []);
    $('#vd-services').innerHTML = groups.map((g) => `
      <tr><th scope="row">${esc(g.group)}</th><td><ul class="vsvc">${g.items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></td></tr>`).join('');
    $('#vd-services').closest('.detail-sec').hidden = !groups.length;

    // Contact: only rows the clinic provided; the address carries the directions link
    $('#vd-contact').innerHTML = `<dt>Địa chỉ</dt><dd>${esc(c.address)}<br><a href="${esc(directionsUrl(c))}" target="_blank" rel="noopener">Mở Google Maps</a></dd>`
      + (c.phone ? `<dt>Điện thoại</dt><dd><a href="tel:${esc(c.phone)}">${esc(formatPhone(c.phone))}</a></dd>` : '')
      + (c.website ? `<dt>Website</dt><dd><a href="${esc(c.website)}" target="_blank" rel="noopener">${esc(c.website)}</a></dd>` : '')
      + (c.social ? `<dt>Mạng xã hội</dt><dd>${esc(c.social)}</dd>` : '');

    // Hours Monday → Sunday, today in bold. Missing hours / emergency
    // note hides that part (both missing hides the section)
    const todayIdx = weekdayIndex();
    $('#vd-hours').innerHTML = c.hours ? WEEKDAYS.map((day, i) => `
      <tr class="${i === todayIdx ? 'is-today' : ''}"${i === todayIdx ? ' aria-current="date"' : ''}>
        <th scope="row">${day}${i === todayIdx ? ' (hôm nay)' : ''}</th>
        <td>${esc(formatHours(c.hours[i]))}</td>
      </tr>`).join('') : '';
    $('#vd-hours').closest('table').hidden = !c.hours;
    $('#vd-hours-text').textContent = c.hoursText || '';
    $('#vd-hours-text').hidden = !c.hoursText;
    $('#vd-emergency').textContent = c.emergencyNote || '';
    $('#vd-emergency').closest('.hint').hidden = !c.emergencyNote;
    $('#vd-hours').closest('.detail-sec').hidden = !c.hours && !c.hoursText && !c.emergencyNote;
  }
}
/* 4. Booking form (vet-booking.html) */
if ($('[data-vets="booking"]')) {
  const form = $('#booking-form');
  const f = form.elements;
  const steps = $$('.rstep', form);
  let current = 0;
  let clinic = findClinic(QS.get('id'));
  const clinicFixed = !!clinic;   // came from the detail page: clinic preselected

  // "Thú cưng của tôi": account pets (ACCOUNT_PETS, created pets
  // included, deleted ones gone). BACKEND: docs/api.md#pets
  const petInfo = (p) => [p.speciesLabel, p.breed, p.age].filter(Boolean).join(' · ');
  const SLOTS = [['Buổi sáng', ['08:00', '09:00', '10:00', '11:00']], ['Buổi chiều', ['14:00', '15:00', '16:00', '17:00']], ['Buổi tối', ['18:00', '19:00', '20:00']]];
  const viDate = (iso) => iso.split('-').reverse().join('/');   // 2026-12-09 → 09/12/2026
  const dayOf = (iso) => new Date(`${iso}T00:00`);
  const TODAY = isoDay();

  /* 4a. Step 1: clinic and services */
  if (clinicFixed) {
    $('#vb-crumb').innerHTML = `<a href="vet-detail.html?id=${clinic.id}">${esc(clinic.name)}</a> › `;
    $('#vb-clinic').innerHTML = `
      <div class="vb-clinic">
        <span class="vb-clinic__img ph clinic-cover" aria-hidden="true">${icon('i-steth')}${clinicPhoto(clinic)}</span>
        <span class="vb-clinic__text"><strong>${esc(clinic.name)}</strong><span class="muted">${esc(clinic.address)}</span></span>
        <a class="link-strong" href="vets.html">Đổi cơ sở</a>
      </div>`;
  } else {
    $('#vb-clinic').innerHTML = `
      <label class="field">Cơ sở thú y
        <select name="clinic" aria-describedby="err-clinic">
          <option value="">Chọn cơ sở thú y</option>
          ${CLINICS.map((c) => `<option value="${c.id}">${esc(c.name)} · ${esc(c.district || '')}</option>`).join('')}
        </select>
        <span class="f-err" id="err-clinic" aria-live="polite"></span>
      </label>
      <a class="link-strong" href="vets.html?view=map">Chưa biết chọn cơ sở nào? Xem bản đồ →</a>`;
  }
  // Each service: a checkbox row and a hidden detail box that opens when ticked. The general procedure comes
  // from SERVICE_GUIDE; the price line is drawn in paintServices() since it depends on the chosen clinic.
  const SVC = FILTER_OPTIONS.services;
  $('#vb-service-compare').innerHTML = SVC.map((s) => {
    const g = SERVICE_GUIDE[s.id] || {};
    return `
      <article class="svc-compare-card">
        <div class="svc-compare-card__top"><span><strong>${esc(s.label)}</strong><small>${esc(g.description || 'Dịch vụ theo nhu cầu của thú cưng.')}</small></span></div>
        <dl>
          <div><dt>Phù hợp</dt><dd>${esc(g.forWhom || 'Cơ sở tư vấn theo hồ sơ.')}</dd></div>
          <div><dt>Chi phí</dt><dd data-compare-price="${s.id}">Chọn cơ sở để xem giá</dd></div>
          <div><dt>Thời gian</dt><dd>${esc(g.time || 'Cơ sở tư vấn')}</dd></div>
          <div><dt>Phát sinh</dt><dd>${esc(g.extras || 'Cơ sở báo trước khi thực hiện.')}</dd></div>
        </dl>
        <button type="button" class="svc-compare-card__pick" data-compare-pick="${s.id}" aria-pressed="false">Chọn dịch vụ</button>
      </article>`;
  }).join('');
  $('#vb-services').innerHTML = SVC.map((s) => {
    const g = SERVICE_GUIDE[s.id] || { steps: [] };
    return `
    <div class="svc">
      <label class="svc__row"><input type="checkbox" name="services" value="${esc(s.label)}" data-svc="${s.id}" aria-controls="svc-${s.id}">${esc(s.label)}</label>
      <div class="svc__detail" id="svc-${s.id}" hidden>
        <p class="svc__price"><strong data-price="${s.id}"></strong><span class="svc__tag" data-tag="${s.id}"></span>${g.time ? `<span class="svc__time"><svg class="icon icon--sm" aria-hidden="true"><use href="#i-clock"/></svg>${esc(g.time)}</span>` : ''}</p>
        ${g.description ? `<p class="svc__description">${esc(g.description)}</p>` : ''}
        ${g.forWhom ? `<p class="svc__fit"><b>Phù hợp:</b> ${esc(g.forWhom)}</p>` : ''}
        ${g.includes && g.includes.length ? `<p class="svc__label">Quyền lợi gồm</p><ul class="svc__includes">${g.includes.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}
        ${g.extras ? `<p class="svc__extras"><b>Có thể phát sinh:</b> ${esc(g.extras)}</p>` : ''}
        ${g.prep ? `<p class="svc__prep"><b>Chuẩn bị:</b> ${esc(g.prep)}</p>` : ''}
        ${g.steps.length ? `<p class="svc__label">Quy trình</p><ol class="svc__steps">${g.steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}
        <p class="svc__note">Quy trình chung, mỗi cơ sở có thể khác đôi chút.</p>
      </div>
    </div>`;
  }).join('');
  // Hidden checkboxes keep the existing form validation; users pick through the comparison cards.

  // One service's price at the chosen clinic → { text, range: [low, high] or null without numbers }
  const moneyRange = ([lo, hi]) => (lo === hi ? money(lo) : `${lo.toLocaleString('vi-VN')} – ${money(hi)}`);
  function priceOf(id) {
    const g = SERVICE_GUIDE[id] || {};
    if (g.afterExam) return { text: 'Báo giá sau khi khám', range: null };
    if (!clinic) return { text: 'Chọn cơ sở thú y ở trên để xem giá', range: null };
    const clinicRange = clinic.prices && clinic.prices[id];
    const range = clinicRange || g.reference || null;
    if (!range) return { text: 'Cơ sở chưa cập nhật giá dịch vụ này', range: null };
    return {
      text: moneyRange(range) + (g.unit ? ` / ${g.unit}` : '') + (clinicRange ? '' : ' (tham khảo)'),
      range,
      reference: !clinicRange
    };
  }

  // Estimate: sum the low / high prices of the ticked services that have prices
  function estimate() {
    const picked = $$('input[name="services"]:checked', form).map((i) => SVC.find((s) => s.id === i.dataset.svc));
    const rows = picked.map((s) => ({ s, p: priceOf(s.id) }));
    const priced = rows.filter((r) => r.p.range);
    const total = priced.length
      ? moneyRange(priced.reduce(([lo, hi], r) => [lo + r.p.range[0], hi + r.p.range[1]], [0, 0]))
      : '';
    const notes = [];
    const missing = rows.filter((r) => !r.p.range).map((r) => r.s.label);
    if (clinic && priced.length && missing.length) notes.push(`Chưa gồm: ${missing.join(', ')}.`);
    priced.forEach((r) => { const unit = (SERVICE_GUIDE[r.s.id] || {}).unit; if (unit) notes.push(`${r.s.label} tính cho 1 ${unit}.`); });
    notes.push('Giá tham khảo, cơ sở báo giá cuối khi khám.');
    return { rows, total, notes, sample: !!(clinic && clinic.sample && priced.length) };
  }

  function paintServices() {
    $$('input[name="services"]', form).forEach((i) => {
      $(`#svc-${i.dataset.svc}`).hidden = !i.checked;
      const p = priceOf(i.dataset.svc);
      const strong = $(`[data-price="${i.dataset.svc}"]`);
      strong.textContent = p.text;
      strong.classList.toggle('is-none', !p.range);
      $(`[data-tag="${i.dataset.svc}"]`).innerHTML = p.range && clinic.sample ? '<span class="tag tag--sample">Giá mẫu</span>' : '';
      const comparePrice = $(`[data-compare-price="${i.dataset.svc}"]`);
      if (comparePrice) comparePrice.textContent = p.text;
      const comparePick = $(`[data-compare-pick="${i.dataset.svc}"]`);
      if (comparePick) {
        comparePick.textContent = i.checked ? 'Đã chọn' : 'Chọn dịch vụ';
        comparePick.setAttribute('aria-pressed', String(i.checked));
        comparePick.classList.toggle('is-selected', i.checked);
      }
    });
    const e = estimate();
    $('#vb-est').hidden = !e.rows.length;
    $('#vb-est-tag').innerHTML = e.sample ? '<span class="tag tag--sample">Giá mẫu</span>' : '';
    $('#vb-est-list').innerHTML = e.rows.map((r) => `<dt>${esc(r.s.label)}</dt><dd>${esc(r.p.text)}</dd>`).join('');
    $('#vb-est-total').textContent = e.total || (clinic ? 'Cơ sở báo giá khi liên hệ' : 'Chọn cơ sở để tạm tính');
    $('#vb-est-note').textContent = e.notes.join(' ');
  }
  $$('[data-compare-pick]', form).forEach((button) => {
    button.addEventListener('click', () => {
      const checkbox = $(`input[data-svc="${button.dataset.comparePick}"]`, form);
      checkbox.checked = !checkbox.checked;
      checkbox.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
  // One estimate line for the preview column and the done screen ('' = nothing to sum)
  function estimateText() {
    const e = estimate();
    if (!e.rows.length) return '';
    if (e.total) return e.total + (e.sample ? ' (giá mẫu)' : '');
    return clinic ? 'Cơ sở báo giá khi liên hệ' : '';
  }

  /* 4b. Step 2: pet (from the profile or typed in) */
  $('#vb-pets').innerHTML = ACCOUNT_PETS.map((p) => `
    <label class="choice"><input type="radio" name="pet" value="${p.id}">${petPic(p, 'choice__img ph', 'Ảnh')}
      <span><strong>${esc(p.name)}</strong><em>${esc(petInfo(p))}</em></span></label>`).join('') + `
    <label class="choice"><input type="radio" name="pet" value="new"><span class="choice__img ph">+</span>
      <span><strong>Bé chưa có hồ sơ</strong><em>Nhập nhanh tên và loài</em></span></label>`;
  if (accountPet(QS.get('pet'))) f.pet.value = QS.get('pet');

  // Profile sharing (pets with a profile only): switch on by default, every part ticked
  $('#vb-share-list').innerHTML = Object.entries(APPT_SHARE).map(([k, label]) =>
    `<label class="pick"><input type="checkbox" name="shareItems" value="${k}" checked><span>${label}</span></label>`).join('');
  const shareKeys = () => (accountPet(f.pet.value) && f.share.checked ? $$('input[name="shareItems"]:checked', form).map((i) => i.value) : []);
  function paintShare() {
    $('#vb-share').hidden = !accountPet(f.pet.value);
    $('#vb-share-items').disabled = !f.share.checked;
  }
  paintShare();

  /* 4c. Step 3: date and time slot */
  $('#vb-slots').innerHTML = SLOTS.map(([label, times]) => `
    <div class="slot-group"><span class="slot-group__label">${label}</span>
      <div class="pick-row">${times.map((t) => `<label class="pick"><input type="radio" name="slot" value="${t}" disabled><span>${t}</span></label>`).join('')}</div>
    </div>`).join('');
  f.date.min = TODAY;

  // Enable only slots inside the chosen day's opening hours; today also drops past times
  function paintSlots() {
    const iso = f.date.value;
    const day = iso ? dayOf(iso) : null;
    const hours = clinic && day ? hoursOn(clinic, day) : null;
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    let free = 0;
    $$('input[name="slot"]', form).forEach((r) => {
      const m = toMinutes(r.value);
      let ok = !!day && iso >= TODAY && hours !== 'Nghỉ';
      if (ok && hours) { const [from, to] = hours.split('-').map(toMinutes); ok = m >= from && m + 30 <= to; }   // needs ≥ 30 minutes before closing
      if (ok && iso === TODAY) ok = m >= nowMin + 30;                                                            // today: ≥ 30 minutes from now
      r.disabled = !ok;
      if (!ok && r.checked) r.checked = false;
      if (ok) free += 1;
    });
    let note;
    if (!day) note = 'Chọn ngày để xem khung giờ.';
    else if (hours === 'Nghỉ') note = `${WEEKDAYS[weekdayIndex(day)]} cơ sở nghỉ. Hãy chọn ngày khác.`;
    else if (hours) note = `Giờ mở cửa ${WEEKDAYS[weekdayIndex(day)]}: ${formatHours(hours)}.`;
    else note = 'Cơ sở chưa cập nhật giờ mở cửa. Bạn cứ chọn giờ mong muốn, cơ sở sẽ gọi lại để chốt.';
    if (day && hours !== 'Nghỉ' && !free) note += ' Ngày này đã hết khung giờ trống, hãy chọn ngày khác.';
    $('#vb-hours-text').textContent = note;
  }

  /* 4d. Step 4: prefill name and phone from the owner profile */
  const owner = Account.get();   // layout.js skips corrupt data and blocked storage
  if (owner.ownerName) f.fullName.value = owner.ownerName;
  if (owner.ownerPhone) f.phone.value = owner.ownerPhone;
  $('#vb-prefill').hidden = !(owner.ownerName || owner.ownerPhone);

  /* 4e. Per-step checks: red error under the field, valid fields unchanged */
  const ERR = { clinic: 'err-clinic', services: 'err-services', pet: 'err-pet', petName: 'err-petName', date: 'err-date', slot: 'err-slot', fullName: 'err-fullName', phone: 'err-phone' };
  const STEP_FIELDS = [['clinic', 'services'], ['pet', 'petName'], ['date', 'slot'], ['fullName', 'phone']];
  function setError(name, msg) {
    const box = document.getElementById(ERR[name]);
    if (box) box.textContent = msg || '';
    const el = f[name];
    if (el && el.tagName && el.type !== 'checkbox' && el.type !== 'radio') el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function stepErrors(i) {
    const errs = {};
    if (i === 0) {
      if (!clinic) errs.clinic = 'Chọn cơ sở thú y bạn muốn đặt lịch.';
      if (!$$('input[name="services"]:checked', form).length) errs.services = 'Chọn ít nhất 1 dịch vụ.';
    }
    if (i === 1) {
      if (!f.pet.value) errs.pet = 'Chọn thú cưng cần khám.';
      else if (f.pet.value === 'new' && !f.petName.value.trim()) errs.petName = 'Nhập tên bé.';
    }
    if (i === 2) {
      if (!f.date.value) errs.date = 'Chọn ngày khám.';
      else if (f.date.value < TODAY) errs.date = 'Chọn ngày từ hôm nay trở đi.';
      else if (!f.slot.value) errs.slot = 'Chọn một khung giờ còn trống.';
    }
    if (i === 3) {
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

  /* 4f. Steps */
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

  /* 4g. Preview (right column) */
  function summary() {
    const pet = accountPet(f.pet.value);
    const newName = f.petName.value.trim();
    const iso = f.date.value;
    return {
      clinic,
      services: $$('input[name="services"]:checked', form).map((i) => i.value),
      estimate: estimateText(),
      pet: pet ? `${pet.name} · ${petInfo(pet)}` : (f.pet.value === 'new' && newName ? `${newName} · ${f.petSpecies.value} (chưa có hồ sơ)` : ''),
      share: !pet ? '' : (shareKeys().map((k) => APPT_SHARE[k]).join(' · ') || 'Không chia sẻ'),
      time: [f.slot.value, iso ? `${WEEKDAYS[weekdayIndex(dayOf(iso))]} ${viDate(iso)}` : ''].filter(Boolean).join(', '),
      contact: [f.fullName.value.trim(), prettyPhone(f.phone.value)].filter(Boolean).join(' · '),
      note: f.note.value.trim()
    };
  }
  function preview() {
    const s = summary();
    $('#pv-clinic').textContent = s.clinic ? s.clinic.name : 'Chưa chọn cơ sở (bước 1)';
    $('#pv-address').textContent = s.clinic ? s.clinic.address : '';
    $('#pv-services').textContent = s.services.join(', ') || 'Chưa chọn (bước 1)';
    $('#pv-est').textContent = s.estimate || 'Tính khi chọn dịch vụ';
    $('#pv-pet').textContent = s.pet || 'Chưa chọn (bước 2)';
    $('#pv-share').textContent = s.share || (f.pet.value === 'new' ? 'Bé chưa có hồ sơ' : 'Chọn bé ở bước 2');
    $('#pv-time').textContent = s.time || 'Chưa chọn (bước 3)';
    $('#pv-contact').textContent = s.contact || 'Chưa nhập (bước 4)';
    $('#vb-note-count').textContent = `${f.note.value.length} / 500`;
  }

  // Editing a field clears its error and updates the preview
  form.addEventListener('input', (e) => { if (ERR[e.target.name]) setError(e.target.name, ''); preview(); });
  form.addEventListener('change', (e) => {
    const name = e.target.name;
    if (ERR[name]) setError(name, '');
    if (name === 'clinic') { clinic = findClinic(e.target.value); paintSlots(); paintServices(); }
    if (name === 'services') paintServices();   // tick opens the details, untick closes them; update the estimate
    if (name === 'pet') { $('#vb-new-pet').hidden = f.pet.value !== 'new'; setError('petName', ''); }
    if (name === 'pet' || name === 'share') paintShare();
    if (name === 'date') { setError('slot', ''); paintSlots(); }
    preview();
  });

  /* 4h. Submit → confirmation screen */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (current !== steps.length - 1 || !validate(current)) return;
    const btn = $('#btn-submit');
    btn.disabled = true;               // disable the button while sending so it cannot send twice
    btn.textContent = 'Đang gửi…';
    const s = summary();
    // Saved for Account › appointments (appointment-data.js).
    // BACKEND: docs/api.md#vets-and-appointments
    setTimeout(() => {
      const rec = Appointments.add({
        clinicId: s.clinic.id, clinicName: s.clinic.name, clinicAddress: s.clinic.address || '',
        services: s.services, estimate: s.estimate, pet: s.pet,
        petId: accountPet(f.pet.value) ? f.pet.value : '',   // pet-profile blocks deleting a pet with appointments
        share: shareKeys(),
        date: f.date.value, slot: f.slot.value, time: s.time,
        fullName: f.fullName.value.trim(), phone: prettyPhone(f.phone.value), note: s.note
      });
      if (!rec) {
        btn.disabled = false;
        btn.textContent = 'Gửi yêu cầu đặt lịch';
        showToast('Không lưu được lịch hẹn: trình duyệt đang chặn hoặc đã đầy bộ nhớ. Thử lại sau.');
        return;
      }
      showDone(s, rec);
    }, 700);
  });
  function showDone(s, rec) {
    $('#done-code').textContent = rec.id;
    // Logged out: the link goes through login and back to the appointments section
    $('#done-mine').href = Account.loggedIn() ? 'account.html?section=appointments' : loginUrl('account.html?section=appointments');
    $('#done-summary').innerHTML = [['Cơ sở', s.clinic.name], ['Dịch vụ', s.services.join(', ')], ['Tạm tính', s.estimate || 'Cơ sở báo giá khi liên hệ'], ['Thú cưng', s.pet], ...(s.share ? [['Chia sẻ hồ sơ', s.share]] : []), ['Thời gian', s.time], ['Liên hệ', s.contact], ['Ghi chú', s.note || 'Không có']]
      .map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
    $('#done-phone').textContent = prettyPhone(f.phone.value);
    $('#done-clinic').href = `vet-detail.html?id=${s.clinic.id}`;
    form.hidden = true;
    $('#booking-aside').hidden = true;
    $('#booking-layout').classList.add('is-done');
    $('#booking-done').hidden = false;
    window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
    $('#booking-done h1').focus({ preventScroll: true });
  }

  showStep(0);
  paintSlots();
  paintServices();
  preview();
}
