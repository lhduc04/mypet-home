/* =========================================================
   CHĂM SÓC THÚ CƯNG – DỮ LIỆU DÙNG CHUNG (bản demo, lưu trong trình duyệt)
   Dùng ở: pet-profile.html (Nhật ký, Sổ sức khỏe, Nhắc nhở, Thẻ PetID, ô Chi phí)
           pet-expenses.html (Chi phí nuôi của mọi bé)
   Nạp sau data.js (cần ACCOUNT_PETS), trước script riêng của trang.
   1. Lưu trữ           3. Chi phí nuôi
   2. Nhật ký, nhắc nhở, sổ sức khỏe (theo từng bé)
   ========================================================= */

/* ---------- 1. LƯU TRỮ ---------- */
const CARE_KEY = 'mypet_pet_care';      // { milo: { diary: [], reminders: [], health: [] } }
const EXPENSE_KEY = 'mypet_expenses';   // { items: [khoản tự ghi], hidden: [id khoản mẫu đã xóa / đã sửa] }

const careDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;   // giờ máy, không lệch UTC
const careNow = (d = new Date()) => `${careDay(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const careId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const careDate = (iso) => String(iso).slice(0, 10).split('-').reverse().join('/');
const careStamp = (iso) => `${careDate(iso)} · ${String(iso).slice(11, 16)}`;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const ISO_MIN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

function careRead(key) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; }
}
// Trả về false khi trình duyệt không cho lưu (đầy bộ nhớ, chế độ riêng tư…) để trang báo cho người dùng
function careWrite(key, v) {
  try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; }
}

/* ---------- 2. NHẬT KÝ, NHẮC NHỞ, SỔ SỨC KHỎE (theo từng bé) ----------
   diary      { id, at: 'yyyy-mm-ddThh:mm', title, body, photo: dataURL JPEG ≤ 520px | '' }
   reminders  { id, at: 'yyyy-mm-ddThh:mm', title, note, done }
   health     { id, type: 'kham' | 'thuoc' | 'xet-nghiem', title, date, end?, place?, dose?, note? }
              (mũi tiêm vẫn nằm ở mypet_pet_records.vaccines như trước, xem profile.js mục 2)
   BACKEND: GET/POST/PATCH/DELETE /api/pets/{id}/diary · /reminders · /health-records */
const HEALTH_TYPES = {
  'tiem': { label: 'Tiêm chủng', tag: 'TIÊM' },
  'kham': { label: 'Khám bệnh', tag: 'KHÁM' },
  'thuoc': { label: 'Thuốc', tag: 'THUỐC' },
  'xet-nghiem': { label: 'Xét nghiệm', tag: 'XN' }
};

function petCare(id) {
  const r = careRead(CARE_KEY)[id];
  const ok = r && typeof r === 'object';
  const list = (k, test) => (ok && Array.isArray(r[k]) ? r[k].filter((x) => x && typeof x.id === 'string' && test(x)) : []);
  return {   // phần hỏng thì bỏ, không làm vỡ trang
    diary: list('diary', (x) => ISO_MIN.test(x.at) && typeof x.title === 'string'),
    reminders: list('reminders', (x) => ISO_MIN.test(x.at) && typeof x.title === 'string'),
    health: list('health', (x) => HEALTH_TYPES[x.type] && x.type !== 'tiem' && ISO_DAY.test(x.date) && typeof x.title === 'string')
  };
}
function savePetCare(id, care) {
  const all = careRead(CARE_KEY);
  all[id] = care;
  return careWrite(CARE_KEY, all);
}

// Dữ liệu mẫu (không gắn nhãn trên giao diện, không sửa / xóa được). Ngày tính lùi từ hôm nay để bản demo lúc nào cũng có nội dung.
function daysAgo(n, hm = '08:30') { const d = new Date(); d.setDate(d.getDate() - n); return `${careDay(d)}T${hm}`; }
const CARE_SAMPLE = {
  milo: {
    diary: [
      { id: 's-d1', at: daysAgo(1, '18:40'), title: 'Đi dạo công viên', body: 'Milo chạy 2 vòng hồ, gặp bạn Corgi hàng xóm. Về nhà uống nhiều nước, ăn hết phần tối.' },
      { id: 's-d2', at: daysAgo(6, '09:15'), title: 'Lần đầu tắm ở nhà', body: 'Dùng sữa tắm mới, bé hơi sợ máy sấy. Lần sau sấy ở mức nhỏ và cho ăn thưởng.' }
    ],
    health: [
      { id: 's-h1', type: 'thuoc', title: 'Thuốc chống ngứa, kháng viêm da (theo đơn)', date: daysAgo(20).slice(0, 10), end: daysAgo(6).slice(0, 10), dose: '1 viên × 2 lần / ngày, sau ăn', note: 'Theo đơn sau lần khám da' },
      { id: 's-h2', type: 'xet-nghiem', title: 'Xét nghiệm máu tổng quát', date: daysAgo(20).slice(0, 10), place: 'Phòng khám Thú y An Bình (mẫu)', note: 'Các chỉ số trong giới hạn bình thường, bạch cầu ái toan hơi cao (hay gặp khi dị ứng)' }
    ]
  },
  mochi: {
    diary: [{ id: 's-d3', at: daysAgo(3, '21:05'), title: 'Đổi cát vệ sinh', body: 'Chuyển sang cát đậu nành. Mochi dùng bình thường ngay từ ngày đầu.' }],
    health: []
  },
  bong: { diary: [], health: [] }
};
const careSample = (id) => CARE_SAMPLE[id] || { diary: [], health: [] };

/* ---------- 3. CHI PHÍ NUÔI (mọi bé của tài khoản) ----------
   item { id, pet, date: 'yyyy-mm-dd', cat, amount: số nguyên VND, title, note }
   Màu hạng mục: theo thứ tự cố định (--cat-1 … --cat-6 ở profile.css), đổi bộ lọc không đổi màu.
   BACKEND: GET /api/me/expenses?from=&to=&pet= · POST · PATCH /{id} · DELETE /{id} */
const EXPENSE_CATS = [
  { id: 'an', label: 'Thức ăn & đồ ăn vặt' },
  { id: 'yte', label: 'Thú y & thuốc' },
  { id: 'vesinh', label: 'Spa & vệ sinh' },
  { id: 'phukien', label: 'Phụ kiện & đồ chơi' },
  { id: 'dichvu', label: 'Lưu trú & huấn luyện' },
  { id: 'khac', label: 'Khác' }
];
const expenseCat = (id) => EXPENSE_CATS.find((c) => c.id === id) || EXPENSE_CATS[EXPENSE_CATS.length - 1];
const catSlot = (id) => Math.max(0, EXPENSE_CATS.findIndex((c) => c.id === id)) + 1;
const vnd = (n) => `${Math.round(n).toLocaleString('vi-VN')} đ`;
const monthKey = (iso) => String(iso).slice(0, 7);   // 'yyyy-mm'
const monthLabel = (key, long = false) => { const [y, m] = key.split('-'); return long ? `Tháng ${Number(m)}/${y}` : `T${Number(m)}/${y}`; };
function shiftMonth(key, n) { const [y, m] = key.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; }

// Khoản mẫu cho 6 tháng gần nhất (ngày tương lai trong tháng này thì bỏ)
const EXPENSE_PLAN = [
  // [bé, ngày trong tháng, hạng mục, số tiền, nội dung, chỉ có ở tháng thứ mấy tính lùi (null = mọi tháng)]
  ['milo', 2, 'an', 1250000, 'Hạt khô túi 8 kg', null],
  ['milo', 14, 'an', 180000, 'Xương gặm, bánh thưởng', null],
  ['milo', 9, 'vesinh', 350000, 'Tắm, cắt móng', null],
  ['milo', 18, 'yte', 450000, 'Tiêm nhắc vắc xin dại', 2],
  ['milo', 11, 'yte', 820000, 'Khám da + thuốc', 1],
  ['milo', 20, 'phukien', 290000, 'Dây dắt phản quang', 3],
  ['milo', 5, 'dichvu', 600000, 'Gửi khách sạn 3 đêm', 4],
  ['mochi', 3, 'an', 420000, 'Pate + hạt cho mèo', null],
  ['mochi', 7, 'vesinh', 160000, 'Cát đậu nành 2 túi', null],
  ['mochi', 16, 'yte', 250000, 'Tẩy giun', 0],
  ['mochi', 12, 'phukien', 390000, 'Cây cào móng', 2],
  ['bong', 4, 'an', 150000, 'Cỏ khô Timothy', null],
  ['bong', 19, 'khac', 120000, 'Lót chuồng', null],
  ['bong', 8, 'yte', 200000, 'Khám tổng quát', 5]
];
function sampleExpenses() {
  const now = new Date();
  const thisMonth = monthKey(careDay(now));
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
// Tổng theo hạng mục, lớn nhất trước → [{ cat, total }]
function sumByCat(items) {
  const m = {};
  items.forEach((x) => { m[x.cat] = (m[x.cat] || 0) + x.amount; });
  return Object.keys(m).map((cat) => ({ cat, total: m[cat] })).sort((a, b) => b.total - a.total);
}
const sumOf = (items) => items.reduce((s, x) => s + x.amount, 0);
