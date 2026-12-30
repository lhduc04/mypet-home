/* Health book tab: status board, history by month and the "Thêm vào sổ sức khỏe" dialog. Weight is in weight.js. */
import { html, byIso } from '../../core/util.js';
import { $, icon, $$, showToast } from '../../core/layout.js';
import { careSample, HEALTH_TYPES, monthKey, monthLabel, careId } from '../../data/pet-care-data.js';
import { shotLines, ddmm, shotType, shotCovers } from '../../data/pet-tasks-data.js';
import { VAC_STATUS, KIND } from '../pet-common.js';
import {
  today, vacList, sample, vnDate, care, pet, todoList, rec, saveCare, addLog, saveRec, undoToast, putBack
} from './current-pet.js';
import { definePanel, refreshPanels, selectTab } from './tabs.js';
import { dialogForm } from './dialogs.js';
import { paintHead } from './header.js';
import { paintWeightBox } from './weight.js';

// Status board (one line per kind of shot) · history by month, filterable. Every
// history record has one shape: { type, title, date (display), iso (sort), sample, lines[], status?, verified?, del? }
const medOn = (h) => !h.end || h.end >= today();
function healthItems() {
  const vac = vacList().map((v) => ({
    type: v.type, title: v.name, date: v.date, iso: v.iso, sample: !v.own, verified: v.verified,
    lines: [v.place, v.next !== '—' ? `Nhắc lại: ${v.next}` : ''],
    del: v.own ? html`data-del-vac="${v.id}"` : ''
  }));
  const visits = sample().visits.map((v) => ({ type: 'visit', title: v.title, date: vnDate(v.date), iso: v.date, sample: true, lines: [v.place, v.note], file: v.file }));
  const others = care.health.concat(careSample(pet.id).health).map((h) => ({
    type: h.type, title: h.title, iso: h.date, sample: h.id.startsWith('s-'),
    date: h.type === 'medicine' ? `${vnDate(h.date)} → ${h.end ? vnDate(h.end) : 'chưa đặt ngày kết thúc'}` : vnDate(h.date),
    lines: h.type === 'medicine' ? [h.dose, h.note] : [h.place, h.type === 'lab-test' && h.note ? `Kết quả: ${h.note}` : h.note],
    status: h.type === 'medicine' && medOn(h) ? ['Đang dùng', 'tag--mint'] : null,
    del: h.id.startsWith('s-') ? '' : html`data-del-hb="${h.id}"`
  }));
  // Newest first (own and sample entries sorted together by date; own first on the same day)
  return vac.concat(visits, others).sort((a, b) => byIso(b.iso, a.iso) || (a.sample - b.sample));
}
let hbFilter = 'all';
const BOARD_STATUS = { ...VAC_STATUS, done: ['Chưa đặt hạn', 'tag--grey'], none: ['Chưa ghi', 'tag--grey'] };
function paintBoard() {
  const lines = shotLines(pet.species, vacList());
  $('#hb-board-empty').hidden = lines.length > 0;
  $('#hb-board').hidden = !lines.length;
  $('#hb-board').innerHTML = html`${lines.map(({ label, type, last, status }) => {
    const [text, cls] = BOARD_STATUS[status];
    const due = status === 'late' || status === 'soon';
    return html`
    <li class="hb-line">
      <div class="hb-line__top"><strong>${label}</strong><span class="tag ${cls}">${text}</span></div>
      <p>${!last ? 'Chưa có trong sổ' : last.nextIso ? `Hạn ${last.next}` : `Gần nhất ${last.date}`}</p>
      ${due && type === 'vaccination' ? html`<a class="link-strong" href="vet-booking.html?pet=${pet.id}" aria-label="Đặt lịch: ${label}">Đặt lịch →</a>`
        : due || !last ? html`<button type="button" class="btn-link" data-log-shot="${type}" data-shot-name="${type === 'vaccination' ? label : ''}" aria-label="${last ? 'Ghi lại' : 'Ghi'}: ${label}">${last ? 'Ghi lại' : '+ Ghi'}</button>` : ''}
    </li>`;
  })}`;
}
function paintHealthBook() {
  paintBoard();
  const all = healthItems();
  const count = (t) => all.filter((x) => t === 'all' || x.type === t).length;
  if (!count(hbFilter)) hbFilter = 'all';   // the pet has none of this type (switched pet, deleted the last one)
  const types = Object.keys(HEALTH_TYPES).filter(count);   // no chip for a type without records
  $('#hb-filter').innerHTML = !types.length ? '' : html`${[['all', 'Tất cả']].concat(types.map((t) => [t, HEALTH_TYPES[t].label]))
    .map(([t, label]) => html`<button type="button" class="chip" data-hb="${t}" aria-pressed="${String(hbFilter === t)}">${label} <span class="hb-filter__n">${count(t)}</span></button>`)}`;
  const list = all.filter((x) => hbFilter === 'all' || x.type === hbFilter);
  const months = [...new Set(list.map((x) => monthKey(x.iso)))];
  $('#hb-list').innerHTML = list.length ? html`${months.map((m) => html`
    <section class="hb-month"><h3>${monthLabel(m, true)}</h3>
      <ul>${list.filter((x) => monthKey(x.iso) === m).map(recordRow)}</ul></section>`)}`
    : html`<p class="pp-empty">Sổ sức khỏe còn trống. <button type="button" class="btn-link" data-proxy="#hb-add">+ Thêm bản ghi</button></p>`;
}
// One record: a line with kind, title and day; the rest opens under it
function recordRow(x) {
  const type = HEALTH_TYPES[x.type];
  const k = KIND[type.kind];
  return html`
    <li><details class="hb-row">
      <summary>
        <span class="todo-item__kind" style="background:${k.bg};color:${k.fg}" aria-hidden="true">${k.label}</span>
        <strong>${x.title}${x.verified ? html` <span class="ok-mark" title="Cơ sở thú y xác nhận" aria-hidden="true">✓</span><span class="visually-hidden">(cơ sở thú y xác nhận)</span>` : ''}</strong>
        ${x.status ? html`<span class="tag ${x.status[1]}">${x.status[0]}</span>` : ''}
        <time datetime="${x.iso}">${ddmm(x.iso)}</time>
        ${icon('i-chev', 'icon icon--sm hb-row__chev')}
      </summary>
      <div class="hb-row__body">
        <span class="hb-row__type">${type.label} · ${x.date}</span>
        ${x.lines.filter(Boolean).map((l) => html`<span>${l}</span>`)}
        ${x.file ? html`<a class="link-strong" href="#" data-demo="Chưa mở được tệp đính kèm trên web.">${x.file}</a>` : ''}
        ${x.del ? html`<button type="button" class="btn-link pp-del" ${x.del} aria-label="Xóa ${x.title} ngày ${x.date}">Xóa</button>` : ''}
      </div>
    </details></li>`;
}
$('#hb-filter').addEventListener('click', (e) => {
  const b = e.target.closest('[data-hb]');
  if (!b) return;
  hbFilter = b.dataset.hb;
  paintHealthBook();
  $(`#hb-filter [data-hb="${hbFilter}"]`).focus();
});
function paintHealth() { paintHealthBook(); paintWeightBox(); }
definePanel('p-health', paintHealth);

// "Thêm vào sổ sức khỏe" dialog: 6 types share one form.
// Vaccination / deworming / flea and tick → rec.vaccines · visit / medicine / test → care.health
const REC_FORM = {
  vaccination: { title: 'Thêm mũi tiêm', name: 'Loại mũi', ph: 'VD: Vắc xin dại', date: 'Ngày thực hiện', next: 'Hạn nhắc lại' },
  deworming: { title: 'Thêm lần tẩy giun', name: 'Tên thuốc hoặc cách làm', ph: 'VD: Tẩy giun', date: 'Ngày thực hiện', next: 'Hạn nhắc lại' },
  'flea-tick': { title: 'Thêm lần phòng ve, rận', name: 'Tên thuốc hoặc cách làm', ph: 'VD: Phòng ve, rận', date: 'Ngày thực hiện', next: 'Hạn nhắc lại' },
  visit: { title: 'Thêm lần khám', name: 'Lý do khám', ph: 'VD: Khám tổng quát, khám da', date: 'Ngày khám', note: 'Kết luận, chỉ định' },
  medicine: { title: 'Thêm thuốc đang / đã dùng', name: 'Tên thuốc', ph: 'VD: Thuốc nhỏ tai', date: 'Ngày bắt đầu', next: 'Ngày kết thúc', note: 'Ghi chú' },
  'lab-test': { title: 'Thêm kết quả xét nghiệm', name: 'Tên xét nghiệm', ph: 'VD: Xét nghiệm máu tổng quát', date: 'Ngày xét nghiệm', note: 'Kết quả' }
};
const isShot = (t) => !!HEALTH_TYPES[t].shot;
const SHOT_NAME = { deworming: 'Tẩy giun', 'flea-tick': 'Phòng ve, rận' };   // filled in for the owner, can be replaced by a drug name
const recDlg = $('#pp-rec');
const RF = $('#pp-rec-form').elements;
let recTodo = null;   // opened from a task's "Ghi lại": saving ticks that task
const recType = () => RF.type.value;
const REC = dialogForm($('#pp-rec-form'), 'pr', {
  name: () => (RF.name.value.trim() ? '' : `Nhập ${REC_FORM[recType()].name.toLowerCase()}.`),
  date: () => {
    const v = RF.date.value;
    if (!v) return `Chọn ${REC_FORM[recType()].date.toLowerCase()}.`;
    if (v > today()) return isShot(recType()) ? 'Ngày thực hiện không được sau hôm nay. Lịch sắp tới ghi ở ô Hạn nhắc lại.' : 'Ngày không được sau hôm nay. Việc sắp tới hãy tạo nhắc nhở.';
    return '';
  },
  next: () => {
    const t = recType();
    if (!RF.next.value || !RF.date.value || (!isShot(t) && t !== 'medicine')) return '';
    if (isShot(t) && RF.next.value <= RF.date.value) return 'Hạn nhắc lại phải sau ngày thực hiện.';
    if (t === 'medicine' && RF.next.value < RF.date.value) return 'Ngày kết thúc không được trước ngày bắt đầu.';
    return '';
  }
});
function setRecType(t) {
  const f = REC_FORM[t];
  $('#pp-rec-title').textContent = `${f.title} · ${pet.name}`;
  $$('[data-rec-for]', recDlg).forEach((el) => { el.hidden = !el.dataset.recFor.split(' ').includes(t); });
  ['name', 'date', 'next', 'note'].forEach((k) => { const el = $(`[data-rec-label="${k}"]`, recDlg); if (el && f[k]) el.textContent = f[k]; });
  RF.name.placeholder = f.ph;
  if (!RF.name.value.trim() || Object.values(SHOT_NAME).includes(RF.name.value)) RF.name.value = SHOT_NAME[t] || '';
  if (t === 'vaccination') RF.name.setAttribute('list', 'vac-kinds'); else RF.name.removeAttribute('list');
  REC.clear();
}
$('#pp-rec-form').addEventListener('change', (e) => { if (e.target.name === 'type') setRecType(e.target.value); });
export function openRec(type = hbFilter === 'all' ? 'vaccination' : hbFilter, name = '', todoId = null) {
  if (!recDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp thêm bản ghi.'); return; }
  recTodo = todoId;
  $('#pp-rec-form').reset();
  RF.type.value = type;
  RF.name.value = name;
  setRecType(type);
  RF.date.value = today();
  RF.date.max = today();
  recDlg.showModal();
  (name ? RF.date : RF.name).focus();
}
$('#hb-add').addEventListener('click', () => openRec());
$('#pp-rec-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!REC.ok()) return;
  const name = RF.name.value.trim();
  // "Tẩy giun" typed under Tiêm chủng is still deworming
  const t = recType() === 'vaccination' ? shotType({ name }) : recType();
  if (isShot(t)) {
    // Newest of its line: it also answers the open task for that shot, whichever button opened the form
    const shot = { type: t, name };
    if (!vacList().some((v) => v.iso > RF.date.value && shotCovers(v, shot))) {
      todoList().filter((x) => !x.done && x.kind === HEALTH_TYPES[t].kind && shotCovers(shot, { type: t, name: x.title }))
        .forEach((x) => { rec.done[x.id] = true; });
    }
    rec.vaccines.unshift({ id: 'v' + Date.now().toString(36), type: t, name, date: RF.date.value, next: RF.next.value, place: RF.place.value.trim() });
    if (recTodo) rec.done[recTodo] = true;
  } else {
    const h = { id: careId('h'), type: t, title: name, date: RF.date.value, note: RF.note.value.trim() };
    if (t === 'medicine') Object.assign(h, { end: RF.next.value, dose: RF.dose.value.trim() });
    else h.place = RF.place.value.trim();
    care.health.unshift(h);
    if (!saveCare()) { care.health.shift(); showToast('Trình duyệt không cho lưu thêm. Bạn thử xóa bớt dữ liệu cũ.'); return; }
  }
  addLog(`Thêm vào sổ sức khỏe (${HEALTH_TYPES[t].label.toLowerCase()}): ${name} (${vnDate(RF.date.value)})`);
  saveRec();
  recDlg.close();
  if (hbFilter !== 'all' && hbFilter !== t) hbFilter = t;   // filtered to another type: switch to the new one so it shows
  paintHead(); refreshPanels('p-health', 'p-ov', 'p-docs');
  $('#hb-add').focus();
  showToast(`Đã ghi "${name}" vào sổ sức khỏe của ${pet.name}.`);
});
$('#hb-list').addEventListener('click', (e) => {
  const bv = e.target.closest('[data-del-vac]');
  const bh = e.target.closest('[data-del-hb]');
  const repaint = () => { saveRec(); paintHead(); refreshPanels('p-health', 'p-ov', 'p-docs'); $('#hb-add').focus(); };
  if (bv) {
    const v = rec.vaccines.find((x) => x.id === bv.dataset.delVac);
    if (!v) return;
    const at = rec.vaccines.indexOf(v);
    rec.vaccines = rec.vaccines.filter((x) => x !== v);
    addLog(`Xóa mũi: ${v.name} (${vnDate(v.date)})`);
    repaint();
    undoToast(`Đã xóa "${v.name}".`, () => {
      putBack(rec.vaccines, v, at);
      addLog(`Khôi phục mũi: ${v.name} (${vnDate(v.date)})`);
      repaint();
      showToast(`Đã khôi phục "${v.name}".`);
    });
  } else if (bh) {
    const h = care.health.find((x) => x.id === bh.dataset.delHb);
    if (!h) return;
    const at = care.health.indexOf(h);
    care.health = care.health.filter((x) => x !== h);
    saveCare();
    addLog(`Xóa khỏi sổ sức khỏe: ${h.title} (${vnDate(h.date)})`);
    repaint();
    undoToast(`Đã xóa "${h.title}".`, () => {
      putBack(care.health, h, at);
      saveCare();
      addLog(`Khôi phục vào sổ sức khỏe: ${h.title} (${vnDate(h.date)})`);
      repaint();
      showToast(`Đã khôi phục "${h.title}".`);
    });
  }
});

// "Ghi lại" / "+ Ghi" on the board and on the strip under the name
$('.pp-main').addEventListener('click', (e) => {
  const b = e.target.closest('[data-log-shot]');
  if (b) { selectTab($('#t-health'), false); openRec(b.dataset.logShot, b.dataset.shotName || ''); }
});
