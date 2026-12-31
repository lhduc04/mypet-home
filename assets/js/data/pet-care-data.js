/* Shared pet care data, stored in the browser for the demo. Used by pet-profile (diary, health book, reminders, PetID card, costs) and pet-expenses.
   1 Storage · 2 Diary, reminders, health book (per pet) · 3 Expenses */
import { isoDay, readObj, writeJSON, isoDayIn } from '../core/util.js';
import { accountPet } from './account-pets.js';

/* 1. Storage */
export const CARE_KEY = 'mypet_pet_care';      // { milo: { diary, reminders, health } }
const EXPENSE_KEY = 'mypet_expenses';   // { items: own entries, hidden: ids of sample entries deleted or edited }

export const careNow = (d = new Date()) => `${isoDay(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
export const careId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const careDate = (iso) => String(iso).slice(0, 10).split('-').reverse().join('/');
export const careStamp = (iso) => `${careDate(iso)} · ${String(iso).slice(11, 16)}`;
export const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
export const ISO_MIN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

function careRead(key) {
  return readObj(key);
}
// false when the browser refuses to store, so the page can tell the user
function careWrite(key, v) {
  return writeJSON(key, v);
}

/* 2. Diary, reminders, health book (per pet)
   diary { id, at: 'yyyy-mm-ddThh:mm', title, body, photo: JPEG data URL ≤ 520px | '' } · reminders { id, at, title, note, done } · health { id, type: 'visit' | 'medicine' | 'lab-test', title, date, end?, place?, dose?, note? }. Vaccines stay in mypet_pet_records.vaccines (petRecord / savePetRecord in pet-tasks-data.js).
   BACKEND: docs/api.md#pet-care */
export const HEALTH_TYPES = {
  vaccination: { label: 'Tiêm chủng', kind: 'vaccine', shot: true },   // shot: kept in the record's vaccines list
  deworming: { label: 'Tẩy giun', kind: 'deworm', shot: true },
  'flea-tick': { label: 'Phòng ve, rận', kind: 'flea', shot: true },
  visit: { label: 'Khám bệnh', kind: 'visit' },
  medicine: { label: 'Thuốc', kind: 'medicine' },
  'lab-test': { label: 'Xét nghiệm', kind: 'lab' }
};

export function petCare(id) {
  const r = careRead(CARE_KEY)[id];
  const ok = r && typeof r === 'object';
  const list = (k, test) => (ok && Array.isArray(r[k]) ? r[k].filter((x) => x && typeof x.id === 'string' && test(x)) : []);
  return {   // drop broken parts instead of breaking the page
    diary: list('diary', (x) => ISO_MIN.test(x.at) && typeof x.title === 'string'),
    reminders: list('reminders', (x) => ISO_MIN.test(x.at) && typeof x.title === 'string'),
    health: list('health', (x) => HEALTH_TYPES[x.type] && !HEALTH_TYPES[x.type].shot && ISO_DAY.test(x.date) && typeof x.title === 'string')
  };
}
export function savePetCare(id, care) {
  const all = careRead(CARE_KEY);
  all[id] = care;
  return careWrite(CARE_KEY, all);
}

// Sample entries (read-only). Dates count back from today so the demo always has content.
function daysAgo(n, hm = '08:30') { return `${isoDayIn(-n)}T${hm}`; }
const CARE_SAMPLE = {
  milo: {
    diary: [
      { id: 's-d1', at: daysAgo(1, '18:40'), title: 'Đi dạo công viên', body: 'Milo chạy 2 vòng hồ, gặp bạn Corgi hàng xóm. Về nhà uống nhiều nước, ăn hết phần tối.' },
      { id: 's-d2', at: daysAgo(6, '09:15'), title: 'Lần đầu tắm ở nhà', body: 'Dùng sữa tắm mới, bé hơi sợ máy sấy. Lần sau sấy ở mức nhỏ và cho ăn thưởng.' }
    ],
    health: [
      { id: 's-h1', type: 'medicine', title: 'Thuốc chống ngứa, kháng viêm da (theo đơn)', date: daysAgo(20).slice(0, 10), end: daysAgo(6).slice(0, 10), dose: '1 viên × 2 lần / ngày, sau ăn', note: 'Theo đơn sau lần khám da' },
      { id: 's-h2', type: 'lab-test', title: 'Xét nghiệm máu tổng quát', date: daysAgo(20).slice(0, 10), place: 'Phòng khám Thú y An Bình (mẫu)', note: 'Các chỉ số trong giới hạn bình thường, bạch cầu ái toan hơi cao (hay gặp khi dị ứng)' }
    ]
  },
  mochi: {
    diary: [{ id: 's-d3', at: daysAgo(3, '21:05'), title: 'Đổi cát vệ sinh', body: 'Chuyển sang cát đậu nành. Mochi dùng bình thường ngay từ ngày đầu.' }],
    health: []
  },
  bong: { diary: [], health: [] }
};
export const careSample = (id) => CARE_SAMPLE[id] || { diary: [], health: [] };

/* 3. Expenses (all pets). item { id, pet, date, cat, amount (whole VND), title, note }. Colours follow a fixed category order (--cat-1 … --cat-6 in pet-common.css).
   BACKEND: docs/api.md#expenses */
export const EXPENSE_CATS = [
  { id: 'food', label: 'Thức ăn & đồ ăn vặt' },
  { id: 'vet-care', label: 'Thú y & thuốc' },
  { id: 'grooming', label: 'Spa & vệ sinh' },
  { id: 'accessories', label: 'Phụ kiện & đồ chơi' },
  { id: 'services', label: 'Lưu trú & huấn luyện' },
  { id: 'other', label: 'Khác' }
];
export const expenseCat = (id) => EXPENSE_CATS.find((c) => c.id === id) || EXPENSE_CATS[EXPENSE_CATS.length - 1];
export const catSlot = (id) => Math.max(0, EXPENSE_CATS.findIndex((c) => c.id === id)) + 1;
export const monthKey = (iso) => String(iso).slice(0, 7);
export const monthLabel = (key, long = false) => { const [y, m] = key.split('-'); return long ? `Tháng ${Number(m)}/${y}` : `T${Number(m)}/${y}`; };
export function shiftMonth(key, n) { const [y, m] = key.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; }

// Sample entries for the last 6 months; future days in this month are skipped
const EXPENSE_PLAN = [
  // [pet, day of month, category, amount, title, only in month N back (null = every month)]
  ['milo', 2, 'food', 1250000, 'Hạt khô túi 8 kg', null],
  ['milo', 14, 'food', 180000, 'Xương gặm, bánh thưởng', null],
  ['milo', 9, 'grooming', 350000, 'Tắm, cắt móng', null],
  ['milo', 18, 'vet-care', 450000, 'Tiêm nhắc vắc xin dại', 2],
  ['milo', 11, 'vet-care', 820000, 'Khám da + thuốc', 1],
  ['milo', 20, 'accessories', 290000, 'Dây dắt phản quang', 3],
  ['milo', 5, 'services', 600000, 'Gửi khách sạn 3 đêm', 4],
  ['mochi', 3, 'food', 420000, 'Pate + hạt cho mèo', null],
  ['mochi', 7, 'grooming', 160000, 'Cát đậu nành 2 túi', null],
  ['mochi', 16, 'vet-care', 250000, 'Tẩy giun', 0],
  ['mochi', 12, 'accessories', 390000, 'Cây cào móng', 2],
  ['bong', 4, 'food', 150000, 'Cỏ khô Timothy', null],
  ['bong', 19, 'other', 120000, 'Lót chuồng', null],
  ['bong', 8, 'vet-care', 200000, 'Khám tổng quát', 5]
];
function sampleExpenses() {
  const now = new Date();
  const thisMonth = monthKey(isoDay(now));
  const out = [];
  for (let back = 0; back < 6; back += 1) {
    const key = shiftMonth(thisMonth, -back);
    const [y, m] = key.split('-').map(Number);
    const last = new Date(y, m, 0).getDate();
    EXPENSE_PLAN.forEach(([pet, day, cat, amount, title, only], i) => {
      if (only !== null && only !== back) return;
      const d = Math.min(day, last);
      if (back === 0 && d > now.getDate()) return;
      out.push({ id: `s-e${back}-${i}`, pet, date: `${key}-${String(d).padStart(2, '0')}`, cat, amount: amount + (only === null ? ((back * 37 + i * 13) % 5) * 10000 : 0), title, note: '', sample: true });
    });
  }
  return out;
}
function readExpenses() {
  const s = careRead(EXPENSE_KEY);
  const hidden = new Set(Array.isArray(s.hidden) ? s.hidden : []);
  const own = (Array.isArray(s.items) ? s.items : []).filter((x) => x && typeof x.id === 'string' && ISO_DAY.test(x.date)
    && Number.isFinite(x.amount) && x.amount > 0 && typeof x.title === 'string' && accountPet(x.pet));
  return { own, hidden, all: own.concat(sampleExpenses().filter((x) => !hidden.has(x.id) && accountPet(x.pet))) };
}
function saveExpenses(own, hidden) {
  return careWrite(EXPENSE_KEY, { items: own, hidden: Array.from(hidden) });
}
/* Expenses store: what pages call. Same pattern as PetData (pet-data.js): reads return a Promise, so pages
   already wait and show loading the way they will with a server; writes are still synchronous in the demo
   and return false when the browser refuses to store (a server version returns a Promise).
     Expenses.list()           → Promise<{ own, hidden: Set, all }>  own entries, hidden sample ids, own + visible samples
     Expenses.save(own, hidden) → bool
     Expenses.dropPet(petId)    → bool   deletes a deleted pet's own entries
   BACKEND: docs/api.md#expenses */
export const Expenses = {
  list: () => Promise.resolve().then(readExpenses),
  save: (own, hidden) => saveExpenses(own, hidden),
  dropPet(petId) {
    const s = careRead(EXPENSE_KEY);
    if (!Array.isArray(s.items)) return true;
    s.items = s.items.filter((x) => !x || x.pet !== petId);
    return careWrite(EXPENSE_KEY, s);
  }
};
export function sumByCat(items) {
  const m = {};
  items.forEach((x) => { m[x.cat] = (m[x.cat] || 0) + x.amount; });
  return Object.keys(m).map((cat) => ({ cat, total: m[cat] })).sort((a, b) => b.total - a.total);
}
export const sumOf = (items) => items.reduce((s, x) => s + x.amount, 0);
// One pet's spending in a month (default this month) and the month before: what the profile "Chi phí" tab shows.
// items = that pet's expense items. Shape = cost in GET /pets/{id}/summary (docs/api.md#pets).
export function costMonth(items, month = monthKey(isoDay())) {
  const now = items.filter((x) => monthKey(x.date) === month);
  return { month, total: sumOf(now), prev: sumOf(items.filter((x) => monthKey(x.date) === shiftMonth(month, -1))), byCat: sumByCat(now) };
}
