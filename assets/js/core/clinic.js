/* Shared clinic helpers for the home page and the 3 vet pages. Loads after data.js and layout.js.
   1 Lookup · 2 Opening hours · 3 Clinic card · 4 Sort and search */

/* 1. Lookup */
const findClinic = (id) => CLINICS.find((c) => c.id === Number(id)) || null;
const optionLabel = (list, id) => (list.find((o) => o.id === id) || {}).label;
const typeLabel = (c) => optionLabel(FILTER_OPTIONS.types, c.type) || 'Cơ sở thú y';   // the source does not say clinic or hospital
const formatPhone = (p) => String(p).replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3');
const directionsUrl = (c) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(c.address)}`;
// Directory photo over the icon box; removed if it fails to load
const clinicPhoto = (c) => (c.photo
  ? `<img class="ph-img" src="${esc(c.photo)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : '');
// Free-text hours when there is no 7-day table
const hoursTextLine = (c) => (!c.hours && c.hoursText ? `Giờ mở cửa: ${esc(c.hoursText)}` : '');

/* 2. Opening hours */
const WEEKDAYS = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật'];
const weekdayIndex = (date = new Date()) => (date.getDay() + 6) % 7;   // 0 = Monday … 6 = Sunday
const hoursOn = (c, date = new Date()) => (c.hours ? c.hours[weekdayIndex(date)] : null);
const toMinutes = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const formatHours = (h) => (h === 'Nghỉ' ? 'Nghỉ' : h.replace('-', ' – '));

// true / false, or null when hours are unknown
function isOpenNow(c, now = new Date()) {
  const h = hoursOn(c, now);
  if (!h) return null;
  if (h === 'Nghỉ') return false;
  const [from, to] = h.split('-').map(toMinutes);
  const mins = now.getHours() * 60 + now.getMinutes();
  return mins >= from && mins < to;
}

// Dot + text so it does not rely on colour. '' when hours are unknown.
function openStatus(c) {
  const open = isOpenNow(c);
  if (open === null) return '';
  return open ? '<span class="open-st open-st--on">Đang mở cửa</span>' : '<span class="open-st open-st--off">Đã đóng cửa</span>';
}

function openBadge(c) {
  const open = isOpenNow(c);
  if (open === null) return openStatus(c);
  const h = hoursOn(c);
  if (open) return `${openStatus(c)} · đến ${h.split('-')[1]}`;
  return `${openStatus(c)} · ${h === 'Nghỉ' ? 'hôm nay nghỉ' : `hôm nay ${formatHours(h)}`}`;
}

/* 3. Clinic card */
function clinicCard(c) {
  const meta = [openBadge(c) || hoursTextLine(c), c.distanceKm === null ? '' : `${c.distanceKm} km`].filter(Boolean);
  if (c.rating !== null) meta.push(`★ ${c.rating.toFixed(1)}${c.reviewCount ? ` (${c.reviewCount})` : ''}`);
  const tags = c.services.slice(0, 3).map((s) => `<span class="tag">${esc(s)}</span>`);
  if (c.services.length > 3) tags.push(`<span class="tag">+${c.services.length - 3}</span>`);
  if (c.emergency247 === true) tags.push('<span class="tag tag--sos">Cấp cứu 24/7</span>');
  if (c.partner) tags.push('<span class="tag tag--ok">Đối tác MyPet</span>');
  if (c.sample) tags.push('<span class="tag tag--sample">Dữ liệu mẫu</span>');
  const detail = `vet-detail.html?id=${c.id}`;
  return `
    <article class="card">
      <div class="card__img clinic-cover" aria-hidden="true">${icon('i-steth')}${clinicPhoto(c)}</div>
      <div class="card__body">
        <span class="card__type">${esc(typeLabel(c))}</span>
        <h3 class="card__title"><a href="${detail}">${esc(c.name)}</a></h3>
        <div class="card__meta">${meta.join(' · ')}</div>
        <div class="card__tags">${tags.join('')}</div>
        <div class="card__addr">${esc(c.address)}</div>
        <div class="card__actions">
          ${c.phone ? `<a class="btn btn--outline btn--sm" href="tel:${esc(c.phone)}">${icon('i-phone', 'icon icon--sm')}Gọi điện</a>` : ''}
          <a class="btn btn--primary btn--sm" href="${detail}">Xem chi tiết</a>
        </div>
      </div>
    </article>`;
}

/* 4. Sort and search */
// 'near' = closest first, 'rating' = highest first, else source order. Clinics missing the value go last.
function sortClinics(list, sort) {
  const key = sort === 'rating' ? 'rating' : sort === 'near' ? 'distanceKm' : null;
  if (!key) return list;
  const dir = key === 'rating' ? -1 : 1;
  return [...list].sort((a, b) => {
    if (a[key] === null && b[key] === null) return 0;
    if (a[key] === null) return 1;
    if (b[key] === null) return -1;
    return (a[key] - b[key]) * dir;
  });
}
