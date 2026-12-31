/* Shared clinic helpers for the home page and the 3 vet pages.
   1 Lookup · 2 Opening hours · 3 Booking channel · 4 Clinic card · 5 Sort and search */
import { html } from './util.js';
import { CLINICS, FILTER_OPTIONS } from '../data/clinic-data.js';
import { icon } from './layout.js';

/* 1. Lookup */
export const findClinic = (id) => CLINICS.find((c) => c.id === Number(id)) || null;
export const optionLabel = (list, id) => (list.find((o) => o.id === id) || {}).label;
export const typeLabel = (c) => optionLabel(FILTER_OPTIONS.types, c.type) || 'Cơ sở thú y';   // the source does not say clinic or hospital
export const formatPhone = (p) => String(p).replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3');
export const directionsUrl = (c) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(c.address)}`;
// Directory photo over the icon box; removed if it fails to load
export const clinicPhoto = (c) => (c.photo
  ? html`<img class="ph-img" src="${c.photo}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : '');
// Free-text hours when there is no 7-day table
export const hoursTextLine = (c) => (!c.hours && c.hoursText ? html`Giờ mở cửa: ${c.hoursText}` : '');

/* 2. Opening hours */
export const WEEKDAYS = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật'];
export const weekdayIndex = (date = new Date()) => (date.getDay() + 6) % 7;   // 0 = Monday … 6 = Sunday
export const hoursOn = (c, date = new Date()) => (c.hours ? c.hours[weekdayIndex(date)] : null);
export const toMinutes = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
export const formatHours = (h) => (h === 'Nghỉ' ? 'Nghỉ' : h.replace('-', ' – '));

// true / false, or null when hours are unknown
export function isOpenNow(c, now = new Date()) {
  const h = hoursOn(c, now);
  if (!h) return null;
  if (h === 'Nghỉ') return false;
  const [from, to] = h.split('-').map(toMinutes);
  const mins = now.getHours() * 60 + now.getMinutes();
  return mins >= from && mins < to;
}

// Dot + text so it does not rely on colour. '' when hours are unknown.
export function openStatus(c) {
  const open = isOpenNow(c);
  if (open === null) return '';
  return open ? html`<span class="open-st open-st--on">Đang mở cửa</span>` : html`<span class="open-st open-st--off">Đã đóng cửa</span>`;
}

export function openBadge(c) {
  const open = isOpenNow(c);
  if (open === null) return openStatus(c);
  const h = hoursOn(c);
  if (open) return html`${openStatus(c)} · đến ${h.split('-')[1]}`;
  return html`${openStatus(c)} · ${h === 'Nghỉ' ? 'hôm nay nghỉ' : `hôm nay ${formatHours(h)}`}`;
}

/* 3. Booking channel: how this clinic takes appointments
   'mypet' = MyPet partner, request form on vet-booking.html · 'web' = the clinic's own online booking page (bookingUrl)
   · 'phone' = call only (every other clinic: MyPet has no booking channel for it) */
function bookingWeb(c) {
  try { const u = new URL(c.bookingUrl); return u.protocol === 'https:' ? u.href : ''; } catch (e) { return ''; }
}
export const bookingMode = (c) => (c.partner ? 'mypet' : bookingWeb(c) ? 'web' : 'phone');
export const BOOKING_TEXT = { mypet: 'Gửi yêu cầu qua MyPet, cơ sở gọi lại chốt giờ', web: 'Trên trang đặt lịch của cơ sở', phone: 'Gọi điện cho cơ sở' };
// The main booking button for a card or the detail page ('' for a phone-only clinic without a number)
export function bookingAction(c, cls = 'btn btn--primary') {
  const mode = bookingMode(c);
  if (mode === 'mypet') return html`<a class="${cls}" href="vet-booking.html?id=${c.id}">${icon('i-calendar', 'icon icon--sm')}Đặt lịch</a>`;
  if (mode === 'web') return html`<a class="${cls}" href="${bookingWeb(c)}" target="_blank" rel="noopener">${icon('i-calendar', 'icon icon--sm')}Đặt lịch online<span class="visually-hidden"> (trang của cơ sở, mở tab mới)</span> ↗</a>`;
  return c.phone ? html`<a class="${cls}" href="tel:${c.phone}">${icon('i-phone', 'icon icon--sm')}Gọi đặt lịch</a>` : '';
}

/* 4. Clinic card */
export function clinicCard(c) {
  const meta = [openBadge(c) || hoursTextLine(c), c.distanceKm === null ? '' : `${c.distanceKm} km`].filter(Boolean);
  if (c.rating !== null) meta.push(`★ ${c.rating.toFixed(1)}${c.reviewCount ? ` (${c.reviewCount})` : ''}`);
  const tags = c.services.slice(0, 3).map((s) => html`<span class="tag">${s}</span>`);
  if (c.services.length > 3) tags.push(html`<span class="tag">+${c.services.length - 3}</span>`);
  if (c.emergency247 === true) tags.push(html`<span class="tag tag--sos">Cấp cứu 24/7</span>`);
  if (c.partner) tags.push(html`<span class="tag tag--ok">Đối tác MyPet</span>`);
  const detail = `vet-detail.html?id=${c.id}`;
  return html`
    <article class="card">
      <div class="card__img clinic-cover" aria-hidden="true">${icon('i-steth')}${clinicPhoto(c)}</div>
      <div class="card__body">
        <span class="card__type">${typeLabel(c)}</span>
        <h3 class="card__title"><a href="${detail}">${c.name}</a></h3>
        <div class="card__meta">${html.join(meta, ' · ')}</div>
        <div class="card__tags">${tags}</div>
        <div class="card__addr">${c.address}</div>
        <div class="card__actions">
          <a class="btn btn--outline btn--sm" href="${detail}">Xem chi tiết</a>
          ${bookingAction(c, 'btn btn--primary btn--sm')}
        </div>
      </div>
    </article>`;
}

/* 5. Sort and search */
// 'near' = closest first, 'rating' = highest first, else source order. Clinics missing the value go last.
export function sortClinics(list, sort) {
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
