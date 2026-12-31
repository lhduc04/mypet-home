/* Pet care tasks: sample tasks, shots and visits per pet, the mypet_pet_records reader and the
   calendar events built from them. Read by pages/pet-profile.js, pages/pet-calendar.js and pages/home.js
   (next task on each pet card).
   Display parts (task labels, rows) stay in pages/pet-common.js.
   mypet_pet_records = { milo: { vaccines: [own shots], weights: [{ id, date: 'yyyy-mm-dd', kg }], weightHidden: [ids of edited / deleted sample weights], log: [{ at, text }], done: { taskId: true|false } } } (old weights ['21/12', 28.2] are converted on read)
   BACKEND: docs/api.md#pet-care */
import { isoDayIn, isoDay, byIso, readObj, writeJSON } from '../core/util.js';
import { PetRules } from './pet-rules.js';
import { petCare, careNow, HEALTH_TYPES, careSample } from './pet-care-data.js';

// Sample dates count from today (device time) so "còn N ngày" and "quá hạn" always
// agree. Clinic and vet names below are MADE UP for the demo and are not real clinics.
const SAMPLE_CLINIC = 'Phòng khám Thú y An Bình (mẫu)';
const SAMPLE_VET = 'BS. Trần Minh Khoa';
// dueIn = days until due (gives "Hạn dd/mm", "Còn N ngày" and urgency) · lastBuy
// = days since the last purchase. href = button link · vac = "Ghi lại" opens
// "Thêm vào sổ sức khỏe" (vaccination) prefilled, and saving ticks this task.
export const TODOS = [
  { id: 1, pet: 'milo', kind: 'vaccine', title: 'Tiêm nhắc lại vắc xin dại', dueIn: 6, action: 'Đặt lịch', href: 'vet-booking.html?pet=milo' },
  { id: 2, pet: 'mochi', kind: 'deworm', title: 'Tẩy giun định kỳ', dueIn: 12, action: 'Ghi lại', vac: 'Tẩy giun' },
  { id: 3, pet: 'milo', kind: 'buy', title: 'Hạt khô sắp hết (túi 8 kg)', lastBuy: 23, due: 'Còn khoảng 1 tuần', level: 'ok', action: 'Mua lại', href: 'product.html?id=22', done: true },
  { id: 4, pet: 'mochi', kind: 'visit', title: 'Khám sức khỏe định kỳ', dueIn: 165, action: 'Đặt lịch', href: 'vet-booking.html?pet=mochi' },
  { id: 5, pet: 'milo', kind: 'deworm', title: 'Tẩy giun định kỳ', dueIn: 20, action: 'Ghi lại', vac: 'Tẩy giun' },
  { id: 6, pet: 'milo', kind: 'visit', title: 'Khám sức khỏe định kỳ', dueIn: 245, action: 'Đặt lịch', href: 'vet-booking.html?pet=milo' },
  { id: 7, pet: 'bong', kind: 'visit', title: 'Khám sức khỏe lần đầu', dueIn: 14, action: 'Đặt lịch', href: 'vet-booking.html?pet=bong' }
];

// Per pet: sample shots (date / next as 'yyyy-mm-dd', empty next = no repeat), visits, weights
// for the last 6 months, documents, sample history ([date, text])
export const PET_SAMPLE = {
  milo: {
    vaccines: [
      { name: 'Vắc xin dại', date: isoDayIn(-359), next: isoDayIn(6), place: SAMPLE_CLINIC, verified: true },
      { name: 'Vắc xin phòng nhiều bệnh (mũi nhắc lại)', date: isoDayIn(-120), next: isoDayIn(245), place: SAMPLE_CLINIC, verified: true },
      { name: 'Tẩy giun', date: isoDayIn(-70), next: isoDayIn(20), place: 'Tự làm tại nhà' },
      { name: 'Phòng ve, rận', date: isoDayIn(-25), next: '', place: 'Tự làm tại nhà' }
    ],
    visits: [
      { date: isoDayIn(-20), title: 'Khám da', place: `${SAMPLE_CLINIC} · ${SAMPLE_VET}`, note: 'Viêm da do dị ứng, ngứa vùng bụng. Kê thuốc 14 ngày, tái khám nếu còn ngứa.', file: 'Xem đơn thuốc' },
      { date: isoDayIn(-120), title: 'Khám tổng quát', place: `${SAMPLE_CLINIC} · ${SAMPLE_VET}`, note: 'Sức khỏe tốt, cân nặng phù hợp. Tiêm nhắc vắc xin phòng nhiều bệnh.', file: 'Xem phiếu khám' },
      { date: isoDayIn(-359), title: 'Tiêm vắc xin dại', place: SAMPLE_CLINIC, note: 'Hẹn tiêm nhắc lại sau 12 tháng', file: 'Xem sổ tiêm' }
    ],
    weights: [24.5, 25.6, 26.4, 27.1, 27.6, 28],
    docs: [
      { name: 'Sổ tiêm phòng', meta: 'Ảnh · cập nhật', at: isoDayIn(-120), type: 'ẢNH', bg: '#F6EFD9' },
      { name: 'Giấy chứng nhận PetID', meta: 'PDF · cấp', at: isoDayIn(-400), type: 'PDF', bg: '#ECFAF4' },
      { name: 'Giấy tờ nguồn gốc', meta: 'Ảnh · giấy nhận nuôi', type: 'ẢNH', bg: '#E6EEF8' }
    ],
    log: [[isoDayIn(-20), 'Thêm lần khám da và đơn thuốc'], [isoDayIn(-359), 'Cơ sở thú y xác nhận mũi vắc xin dại'], [isoDayIn(-400), 'Kích hoạt PetID, đặt thẻ QR'], [isoDayIn(-420), 'Tạo hồ sơ']]
  },
  mochi: {
    vaccines: [
      { name: 'Vắc xin phòng nhiều bệnh', date: isoDayIn(-200), next: isoDayIn(165), place: SAMPLE_CLINIC, verified: true },
      { name: 'Tẩy giun', date: isoDayIn(-78), next: isoDayIn(12), place: 'Tự làm tại nhà' }
    ],
    visits: [
      { date: isoDayIn(-200), title: 'Khám tổng quát', place: `${SAMPLE_CLINIC} · ${SAMPLE_VET}`, note: 'Khỏe mạnh, răng miệng tốt. Tư vấn chế độ ăn hạt + pate.', file: 'Xem phiếu khám' }
    ],
    weights: [3.4, 3.6, 3.8, 3.9, 4.1, 4.2],
    docs: [{ name: 'Sổ tiêm phòng', meta: 'Ảnh · cập nhật', at: isoDayIn(-200), type: 'ẢNH', bg: '#F6EFD9' }],
    log: [[isoDayIn(-200), 'Ghi mũi vắc xin phòng nhiều bệnh'], [isoDayIn(-330), 'Tạo hồ sơ']]
  },
  bong: {
    vaccines: [],
    visits: [],
    weights: [0.9, 1.1, 1.2, 1.4, 1.5, 1.6],
    docs: [],
    log: [[isoDayIn(-230), 'Tạo hồ sơ']]
  }
};

export const PET_REC_KEY = 'mypet_pet_records';
// One weighing → { id, date, kg }. The old ['dd/mm', kg] form has
// no year: use this year, or last year if that lands in the future.
function normWeight(w, i) {
  const okKg = PetRules.kgOk;
  if (w && !Array.isArray(w) && typeof w.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(w.date) && okKg(w.kg)) return w;
  if (Array.isArray(w) && /^\d{2}\/\d{2}$/.test(w[0]) && okKg(w[1])) {
    const t = new Date();
    const now = isoDay(t);
    let date = `${t.getFullYear()}-${w[0].slice(3)}-${w[0].slice(0, 2)}`;
    if (date > now) date = `${t.getFullYear() - 1}${date.slice(4)}`;
    return { id: `w-old-${i}`, date, kg: w[1] };
  }
  return null;
}
export function petRecord(id) {
  const r = readObj(PET_REC_KEY)[id];
  const ok = r && typeof r === 'object';
  const isoDay = /^\d{4}-\d{2}-\d{2}$/;
  return {   // drop broken parts instead of breaking the page
    vaccines: ok && Array.isArray(r.vaccines) ? r.vaccines.filter((v) => v && typeof v.id === 'string' && typeof v.name === 'string' && isoDay.test(v.date)) : [],
    weights: ok && Array.isArray(r.weights) ? r.weights.map(normWeight).filter(Boolean) : [],
    weightHidden: ok && Array.isArray(r.weightHidden) ? r.weightHidden.filter((x) => typeof x === 'string') : [],
    log: ok && Array.isArray(r.log) ? r.log.filter((l) => l && typeof l.at === 'string' && typeof l.text === 'string') : [],
    done: ok && r.done && typeof r.done === 'object' ? r.done : {}
  };
}
// false = the browser refused to store. Pages save through PetData.save (pet-data.js); add-pet writes the first record here.
export function savePetRecord(id, rec) { const all = readObj(PET_REC_KEY); all[id] = rec; return writeJSON(PET_REC_KEY, all); }

export const ddmm = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
export function dueText(days) {   // days until due → [text, urgency]
  if (days < 0) return [`Quá hạn ${-days} ngày`, 'urgent'];
  if (days === 0) return ['Hôm nay', 'urgent'];
  const text = days > 60 ? `Còn ${Math.round(days / 30)} tháng` : `Còn ${days} ngày`;
  return [text, days <= 7 ? 'urgent' : days <= 30 ? 'soon' : days <= 90 ? 'ok' : 'later'];
}

// What a shot is: 'vaccination' | 'deworming' | 'flea-tick' (HEALTH_TYPES keys). Records saved before the type
// existed, and the sample ones, are typed by their name.
export const SHOT_TYPES = ['vaccination', 'deworming', 'flea-tick'];
export function shotType(v) {
  if (SHOT_TYPES.includes(v.type)) return v.type;
  return /giun/i.test(v.name) ? 'deworming' : /ve[\s,]+(rận|chó|bọ)|bọ chét/i.test(v.name) ? 'flea-tick' : 'vaccination';
}
// State from the next due date alone: 'late' | 'soon' (30 days) | 'ok' | 'done' (no next date)
function shotStatus(next) {
  if (!next) return 'done';
  const days = daysFromToday(next);
  return days < 0 ? 'late' : days <= 30 ? 'soon' : 'ok';
}
// Shot (sample or own, both ISO) → display form: date, next due, urgency
export const dmy = (iso) => iso.split('-').reverse().join('/');
export const daysFromToday = (iso) => Math.round((new Date(iso) - new Date(isoDayIn(0))) / 864e5);
function vacView(v, own) {
  let next = '—';
  if (v.next) {
    const days = daysFromToday(v.next);
    next = `${dmy(v.next)} · ${days >= 0 ? `còn ${days} ngày` : 'đã quá hạn'}`;
  }
  return { id: v.id, name: v.name, type: shotType(v), date: dmy(v.date), iso: v.date, nextIso: v.next || '', next, place: v.place || 'Chủ nuôi tự ghi', status: shotStatus(v.next), own, verified: !!v.verified };
}
// Fixed lines of the status board. A shot outside them has a line under its own name.
const CARE_LINES = [
  { label: 'Vắc xin dại', type: 'vaccination', test: (n) => /dại/i.test(n) },
  { label: 'Vắc xin phòng nhiều bệnh', type: 'vaccination', test: (n) => /nhiều bệnh|\d\s*bệnh/i.test(n) },
  { label: 'Tẩy giun', type: 'deworming', test: () => true },
  { label: 'Phòng ve, rận', type: 'flea-tick', test: () => true }
];
// Lines a shot counts for, by label (or by its own name). A combined shot ("7 bệnh + dại") counts for several.
function shotKeys(v) {
  const hit = CARE_LINES.filter((l) => l.type === shotType(v) && l.test(v.name)).map((l) => l.label);
  return hit.length ? hit : [v.name.trim().toLowerCase()];
}
// Every line of `old` is covered by `by`
export const shotCovers = (by, old) => { const k = shotKeys(by); return shotKeys(old).every((x) => k.includes(x)); };
// Own shots (last added first), then the sample ones. A later shot that covers an earlier one closes its due date
// (status 'done'); on the same day the one first in the list counts as later.
export function petVaccines(petId, rec) {
  const all = rec.vaccines.map((v) => vacView(v, true))
    .concat(((PET_SAMPLE[petId] || {}).vaccines || []).map((v) => vacView(v, false)));
  return all.map((v, i) => (all.some((o, j) => (o.iso > v.iso || (o.iso === v.iso && j < i)) && shotCovers(o, v)) ? { ...v, status: 'done' } : v));
}
/* Status board of the health book: one line per kind of shot, with its newest record by date.
   shotLines(species group, petVaccines()) → [{ label, type, last: shot | null, status: shotStatus() | 'none' }]
   Dogs and cats always get the CARE_LINES; other species only lines they have a record for. */
export function shotLines(species, shots) {
  const lines = CARE_LINES.map(({ label, type }) => ({ key: label, label, type, last: null }));
  shots.forEach((v) => shotKeys(v).forEach((key) => {
    let l = lines.find((x) => x.key === key);
    if (!l) { l = { key, label: v.name, type: v.type, last: null }; lines.push(l); }
    if (!l.last || v.iso > l.last.iso) l.last = v;
  }));
  return lines.filter((l) => l.last || species === 'dog' || species === 'cat')
    .map(({ label, type, last }) => ({ label, type, last, status: last ? shotStatus(last.nextIso) : 'none' }));
}
export const petTodos = (petId, rec) => TODOS.filter((t) => t.pet === petId)
  .map((t) => Object.assign({}, t, { done: typeof rec.done[t.id] === 'boolean' ? rec.done[t.id] : !!t.done }));

/* 3b. Care calendar: every dated task / record of one pet as an event.
   { date: 'yyyy-mm-dd', time: 'hh:mm' | '', pet, kind (KIND key), title, sub, state, sample, href, act }
   state: 'todo' · 'late' (overdue, not done) · 'done' · 'info' (a point inside a course, for example the last pill)
   Sources: TODOS + mypet_pet_records (shots, ticked tasks) · PET_SAMPLE (sample shots, visits) · pet-care-data.js (reminders, visits / medicine / tests). Shopping tasks (MUA) have no date, so they stay off the calendar. */
// rec, care: pass them when the page already holds them (pet-profile.js), else they are read here
export function careEvents(petId, rec = petRecord(petId), care = petCare(petId)) {
  const today = isoDayIn(0);
  const prof = `pet-profile.html?pet=${petId}`;
  const state = (date, done) => (done ? 'done' : date < today ? 'late' : 'todo');
  const ev = [];
  const todos = petTodos(petId, rec).filter((t) => typeof t.dueIn === 'number');
  todos.forEach((t) => {
    const date = isoDayIn(t.dueIn);
    ev.push({ date, time: '', pet: petId, kind: t.kind, title: t.title, sub: '', state: state(date, t.done), sample: true,
      href: t.vac ? prof : t.href, act: t.vac ? 'Ghi lại' : t.action });
  });
  care.reminders.forEach((r) => {
    ev.push({ date: r.at.slice(0, 10), time: r.at.slice(11, 16), pet: petId, kind: 'remind', title: r.title, sub: r.note || 'Nhắc nhở bạn tạo',
      state: r.done ? 'done' : r.at < careNow() ? 'late' : 'todo', sample: false, href: prof, act: 'Mở hồ sơ' });
  });
  const todoKeys = new Set(todos.map((t) => `${isoDayIn(t.dueIn)}|${t.kind}`));
  petVaccines(petId, rec).forEach((v) => {
    const tag = HEALTH_TYPES[v.type].kind;
    ev.push({ date: v.iso, time: '', pet: petId, kind: tag, title: v.name, sub: v.place, state: 'done', sample: !v.own, href: prof, act: '' });
    // Skip the next-due event when upcoming tasks already have the same day and kind (no duplicates)
    if (v.nextIso && !todoKeys.has(`${v.nextIso}|${tag}`)) {
      ev.push({ date: v.nextIso, time: '', pet: petId, kind: tag, title: `Nhắc lại: ${v.name}`, sub: v.place, state: state(v.nextIso, v.status === 'done'),
        sample: !v.own, href: `vet-booking.html?pet=${petId}`, act: 'Đặt lịch' });
    }
  });
  ((PET_SAMPLE[petId] || {}).visits || []).forEach((v) => {
    ev.push({ date: v.date, time: '', pet: petId, kind: 'visit', title: v.title, sub: v.place, state: 'done', sample: true, href: prof, act: '' });
  });
  care.health.concat(careSample(petId).health).forEach((h) => {
    const sample = h.id.startsWith('s-');
    const kind = HEALTH_TYPES[h.type].kind;
    if (h.type === 'medicine') {
      ev.push({ date: h.date, time: '', pet: petId, kind, title: `Bắt đầu: ${h.title}`, sub: h.dose || '', state: 'done', sample, href: prof, act: '' });
      if (h.end) ev.push({ date: h.end, time: '', pet: petId, kind, title: `Hết đợt: ${h.title}`, sub: h.dose || '', state: 'info', sample, href: prof, act: '' });
    } else {
      ev.push({ date: h.date, time: '', pet: petId, kind, title: h.title, sub: h.place || '', state: 'done', sample, href: prof, act: '' });
    }
  });
  return ev;
}

// The pet's most pressing open task (overdue first, then the nearest date), with dueText() wording; null = nothing open.
// Same events as the care calendar, so the home card and the calendar never disagree.
export function nextCare(petId, rec, care) {
  const open = careEvents(petId, rec, care).filter((e) => e.state === 'todo' || e.state === 'late')
    .sort((a, b) => byIso(a.date + a.time, b.date + b.time));
  if (!open.length) return null;
  const e = open[0];
  const [due, level] = dueText(daysFromToday(e.date));
  return { title: e.title, date: e.date, kind: e.kind, due, level, count: open.length };
}
