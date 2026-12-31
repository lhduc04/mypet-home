/* Overview tab: pet facts, weight card, upcoming tasks. */
import { isoDay, html, byIso } from '../../core/util.js';
import { PetRules } from '../../data/pet-rules.js';
import { $ } from '../../core/layout.js';
import { careStamp } from '../../data/pet-care-data.js';
import { TODOS, shotType } from '../../data/pet-tasks-data.js';
import { todoRow, todoHTML, DUE } from '../pet-common.js';
import { today, care, todoList, pet, vnDate, saveCare, rec, saveRec } from './current-pet.js';
import { selectTab, definePanel } from './tabs.js';
import { allWeights, kgText, weightDiff, openWeightForm } from './weight.js';
import { openRec } from './health.js';
import { openRemind } from './reminders.js';
import { addFact } from './edit.js';

// Own reminders: due by device time → due label and urgency (same colours as upcoming tasks)
function remindDue(at) {
  const ms = new Date(at) - new Date();
  const day = at.slice(0, 10);
  const tmr = new Date(); tmr.setDate(tmr.getDate() + 1);
  if (ms < 0) return ['Quá hạn', 'urgent'];
  if (day === today()) return [`Hôm nay ${at.slice(11, 16)}`, 'urgent'];
  if (day === isoDay(tmr)) return [`Ngày mai ${at.slice(11, 16)}`, 'soon'];
  const days = Math.round((new Date(day) - new Date(today())) / 864e5);
  return [`Còn ${days} ngày`, days <= 7 ? 'soon' : 'ok'];
}
const remindersSorted = () => care.reminders.slice().sort((a, b) => (a.done - b.done) || byIso(a.at, b.at));
function remindHTML(r) {
  const [due, level] = r.done ? ['Đã xong', 'later'] : remindDue(r.at);
  return todoRow({
    kind: 'remind', title: r.title, done: r.done, due, level,
    meta: careStamp(r.at) + (r.note ? ` · ${r.note}` : ''),
    check: html`<input type="checkbox" data-rid="${r.id}" ${r.done ? html`checked` : ''} aria-label="Đánh dấu xong: ${r.title}">`,
    act: html`<button type="button" class="todo-item__act" data-remind-edit="${r.id}">Sửa</button>`
  });
}
const leftCount = () => todoList().filter((t) => !t.done).length + care.reminders.filter((r) => !r.done).length;

// Open tasks: own reminders (by time), then suggested tasks
// (nearest due first). Done tasks collapse into "Đã xong (N)".
let showDone = false;
function paintTodos() {
  const todos = todoList().sort((a, b) => (a.dueIn ?? 1e9) - (b.dueIn ?? 1e9));
  const reminders = remindersSorted();
  const open = reminders.filter((r) => !r.done).map(remindHTML).concat(todos.filter((t) => !t.done).map(todoHTML));
  const done = reminders.filter((r) => r.done).map(remindHTML).concat(todos.filter((t) => t.done).map(todoHTML));
  $('#todo-list').innerHTML = html`${open.length ? open : done.length ? html`<li class="pp-empty">Đã xong hết việc sắp tới.</li>`
    : html`<li class="pp-empty">Chưa có việc nào sắp tới. <button type="button" class="btn-link" data-proxy="[data-remind-new]">+ Tạo nhắc nhở</button></li>`}${
    done.length ? html`<li class="todo-more"><button type="button" class="btn-link" data-todo-more aria-expanded="${String(showDone)}">${showDone ? 'Ẩn' : 'Xem'} việc đã xong (${done.length})</button></li>${
      showDone ? done : ''}` : ''}`;
}
$('#todo-list').addEventListener('click', (e) => {
  if (!e.target.closest('[data-todo-more]')) return;
  showDone = !showDone;
  paintTodos();
  $('#todo-list [data-todo-more]').focus();
});

// Facts grid: species, breed and age are already in the header. wide = full row (long text). Empty → addFact.
const fact = (k, v, wide = false) => html`<div class="pp-fact${wide ? ' pp-fact--wide' : ''}"><dt>${k}</dt><dd>${v}</dd></div>`;
function paintOverview() {
  $('#pp-info').innerHTML = html`${[
    fact('Giới tính', pet.sex),
    fact('Ngày sinh', pet.birth ? vnDate(pet.birth) : pet.ageMonths == null ? addFact('birth', 'ngày sinh') : `Chưa ghi · khoảng ${pet.age}`),   // ageMonths null: created pet without a birth date
    fact('Triệt sản', PetRules.NEUTERED[pet.neutered] || addFact('neutered', 'tình trạng triệt sản')),
    fact('Màu lông', pet.color || addFact('color', 'màu lông')),
    fact('Đặc điểm nhận dạng', pet.marks || addFact('marks', 'đặc điểm nhận dạng')),
    fact('Dị ứng, bệnh nền, thuốc', pet.health ? html.join(pet.health.split('\n'), html`<br>`) : addFact('health', 'dị ứng, bệnh nền, thuốc'), true)
  ]}`;
  paintWeightCard();
  paintTodos();
  $('#todo-left').textContent = leftCount();
}
// Weight card: latest value, change since the time before, line of the last 6 weighings. The log is in the health book.
function paintWeightCard() {
  const ws = allWeights();
  const last = ws.at(-1);
  const recent = ws.slice(-6);
  if (!last) {   // created pets may have no weight
    $('#ov-weight').innerHTML = html`<p class="pp-empty">${pet.weightKg ? html`<strong>${pet.weight}</strong> · chưa có lần cân nào trong sổ.` : 'Chưa có lần cân nào.'}</p>`;
    return;
  }
  const kgs = recent.map((w) => w.kg);
  const min = Math.min(...kgs);
  const span = Math.max(...kgs) - min || 1;
  const pts = recent.map((w, i) => `${4 + (i * 132) / Math.max(recent.length - 1, 1)},${38 - ((w.kg - min) / span) * 30}`).join(' ');
  $('#ov-weight').innerHTML = html`
    <div class="wt-now"><strong>${kgText(last.kg)}</strong> <span>cân ngày ${vnDate(last.date)}</span>${weightDiff(ws)}</div>
    ${recent.length > 1 ? html`<svg class="ov-weight__line" viewBox="0 0 140 44" role="img" aria-label="${recent.length} lần cân gần nhất: từ ${kgText(kgs[0])} đến ${kgText(last.kg)}"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''}`;
}
$('[data-wt-new]').addEventListener('click', () => { selectTab($('#t-health'), false); openWeightForm(null); });
$('[data-wt-log]').addEventListener('click', () => { selectTab($('#t-health'), false); $('#h-pp-weight').focus(); });
// Tick / untick in place (no list redraw, focus stays on the box)
$('#todo-list').addEventListener('change', (e) => {
  const rid = e.target.dataset.rid;
  if (rid) {   // own reminder. BACKEND: docs/api.md#pet-care
    const r = care.reminders.find((x) => x.id === rid);
    if (!r) return;
    r.done = e.target.checked;
    saveCare();
    const due = e.target.closest('.todo-item').querySelector('.todo-item__due');
    const [text, level] = r.done ? ['Đã xong', 'later'] : remindDue(r.at);
    due.textContent = text;
    due.style.color = DUE[level][1];
  } else {
    const id = Number(e.target.dataset.id);
    if (!id) return;
    rec.done[id] = e.target.checked;   // BACKEND: docs/api.md#pet-care
    saveRec();
  }
  e.target.closest('.todo-item').classList.toggle('is-done', e.target.checked);
  $('#todo-left').textContent = leftCount();
});
// "Ghi lại" (deworming…) opens the health book tab and "Thêm
// vào sổ" (vaccination) prefilled · "Sửa" on a reminder
$('#todo-list').addEventListener('click', (e) => {
  const r = e.target.closest('[data-remind-edit]');
  if (r) { openRemind(r.dataset.remindEdit); return; }
  const b = e.target.closest('[data-todo-vac]');
  if (!b) return;
  const t = TODOS.find((x) => x.id === Number(b.dataset.todoVac));
  selectTab($('#t-health'));   // focus on the tab: closing the dialog returns there, this button is hidden by then
  openRec(shotType({ name: t.vac }), t.vac, t.id);
});
// "Xem việc" on the strip under the name
$('.pp-main').addEventListener('click', (e) => {
  if (e.target.closest('[data-show-todo]')) { selectTab($('#t-ov'), false); $('#h-todo').focus(); }
});
definePanel('p-ov', paintOverview);
