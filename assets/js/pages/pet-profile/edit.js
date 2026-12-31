/* "Sửa hồ sơ" dialog, and the "+ Thêm" button that opens it from an empty fact. */
import { html } from '../../core/util.js';
import { VN_PROVINCES } from '../../data/provinces.js';
import { PetRules } from '../../data/pet-rules.js';
import { PET_EDIT_FIELDS, applyPetEdit } from '../../data/account-pets.js';
import { $, $$, showToast, Account } from '../../core/layout.js';
import { BREEDS } from '../../data/breed-data.js';
import { neuteredOptions, breedPicker, savePetEdit } from '../pet-common.js';
import { pet, today, vnNum, parseKg, addLog, rec, saveRec } from './current-pet.js';
import { dialogForm } from './dialogs.js';
import { shownCover } from './header.js';
import { paintRail, paintPet } from './switcher.js';
import { allWeights } from './weight.js';

// An empty fact (overview, identity) shows "+ Thêm": it opens Sửa hồ sơ with that field focused (data-edit-field = form field name)
export const addFact = (field, what) => html`<button type="button" class="btn-link pp-fact__add" data-edit-field="${field}" aria-label="Thêm ${what}">+ Thêm</button>`;

const editDlg = $('#pp-edit');
const EF = $('#pp-edit-form').elements;
// Rules and messages: PetRules in pet-rules.js (shared with the add-pet form)
const EDIT = dialogForm($('#pp-edit-form'), 'pe', {
  name: () => PetRules.msg.name(EF.name.value),
  breed: () => PetRules.msg.breed(EF.breed.value),
  birth: () => PetRules.msg.birth(EF.birth.value),
  // A pet that never had a weight (created on add-pet.html)
  // may stay empty; once it has one, it cannot be cleared here
  weightKg: () => PetRules.msg.weight(EF.weightKg.value, !!pet.weightKg),
  microchip: () => PetRules.msg.microchip(EF.microchip.value)
});
PetRules.limit({ name: EF.name, breed: EF.breed, color: EF.color, microchip: EF.microchip, marks: EF.marks, health: EF.health,
  placeWard: EF.placeWard, placeAddress: EF.placeAddress });
EF.placeProvince.insertAdjacentHTML('beforeend', html`${VN_PROVINCES.map((v) => html`<option>${v}</option>`)}`);
EF.placeKind.insertAdjacentHTML('beforeend', html`${PetRules.PLACE_KINDS.map((v) => html`<option>${v}</option>`)}`);
EF.neutered.insertAdjacentHTML('beforeend', neuteredOptions());
const COVER_SETS = [['Basic', { '': 'Default', ...PetRules.COVER }], ['Stained Glass', PetRules.COVER_GLASS], ['Nostalgic', PetRules.COVER_NOSTALGIC], ['Zodiac', PetRules.COVER_ZODIAC],
  ...(Account.isAmbassador() ? [['Ambassador', PetRules.COVER_AMB]] : [])];
// Not offered for now. The set stays in the form, so a pet that already has one of these keeps it on save
const HIDDEN_SET = COVER_SETS.findIndex(([, list]) => list === PetRules.COVER_ZODIAC);
const coverPic = (v) => html`<span class="pp-cover__pic ${PetRules.coverDark(v) && 'cover-dark'}" data-cover="${v}" aria-hidden="true"></span>`;
$('#pe-cover').innerHTML = html`<div class="seg pp-covers__sets" role="group" aria-label="Nhóm nền">${COVER_SETS.map(([t], i) => html`<button type="button" class="seg__btn" lang="en" data-cover-set="${i}" ${i === HIDDEN_SET && 'hidden'}>${t}</button>`)}</div>
  ${COVER_SETS.map(([, list], i) => html`<div class="pp-covers__grid" data-cover-list="${i}">${Object.entries(list).map(([v, t]) => html`
  <label class="pp-cover"><input type="radio" class="visually-hidden" name="cover" value="${v}">${coverPic(v)}<span lang="en">${t}</span></label>`)}</div>`)}`;
// One set at a time; the dialog opens on the set of the current background
function showCoverSet(i) {
  $$('[data-cover-set]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.coverSet === i)));
  $$('[data-cover-list]').forEach((l) => { l.hidden = +l.dataset.coverList !== i; });
}
$('.pp-covers__sets').addEventListener('click', (ev) => { const b = ev.target.closest('[data-cover-set]'); if (b) showCoverSet(+b.dataset.coverSet); });
// The list stays folded; its summary shows the background picked right now
const coverBox = $('#pe-cover-box');
const coverSetOf = (v) => COVER_SETS.findIndex(([, list]) => Object.hasOwn(list, v));
const paintCoverNow = () => { const v = EF.cover.value; $('#pe-cover-now').innerHTML = html`${coverPic(v)}<span lang="en">${COVER_SETS[coverSetOf(v)][1][v]}</span>`; };
$('#pe-cover').addEventListener('change', paintCoverNow);
coverBox.addEventListener('toggle', () => { if (coverBox.open) coverBox.scrollIntoView({ block: 'start' }); });   // it opens below the fold
// Breed field: list by the pet's fine species code (pet.animal, same
// keys as BREEDS). Species without a list (reptiles…) get a plain input.
breedPicker($('#pe-breed'), () => (BREEDS[pet.animal] ? pet.animal : ''));
const FIELD_LABEL = { breed: 'giống', sex: 'giới tính', birth: 'ngày sinh', color: 'màu lông', microchip: 'số microchip', marks: 'đặc điểm nhận dạng', health: 'dị ứng / bệnh nền / thuốc', neutered: 'triệt sản' };
PetRules.PLACE.forEach((k) => { FIELD_LABEL[k] = 'nơi đang nuôi'; });   // the 4 place fields share one label and one history entry
// focus = a form field name ("+ Thêm" on an empty fact); default the name field
function openEdit(focus = 'name') {
  if (!editDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp sửa nhanh.'); return; }
  $('#pp-edit-title').textContent = `Sửa hồ sơ ${pet.name}`;
  EF.name.value = pet.name;
  EF.breed.value = pet.breed;
  EF.sex.value = pet.sex;
  EF.birth.value = pet.birth || '';
  EF.birth.max = today();
  EF.weightKg.value = pet.weightKg ? vnNum(pet.weightKg) : '';   // created pets may have no weight
  $('#pe-weight-req').hidden = !pet.weightKg;
  $('#pe-weight-opt').hidden = !!pet.weightKg;
  EF.color.value = pet.color || '';
  EF.microchip.value = pet.microchip || '';
  EF.marks.value = pet.marks || '';
  EF.health.value = pet.health || '';
  EF.neutered.value = pet.neutered || '';
  EF.cover.forEach((r) => { r.checked = r.value === shownCover(); });   // .value = '' would check none
  coverBox.open = false;
  const set = coverSetOf(EF.cover.value);
  showCoverSet(set === HIDDEN_SET ? 0 : set);
  paintCoverNow();
  PetRules.PLACE.forEach((k) => { EF[k].value = pet[k] || ''; });   // sample pets have none: empty
  EDIT.clear();
  editDlg.showModal();
  (EF[focus] || EF.name).focus();
}
$('#pp-edit-open').addEventListener('click', () => openEdit());
['#pp-info', '#pp-ident'].forEach((s) => $(s).addEventListener('click', (e) => {
  const b = e.target.closest('[data-edit-field]');
  if (b) openEdit(b.dataset.editField);
}));
$('#pp-edit-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!EDIT.ok()) return;
  const next = {
    name: EF.name.value.trim(), breed: EF.breed.value.trim(), sex: EF.sex.value, birth: EF.birth.value,
    weightKg: parseKg(EF.weightKg.value) || null,   // null = still no weight (only when the pet had none)
    color: EF.color.value.trim(), microchip: PetRules.chip(EF.microchip.value),
    marks: EF.marks.value.trim(), health: EF.health.value.trim(), neutered: EF.neutered.value, cover: EF.cover.value,
    placeProvince: EF.placeProvince.value, placeWard: EF.placeWard.value.trim(),
    placeAddress: EF.placeAddress.value.trim(), placeKind: EF.placeKind.value
  };
  const asText = (v) => (v == null ? '' : String(v));
  const changed = PET_EDIT_FIELDS.filter((k) => asText(next[k]) !== asText(pet[k]));
  editDlg.close();
  $('#pp-edit-open').focus();
  if (!changed.length) { showToast('Chưa có thay đổi nào.'); return; }
  const words = [...new Set(changed.filter((k) => FIELD_LABEL[k]).map((k) => FIELD_LABEL[k]))];
  const parts = [];
  if (changed.includes('name')) parts.push(`Đổi tên: ${pet.name} → ${next.name}`);
  if (changed.includes('weightKg')) parts.push(`Cân nặng: ${pet.weight} → ${vnNum(next.weightKg)} kg`);
  if (words.length) parts.push(`Sửa ${words.join(', ')}`);
  if (parts.length) addLog(parts.join(' · '));   // a new background alone is not pet history
  if (changed.includes('weightKg')) {
    // A weight edited here is also today's weighing in the health
    // book (replaces one on the same day, sample ones too)
    const d = today();
    allWeights().filter((w) => w.sample && w.date === d).forEach((w) => rec.weightHidden.push(w.id));
    rec.weights = rec.weights.filter((w) => w.date !== d).concat({ id: `w-${Date.now().toString(36)}`, date: d, kg: next.weightKg }).slice(-60);
  }
  saveRec();
  const fields = {};
  changed.forEach((k) => { fields[k] = next[k]; });
  savePetEdit(pet.id, fields);
  applyPetEdit(pet, next);
  paintRail();
  paintPet();
  showToast(`Đã lưu hồ sơ ${pet.name}.`);
});
