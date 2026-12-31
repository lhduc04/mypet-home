/* Deleting a pet, from the "⋯" menu. Loaded on the first click (pet-profile.js): the checks need the adoption, lost,
   appointment and member data, which nothing else on the page uses. */
import { readObj, writeJSON, readList } from '../../core/util.js';
import { PET_EDITS_KEY, PET_ORDER_KEY, ACCOUNT_PETS, PetsDeleted } from '../../data/account-pets.js';
import { $, askConfirm, showToast } from '../../core/layout.js';
import { AdoptPosts } from '../../data/adopt-data.js';
import { LostMine } from '../../data/lost-data.js';
import { Appointments, APPT_OPEN } from '../../data/appointment-data.js';
import { Members } from '../../data/member-data.js';
import { CARE_KEY, Expenses } from '../../data/pet-care-data.js';
import { PET_REC_KEY } from '../../data/pet-tasks-data.js';
import { PetData } from '../../data/pet-data.js';
import { Transfers } from '../pet-common.js';
import { today, lastPet, LAST_PET_KEY, pet } from './current-pet.js';
import { moreBtn } from './header.js';
import { selectPet } from './switcher.js';

// Wipes the pet's own data and cannot be undone, so
// askConfirm first. Blocked while the pet has open work involving other people (the
// message says what to finish first), or when it is the only pet (calendar, expenses,
// booking… need at least one). Sample pets are only hidden (PetsDeleted in account-pets.js).
// Resolves to the list of messages ([] = nothing blocks).
const petBlockers = (p) => Promise.all([Transfers.list(), Appointments.list(), AdoptPosts.list(), LostMine.list()]).then(([transfers, appts, posts, mine]) => {
  const out = [];
  if (posts.some((x) => x.fromPet === p.id)) {
    out.push('Tin cho nuôi đang đăng: bấm "Gỡ tin" ở trang tin (mục Nhận nuôi).');
  }
  // Old lost posts without a pet id (fromPet): match by name
  if (mine.posts.some((x) => x.kind === 'lost' && x.status === 'lost' && (x.fromPet ? x.fromPet === p.id : x.name === p.name))) {
    out.push('Tin báo mất chưa đóng: bấm "Đã tìm thấy bé" hoặc "Gỡ tin" ở trang tin (mục Thất lạc).');
  }
  if (transfers.some((t) => t.pet === p.id)) {
    out.push('Yêu cầu chuyển chủ đang chờ: bấm "Hủy yêu cầu" ở trang Chuyển chủ.');
  }
  // Old appointments without petId: match the "Name · …" prefix
  const d = today();
  if (appts.some((a) => APPT_OPEN.includes(a.status) && a.date >= d
    && (a.petId ? a.petId === p.id : typeof a.pet === 'string' && a.pet.startsWith(`${p.name} · `)))) {
    out.push('Lịch hẹn thú y sắp tới: bấm "Hủy lịch" ở Tài khoản › Lịch hẹn thú y.');
  }
  return out;
});
// The pet's own data, stored by id. Posts, applications and
// appointments are blocked above, so they need no wipe here.
function wipePetData(id) {
  [PET_REC_KEY, CARE_KEY, PET_EDITS_KEY].forEach((key) => {
    const all = readObj(key);
    if (id in all) { delete all[id]; writeJSON(key, all); }
  });
  Expenses.dropPet(id);
  writeJSON(PET_ORDER_KEY, readList(PET_ORDER_KEY).filter((x) => x !== id));
  Members.dropPet(id);   // per-pet member permissions (data/member-data.js)
  if (lastPet() === id) { try { localStorage.removeItem(LAST_PET_KEY); } catch (e) { } }
}
export function askDelete() {
  const p = pet;
  if (ACCOUNT_PETS.length < 2) {
    askConfirm(`${p.name} là bé duy nhất trong tài khoản nên chưa xóa được.`, { ok: 'Đã hiểu', cancel: null }).then(() => moreBtn.focus());
    return;
  }
  petBlockers(p).then((block) => {
    if (block.length) {
      askConfirm(`Chưa xóa được hồ sơ ${p.name}. Bạn xử lý xong những việc sau rồi xóa lại:\n• ${block.join('\n• ')}`, { ok: 'Đã hiểu', cancel: null }).then(() => moreBtn.focus());
      return;
    }
    confirmDelete(p);
  }, () => showToast('Chưa kiểm tra được việc đang mở của bé. Tải lại trang để thử lại.'));
}
function confirmDelete(p) {
  askConfirm(`Xóa hồ sơ ${p.name}?\nSổ sức khỏe, nhật ký, nhắc nhở, giấy tờ và chi phí của bé cũng bị xóa. Người quét mã QR PetID của bé sẽ không thấy hồ sơ nữa. Không hoàn tác được.`,
    { ok: 'Xóa hồ sơ', cancel: 'Giữ lại', danger: true }).then((ok) => {
    if (!ok) { moreBtn.focus(); return; }
    if (!PetsDeleted.add(p.id)) { showToast('Chưa xóa được: trình duyệt không cho lưu.'); return; }
    wipePetData(p.id);
    PetData.forget(p.id);
    ACCOUNT_PETS.splice(ACCOUNT_PETS.indexOf(p), 1);
    const next = ACCOUNT_PETS[0];
    try { history.replaceState(null, '', `?pet=${next.id}`); } catch (err) { /* the browser refused: the address keeps the old pet */ }
    showToast(`Đã xóa hồ sơ ${p.name}.`);
    selectPet(next.id).then(() => $('#pp-name').focus());   // selectPet redraws the rail
  });
}
