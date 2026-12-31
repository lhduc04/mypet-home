/* Weight, at the end of the health book tab. */
import { isoDay, html, byIso } from '../../core/util.js';
import { applyPetEdit } from '../../data/account-pets.js';
import { $ } from '../../core/layout.js';
import { ddmm } from '../../data/pet-tasks-data.js';
import { savePetEdit } from '../pet-common.js';
import { vnNum, sample, pet, today, rec, vnDate, addLog, saveRec, parseKg, undoToast, putBack } from './current-pet.js';
import { refreshPanels } from './tabs.js';
import { paintHead } from './header.js';

/* Latest value and change, chart of the last 6,
   dated weight log. Sample weights (PET_SAMPLE: one per month on the 15th, never after
   today) can be edited / deleted: edit = hide the sample and add your own; delete = hide
   (rec.weightHidden). The profile weight always follows the newest dated weighing. */
const WT_SHOW = 5;
let wtEdit = null;   // id being edited; null = new entry
let wtAll = false;   // "Xem tất cả" clicked
export const kgText = (kg) => `${vnNum(kg)} kg`;
export function allWeights() {
  const n = sample().weights.length;
  const samples = sample().weights.map((kg, i) => {
    const d = new Date(); d.setDate(15); d.setMonth(d.getMonth() - (n - 1 - i));
    const iso = isoDay(d);
    return { id: `s-${pet.id}-${i}`, date: iso > today() ? today() : iso, kg, sample: true };
  }).filter((w) => !rec.weightHidden.includes(w.id));
  return samples.concat(rec.weights).sort((a, b) => byIso(a.date, b.date));
}
function syncPetWeight() {
  const last = allWeights().at(-1);
  if (!last || last.kg === pet.weightKg) return;
  applyPetEdit(pet, { weightKg: last.kg });
  savePetEdit(pet.id, { weightKg: last.kg });
}
// "+0,4 kg so với lần trước": plain colour both ways, a change alone is neither good nor bad
export function weightDiff(ws) {
  if (ws.length < 2) return '';
  const diff = Math.round((ws.at(-1).kg - ws.at(-2).kg) * 100) / 100;
  return html`<span class="wt-diff">${diff > 0 ? '+' : ''}${diff ? kgText(diff) : 'Không đổi'} so với lần trước</span>`;
}
function paintWeights() {
  const ws = allWeights();
  const last = ws.at(-1);
  $('#wt-now').innerHTML = last
    ? html`<strong>${kgText(last.kg)}</strong> <span>cân ngày ${vnDate(last.date)}</span>${weightDiff(ws)}`
    : html`<span>Chưa có lần cân nào. <button type="button" class="btn-link" data-proxy="#wt-add">+ Ghi cân</button></span>`;
  const recent = ws.slice(-6);
  const max = Math.max(...recent.map((w) => w.kg), 0.1) * 1.15;
  $('#weight-bars').innerHTML = html`${recent.map((w, i) => html`
    <div class="bar ${i === recent.length - 1 ? 'is-last' : ''}" title="${vnDate(w.date)}: ${kgText(w.kg)}">
      <b>${vnNum(w.kg)}</b><i style="height:${Math.round((w.kg / max) * 85)}%"></i></div>`)}`;
  $('#weight-labels').innerHTML = html`${recent.map((w) => html`<span>${ddmm(w.date)}</span>`)}`;
  const rows = ws.slice().reverse();   // newest on top
  $('#wt-log').innerHTML = html`${(wtAll ? rows : rows.slice(0, WT_SHOW)).map((w) => html`
    <li${w.id === wtEdit ? html` class="is-editing"` : ''}><span>${vnDate(w.date)}</span>
      <strong>${kgText(w.kg)}</strong><button type="button" data-wt-edit="${w.id}" aria-label="Sửa lần cân ngày ${vnDate(w.date)}">Sửa</button></li>`)}`;
  const more = $('#wt-more');
  more.hidden = rows.length <= WT_SHOW;
  more.textContent = wtAll ? 'Thu gọn' : `Xem tất cả ${rows.length} lần cân`;
}
function closeWeightForm() { wtEdit = null; $('#weight-form').hidden = true; $('#wt-add').hidden = false; }
export function openWeightForm(id) {
  const w = id ? allWeights().find((x) => x.id === id) : null;
  wtEdit = w ? w.id : null;
  const f = $('#weight-form');
  f.hidden = false;
  $('#wt-add').hidden = true;
  $('#wt-date').max = today();
  if (pet.birth) $('#wt-date').min = pet.birth;
  $('#wt-date').value = w ? w.date : today();
  $('#weight-input').value = w ? vnNum(w.kg) : '';
  $('#wt-save').textContent = w ? 'Cập nhật' : 'Lưu';
  $('#wt-del').hidden = !w;
  $('#weight-msg').textContent = '';
  ['wt-date', 'weight-input'].forEach((x) => $(`#${x}`).removeAttribute('aria-invalid'));
  paintWeights();   // highlight the row being edited
  $('#weight-input').focus();
}
function weightChanged(text) {
  rec.weights = rec.weights.slice(-60);
  addLog(text);
  saveRec();
  syncPetWeight();
  closeWeightForm();
  paintWeights(); paintHead(); refreshPanels('p-ov', 'p-docs');
  $('#weight-msg').classList.remove('is-error');
  $('#weight-msg').textContent = text + '.';
  $('#wt-add').focus();
}
// The tab opens or the pet changes: back to the short log with the form closed
export function paintWeightBox() { closeWeightForm(); wtAll = false; $('#weight-msg').textContent = ''; paintWeights(); }

$('#wt-add').addEventListener('click', () => openWeightForm(null));
$('#wt-cancel').addEventListener('click', () => { closeWeightForm(); paintWeights(); $('#wt-add').focus(); });
$('#wt-more').addEventListener('click', () => { wtAll = !wtAll; paintWeights(); });
$('#wt-log').addEventListener('click', (e) => { const b = e.target.closest('[data-wt-edit]'); if (b) openWeightForm(b.dataset.wtEdit); });
$('#weight-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const msg = $('#weight-msg');
  const date = $('#wt-date').value;
  const kg = parseKg($('#weight-input').value);
  const bad = !date ? ['wt-date', 'Chọn ngày cân.'] : date > today() ? ['wt-date', 'Ngày cân không được sau hôm nay.']
    : pet.birth && date < pet.birth ? ['wt-date', `Ngày cân không được trước ngày sinh của ${pet.name}.`]
    : !kg ? ['weight-input', 'Nhập cân nặng hợp lệ (kg), VD: 28,2'] : null;
  ['wt-date', 'weight-input'].forEach((x) => $(`#${x}`).setAttribute('aria-invalid', bad && bad[0] === x ? 'true' : 'false'));
  if (bad) { msg.textContent = bad[1]; msg.classList.add('is-error'); $(`#${bad[0]}`).focus(); return; }
  const old = wtEdit ? allWeights().find((x) => x.id === wtEdit) : null;
  if (old) {
    if (old.sample) { rec.weightHidden.push(old.id); rec.weights.push({ id: `w-${Date.now().toString(36)}`, date, kg }); }
    else rec.weights = rec.weights.map((x) => (x.id === old.id ? { id: x.id, date, kg } : x));
    weightChanged(`Sửa lần cân ${vnDate(old.date)}: ${kgText(old.kg)} → ${kgText(kg)}${date !== old.date ? `, ngày ${vnDate(date)}` : ''}`);
  } else {
    rec.weights.push({ id: `w-${Date.now().toString(36)}`, date, kg });
    weightChanged(`Ghi cân nặng ngày ${vnDate(date)}: ${kgText(kg)}`);
  }
});
$('#wt-del').addEventListener('click', () => {
  const old = allWeights().find((x) => x.id === wtEdit);
  if (!old) return;
  const at = rec.weights.findIndex((x) => x.id === old.id);
  const raw = rec.weights[at];
  if (old.sample) rec.weightHidden.push(old.id); else rec.weights = rec.weights.filter((x) => x.id !== old.id);
  weightChanged(`Xóa lần cân ${vnDate(old.date)} (${kgText(old.kg)})`);
  undoToast(`Đã xóa lần cân ${vnDate(old.date)}.`, () => {
    if (old.sample) rec.weightHidden = rec.weightHidden.filter((x) => x !== old.id);
    else if (raw) putBack(rec.weights, raw, at);
    weightChanged(`Khôi phục lần cân ${vnDate(old.date)} (${kgText(old.kg)})`);
  });
});
