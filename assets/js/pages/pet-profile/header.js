/* Pet profile header: photo, name, species · breed · age, PetID, the pending transfer bar, the strip with the most
   urgent task, the "⋯" menu and the box for sharing the profile with a vet. */
import { html, isoDay, shortPetId } from '../../core/util.js';
import { $, petPic, icon, showToast, Account } from '../../core/layout.js';
import { PetRules } from '../../data/data.js';
import { HEALTH_TYPES } from '../../data/pet-care-data.js';
import { nextCare, SHOT_TYPES, ddmm } from '../../data/pet-tasks-data.js';
import { Transfers, cancelTransfer } from '../pet-common.js';
import { pet, rec, sample, today, vnDate, care, onSave, copyText } from './current-pet.js';

const PIC_CAM = html`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>`;

// The last update shows on the history box (documents tab).
// Pending transfer: one line with the new owner and a cancel button. Drawn when Transfers.list()
// resolves, only if the same pet is still open; on a failed read the bar stays hidden.
let shownTransfer = null;
function paintTransferBar() {
  const p = pet;
  return Transfers.list().then((all) => {
    if (p !== pet) return;
    shownTransfer = all.find((t) => t.pet === p.id) || null;
    const tr = shownTransfer;
    const bar = $('#pp-transfer-bar');
    bar.hidden = !tr;
    bar.innerHTML = tr ? html`<span>Đang chuyển ${p.name} cho <strong>${tr.name || 'chủ mới'}</strong>, chờ xác nhận</span>
      <button type="button" class="btn-link" data-tr-cancel>Hủy yêu cầu</button>` : '';
  }, () => { if (p === pet) { shownTransfer = null; $('#pp-transfer-bar').hidden = true; } });
}
// Header background to show: an ambassador one only while the owner is an ambassador, else the default
export const shownCover = () => (Object.hasOwn(PetRules.COVER_AMB, pet.cover || '') && !Account.isAmbassador() ? '' : pet.cover || '');
function paintCover() {
  const head = $('.pp-head');
  const cover = shownCover();
  if (cover) head.dataset.cover = cover; else delete head.dataset.cover;
  head.classList.toggle('cover-amb', Object.hasOwn(PetRules.COVER_AMB, cover));
}
export function paintHead() {
  const photo = $('#pp-photo');
  photo.innerHTML = html`${petPic(pet, 'pp-head__pic')}<span class="pp-head__cam" aria-hidden="true">${PIC_CAM}</span>`;
  photo.setAttribute('aria-label', `Đổi ảnh của ${pet.name}`);
  paintCover();
  $('#pp-name').textContent = pet.name;
  $('#pp-kind').innerHTML = html.join([pet.speciesLabel, pet.breed, html`<span>${pet.age}</span>`], ' · ');   // the age span never breaks mid-phrase
  // Last update: the newest own change, else the newest sample history entry
  const lastDay = rec.log[0] ? isoDay(new Date(rec.log[0].at)) : (sample().log[0] || [''])[0];
  const ago = lastDay ? Math.round((new Date(today()) - new Date(lastDay)) / 864e5) : 0;
  $('#pp-updated').textContent = lastDay ? `Cập nhật ${ago <= 0 ? 'hôm nay' : ago === 1 ? 'hôm qua' : ago <= 60 ? `${ago} ngày trước` : vnDate(lastDay)}` : '';
  paintTransferBar();
  paintNext();
  $('#pp-id').innerHTML = html`<span>Mã PetID</span><span class="pp-code" title="${pet.petId}">${shortPetId(pet.petId)}</span><button type="button" class="btn-link" data-copy-id aria-label="Sao chép mã PetID đầy đủ">Sao chép</button>`;
  $('#pp-transfer').href = `pet-transfer.html?pet=${pet.id}`;
  $('#pp-lost').href = `lost-report.html?pet=${pet.id}`;
  $('#pp-adopt').href = `adopt-post.html?pet=${pet.id}`;
  $('#pp-cost-link').href = `pet-expenses.html?pet=${pet.id}`;
  $('#pp-cost-add').href = `pet-expenses.html?pet=${pet.id}&add=1`;
  $('#pp-cal-link').href = `pet-calendar.html?pet=${pet.id}`;
}
// Strip under the name: the most urgent open task (due within 7 days, today or overdue), on every tab.
// nextCare() = the same pick as the home card and the care calendar, from the record and care already loaded.
function paintNext() {
  const t = nextCare(pet.id, rec, care);
  const box = $('#pp-next');
  box.hidden = !t || t.level !== 'urgent';
  if (box.hidden) { box.innerHTML = ''; return; }
  const type = SHOT_TYPES.find((x) => HEALTH_TYPES[x].kind === t.kind);
  const act = t.kind === 'vaccine' || t.kind === 'visit' ? html`<a class="btn btn--primary btn--sm" href="vet-booking.html?pet=${pet.id}">Đặt lịch</a>`
    : type ? html`<button type="button" class="btn btn--primary btn--sm" data-log-shot="${type}">Ghi lại</button>`
    : html`<button type="button" class="btn btn--outline btn--sm" data-show-todo>Xem việc</button>`;
  box.innerHTML = html`${icon('i-bell', 'icon')}<p><strong>${t.title}</strong><span>Hạn ${ddmm(t.date)} · ${t.due}</span></p>${act}`;
}
onSave(paintNext);
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-copy-id]')) copyText(pet.petId, 'Đã sao chép mã PetID.');
});
$('#pp-transfer-bar').addEventListener('click', (e) => {
  const tr = e.target.closest('[data-tr-cancel]') && shownTransfer;
  if (!tr) return;
  const p = pet;
  cancelTransfer(tr, p.name).then((ok) => {
    if (!ok) return;
    showToast(`Đã hủy yêu cầu chuyển. ${p.name} vẫn ở trong hồ sơ của bạn.`);
    return paintTransferBar().then(() => $('#pp-name').focus());
  });
});

// Share the profile with a vet + "⋯" menu (transfer / gift, rehoming post)
export function setShare(open) {
  $('#share-box').hidden = !open;
  $('#share-toggle').setAttribute('aria-expanded', String(open));
}
$('#share-toggle').addEventListener('click', () => {   // inside the "⋯" menu: close it and open the share box under the header
  const open = $('#share-box').hidden;
  setMenu(false);
  setShare(open);
  (open ? $('#share-copy') : moreBtn).focus();
});
$('#share-copy').addEventListener('click', () => {
  // BACKEND: docs/api.md#pet-care
  copyText(`${location.origin}${location.pathname}?share=${Math.random().toString(36).slice(2, 10)}`, `Đã sao chép link xem hồ sơ của ${pet.name} (24 giờ).`);
});
export const moreBtn = $('#pp-more-btn');
const moreMenu = $('#pp-more-menu');
export function setMenu(open) {
  moreMenu.hidden = !open;
  moreBtn.setAttribute('aria-expanded', String(open));
}
moreBtn.addEventListener('click', () => {
  const open = moreMenu.hidden;
  setMenu(open);
  if (open) $('a, button', moreMenu).focus();
});
document.addEventListener('click', (e) => { if (!moreMenu.hidden && !e.target.closest('.pp-more')) setMenu(false); });
moreMenu.addEventListener('focusout', (e) => { if (!e.relatedTarget || !e.relatedTarget.closest('.pp-more')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !moreMenu.hidden) { setMenu(false); moreBtn.focus(); }
});
