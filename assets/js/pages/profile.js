/* =========================================================
   HỒ SƠ THÚ CƯNG – TƯƠNG TÁC (dùng cho 4 trang)
   pet-profile.html (danh sách bé bên trái + hồ sơ bé đang chọn, 5 tab) · add-pet.html (tạo hồ sơ 2 bước, luôn cấp PetID)
   · pet-transfer.html (chuyển chủ / tặng, 3 bước) · pet-calendar.html (lịch chăm sóc). my-pets.html cũ chỉ còn tự chuyển sang pet-profile.html.
   Header/footer, $, esc, showToast… lấy từ assets/js/core/layout.js. Bé lấy từ ACCOUNT_PETS (data.js).
   Dữ liệu dưới đây là mẫu: [placeholder] là chỗ chờ dữ liệu thật từ backend.
   1. Dữ liệu mẫu từng bé      3. Việc sắp tới                  5. Trang tạo hồ sơ
   2. Lưu trong trình duyệt    4. Trang hồ sơ thú cưng          6. Trang chuyển chủ / tặng
   3b. Sự kiện cho lịch        7. Trang lịch chăm sóc
   ========================================================= */

/* ---------- 1. DỮ LIỆU MẪU (khóa = id của bé trong ACCOUNT_PETS) ---------- */
// kind: màu nhãn bên trái · level: mức gấp (màu nhãn hạn)
// [nền, chữ] – dùng biến màu ở đầu style.css nên chế độ tối tự đổi theo
const KIND = { TIÊM: ['var(--orange-bg)', 'var(--orange-text)'], GIUN: ['var(--warn-bg)', 'var(--warn-text)'], MUA: ['var(--mint)', 'var(--green-darker)'], KHÁM: ['var(--tint)', 'var(--navy)'],
  NHẮC: ['var(--info-bg)', 'var(--info-text)'], THUỐC: ['var(--amber-bg)', 'var(--amber-text)'], XN: ['var(--surface-2)', 'var(--text-2)'] };
const DUE = { urgent: ['var(--orange-bg)', 'var(--orange-text)'], soon: ['var(--warn-bg)', 'var(--warn-text)'], ok: ['var(--ok-bg)', 'var(--ok-darker)'], later: ['var(--surface-2)', 'var(--text-2)'] };
// Ngày mẫu tính lùi / tới từ hôm nay (giờ máy) để trạng thái "còn N ngày", "quá hạn" luôn khớp nhau.
// Tên cơ sở thú y, bác sĩ dưới đây là TÊN GIẢ ĐỊNH cho bản demo, không phải cơ sở có thật.
const SAMPLE_CLINIC = 'Phòng khám Thú y An Bình (mẫu)';
const SAMPLE_VET = 'BS. Trần Minh Khoa';
// dueIn = còn mấy ngày tới hạn (tự ra "Hạn dd/mm" + "Còn N ngày" + mức gấp) · lastBuy = mua lần trước cách đây mấy ngày
// href = link của nút · vac = nút "Ghi lại": mở hộp "Thêm vào sổ sức khỏe" (Tiêm chủng) điền sẵn, ghi xong thì việc này tự tick xong
const TODOS = [
  { id: 1, pet: 'milo', kind: 'TIÊM', title: 'Tiêm nhắc lại vắc xin dại', dueIn: 6, action: 'Đặt lịch', href: 'vet-booking.html?pet=milo' },
  { id: 2, pet: 'mochi', kind: 'GIUN', title: 'Tẩy giun định kỳ', dueIn: 12, action: 'Ghi lại', vac: 'Tẩy giun' },
  { id: 3, pet: 'milo', kind: 'MUA', title: 'Hạt khô sắp hết (túi 8 kg)', lastBuy: 23, due: 'Còn khoảng 1 tuần', level: 'ok', action: 'Mua lại', href: 'product.html?id=22', done: true },
  { id: 4, pet: 'mochi', kind: 'KHÁM', title: 'Khám sức khỏe định kỳ', dueIn: 165, action: 'Đặt lịch', href: 'vet-booking.html?pet=mochi' },
  { id: 5, pet: 'milo', kind: 'GIUN', title: 'Tẩy giun định kỳ', dueIn: 20, action: 'Ghi lại', vac: 'Tẩy giun' },
  { id: 6, pet: 'milo', kind: 'KHÁM', title: 'Khám sức khỏe định kỳ', dueIn: 245, action: 'Đặt lịch', href: 'vet-booking.html?pet=milo' },
  { id: 7, pet: 'bong', kind: 'KHÁM', title: 'Khám sức khỏe lần đầu', dueIn: 14, action: 'Đặt lịch', href: 'vet-booking.html?pet=bong' }
];
const VAC_STATUS = { late: ['Quá hạn', 'tag--orange'], soon: ['Sắp đến hạn', 'tag--orange'], ok: ['Còn hiệu lực', 'tag--mint'], done: ['Đã xong', 'tag--grey'] };
// Mỗi bé: mũi tiêm mẫu (date / next = ngày 'yyyy-mm-dd', next rỗng = không nhắc lại), lần khám, cân nặng 6 tháng gần nhất,
// giấy tờ, lịch sử hồ sơ mẫu ([ngày, nội dung]), cách nhắc lịch mặc định
const PET_SAMPLE = {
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
    log: [[isoDayIn(-20), 'Thêm lần khám da và đơn thuốc'], [isoDayIn(-359), 'Cơ sở thú y xác nhận mũi vắc xin dại'], [isoDayIn(-400), 'Kích hoạt PetID, đặt thẻ QR'], [isoDayIn(-420), 'Tạo hồ sơ']],
    remind: { sms: true, email: false, app: true }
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
    log: [[isoDayIn(-200), 'Ghi mũi vắc xin phòng nhiều bệnh'], [isoDayIn(-330), 'Tạo hồ sơ']],
    remind: { sms: true, email: false, app: true }
  },
  bong: {
    vaccines: [],
    visits: [],
    weights: [0.9, 1.1, 1.2, 1.4, 1.5, 1.6],
    docs: [],
    log: [[isoDayIn(-230), 'Tạo hồ sơ']],
    remind: { sms: false, email: false, app: true }
  }
};
const SHOP_FOR = { cho: 'cho', meo: 'meo', khac: 'thu-nho' };   // loài → trang Petshop (petshop-list.html?loai=…)

/* ---------- 2. LƯU TRONG TRÌNH DUYỆT (bản demo, chưa có máy chủ) ----------
   mypet_pets_created bé tạo ở add-pet.html (PetsCreated ở data.js nối vào ACCOUNT_PETS)
   mypet_pet_edits    thông tin bé đã sửa (tên, giống, cân nặng…): đọc và gộp vào ACCOUNT_PETS ở data.js
   mypet_pet_records  = { milo: { vaccines: [mũi tự ghi], weights: [{ id, date: 'yyyy-mm-dd', kg }], weightHidden: [id lần cân mẫu đã sửa / xóa],
                                 log: [{ at, text }], done: { idViệc: true|false }, remind: { sms, email, app } } }
   (weights dạng cũ ['21/12', 28.2] được đổi sang dạng mới khi đọc)
   BACKEND: PATCH /api/pets/{id} · POST /api/pets/{id}/vaccines · POST /api/pets/{id}/weights · GET /api/pets/{id}/history */
const PET_REC_KEY = 'mypet_pet_records';
// 1 lần cân → { id, date, kg }. Dạng cũ ['dd/mm', kg] (không có năm): lấy năm nay, nếu thành ngày tương lai thì năm trước.
function normWeight(w, i) {
  const okKg = PetRules.kgOk;   // data.js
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
function petRecord(id) {
  const r = readObj(PET_REC_KEY)[id];
  const ok = r && typeof r === 'object';
  const isoDay = /^\d{4}-\d{2}-\d{2}$/;
  return {   // dữ liệu hỏng thì bỏ phần hỏng, không làm vỡ trang
    vaccines: ok && Array.isArray(r.vaccines) ? r.vaccines.filter((v) => v && typeof v.id === 'string' && typeof v.name === 'string' && isoDay.test(v.date)) : [],
    weights: ok && Array.isArray(r.weights) ? r.weights.map(normWeight).filter(Boolean) : [],
    weightHidden: ok && Array.isArray(r.weightHidden) ? r.weightHidden.filter((x) => typeof x === 'string') : [],
    log: ok && Array.isArray(r.log) ? r.log.filter((l) => l && typeof l.at === 'string' && typeof l.text === 'string') : [],
    done: ok && r.done && typeof r.done === 'object' ? r.done : {},
    remind: ok && r.remind && typeof r.remind === 'object' ? r.remind : null
  };
}
function savePetRecord(id, rec) { const all = readObj(PET_REC_KEY); all[id] = rec; writeJSON(PET_REC_KEY, all); }
function savePetEdit(id, fields) { const all = readObj(PET_EDITS_KEY); all[id] = Object.assign({}, all[id], fields); writeJSON(PET_EDITS_KEY, all); }
// Ảnh: cắt phần giữa thành hình vuông, thu về size × size (mặc định 520), nén JPEG để vừa bộ nhớ trình duyệt.
// Dùng cho ảnh bé (320), ảnh nhật ký (520) ở trang hồ sơ và ảnh đại diện ở trang tạo hồ sơ.
function squareJpeg(file, size = 520) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      c.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')); };
    img.src = url;
  });
}

/* ---------- 3. VIỆC SẮP TỚI (của bé đang chọn) ----------
   Mỗi việc 1 hàng gọn: [ô tick] [nhãn loại] tên việc / "Hạn dd/mm · Còn N ngày" (chữ màu theo mức gấp) [nút].
   Dùng chung cho Việc sắp tới (Tổng quan), nhắc nhở tự tạo và Lịch chăm sóc sắp tới (Sổ sức khỏe). */
const ddmm = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
function dueText(days) {   // số ngày tới hạn → [chữ, mức gấp]
  if (days < 0) return [`Quá hạn ${-days} ngày`, 'urgent'];
  if (days === 0) return ['Hôm nay', 'urgent'];
  const text = days > 60 ? `Còn ${Math.round(days / 30)} tháng` : `Còn ${days} ngày`;
  return [text, days <= 7 ? 'urgent' : days <= 30 ? 'soon' : days <= 90 ? 'ok' : 'later'];
}
function todoTiming(t) {
  if (typeof t.dueIn === 'number') { const [due, level] = dueText(t.dueIn); return { meta: `Hạn ${ddmm(isoDayIn(t.dueIn))}`, due, level }; }
  return { meta: t.lastBuy ? `Mua lần trước ${ddmm(isoDayIn(-t.lastBuy))}` : '', due: t.due || '', level: t.level || 'later' };
}
function todoRow(o) {
  const [kBg, kColor] = KIND[o.kind];
  return `
    <li class="todo-item${o.done ? ' is-done' : ''}">
      ${o.check || ''}
      <span class="todo-item__kind" style="background:${kBg};color:${kColor}" aria-hidden="true">${o.kind}</span>
      <span class="todo-item__text"><strong>${esc(o.title)}</strong><span class="todo-item__meta">${o.meta ? `${esc(o.meta)} · ` : ''}<b class="todo-item__due" style="color:${DUE[o.level][1]}">${esc(o.due)}</b></span></span>
      ${o.act || ''}
    </li>`;
}
function todoHTML(t) {
  const act = t.vac
    ? `<button type="button" class="todo-item__act" data-todo-vac="${t.id}">${t.action}</button>`
    : `<a class="todo-item__act" href="${t.href}">${t.action}</a>`;
  return todoRow(Object.assign({
    kind: t.kind, title: t.title, done: t.done, act,
    check: `<input type="checkbox" data-id="${t.id}" ${t.done ? 'checked' : ''} aria-label="Đánh dấu xong: ${esc(t.title)}">`
  }, todoTiming(t)));
}

// Mũi tiêm (mẫu hoặc chủ nuôi tự ghi, cùng dạng ISO) → dạng hiển thị: ngày, hạn nhắc lại, mức gấp
const dmy = (iso) => iso.split('-').reverse().join('/');
const daysFromToday = (iso) => Math.round((new Date(iso) - new Date(isoDayIn(0))) / 864e5);
function vacView(v, own) {
  let status = 'done';
  let next = '—';
  if (v.next) {
    const days = daysFromToday(v.next);
    next = `${dmy(v.next)} · ${days >= 0 ? `còn ${days} ngày` : 'đã quá hạn'}`;
    status = days < 0 ? 'late' : days <= 30 ? 'soon' : 'ok';
  }
  return { id: v.id, name: v.name, date: dmy(v.date), iso: v.date, nextIso: v.next || '', next, place: v.place || 'Chủ nuôi tự ghi', status, own, verified: !!v.verified };
}
// Mũi tự ghi (mới nhất) lên đầu. Đã ghi mũi cùng loại thì mũi mẫu đang "Sắp đến hạn / Quá hạn" tính là đã xong.
function petVaccines(petId, rec) {
  const done = new Set(rec.vaccines.map((v) => v.name.trim().toLowerCase()));
  const old = ((PET_SAMPLE[petId] || {}).vaccines || []).map((v) => vacView(v, false))
    .map((v) => (done.has(v.name.toLowerCase()) && (v.status === 'soon' || v.status === 'late') ? Object.assign(v, { status: 'done' }) : v));
  return rec.vaccines.map((v) => vacView(v, true)).concat(old);
}
const petTodos = (petId, rec) => TODOS.filter((t) => t.pet === petId)
  .map((t) => Object.assign({}, t, { done: typeof rec.done[t.id] === 'boolean' ? rec.done[t.id] : !!t.done }));

/* ---------- 3b. LỊCH CHĂM SÓC: gom mọi việc / bản ghi có ngày của 1 bé thành sự kiện ----------
   { date: 'yyyy-mm-dd', time: 'hh:mm' | '', pet, kind (khóa của KIND), title, sub, state, sample, href, act }
   state: 'todo' (chưa làm) · 'late' (quá hạn, chưa làm) · 'done' (đã xong / đã làm) · 'info' (mốc trong một đợt, VD hết thuốc)
   Nguồn: TODOS + mypet_pet_records (mũi tiêm, việc đã tick) · PET_SAMPLE (mũi, lần khám mẫu) · pet-care-data.js (nhắc nhở, khám / thuốc / xét nghiệm).
   Cần pet-care-data.js (petCare, careSample). Việc mua sắm (MUA) không có ngày cụ thể nên không lên lịch. */
function careEvents(petId) {
  const rec = petRecord(petId);
  const care = petCare(petId);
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
    ev.push({ date: r.at.slice(0, 10), time: r.at.slice(11, 16), pet: petId, kind: 'NHẮC', title: r.title, sub: r.note || 'Nhắc nhở bạn tạo',
      state: r.done ? 'done' : r.at < careNow() ? 'late' : 'todo', sample: false, href: prof, act: 'Mở hồ sơ' });
  });
  const todoKeys = new Set(todos.map((t) => `${isoDayIn(t.dueIn)}|${t.kind}`));
  petVaccines(petId, rec).forEach((v) => {
    const tag = /giun/i.test(v.name) ? 'GIUN' : 'TIÊM';
    ev.push({ date: v.iso, time: '', pet: petId, kind: tag, title: v.name, sub: v.place, state: 'done', sample: !v.own, href: prof, act: '' });
    // Hạn nhắc lại: bỏ qua nếu Việc sắp tới đã có việc cùng ngày, cùng loại (tránh hiện 2 lần)
    if (v.nextIso && !todoKeys.has(`${v.nextIso}|${tag}`)) {
      ev.push({ date: v.nextIso, time: '', pet: petId, kind: tag, title: `Nhắc lại: ${v.name}`, sub: v.place, state: state(v.nextIso, v.status === 'done'),
        sample: !v.own, href: `vet-booking.html?pet=${petId}`, act: 'Đặt lịch' });
    }
  });
  ((PET_SAMPLE[petId] || {}).visits || []).forEach((v) => {
    ev.push({ date: v.date, time: '', pet: petId, kind: 'KHÁM', title: v.title, sub: v.place, state: 'done', sample: true, href: prof, act: '' });
  });
  care.health.concat(careSample(petId).health).forEach((h) => {
    const sample = h.id.startsWith('s-');
    const kind = HEALTH_TYPES[h.type].tag;
    if (h.type === 'thuoc') {
      ev.push({ date: h.date, time: '', pet: petId, kind, title: `Bắt đầu: ${h.title}`, sub: h.dose || '', state: 'done', sample, href: prof, act: '' });
      if (h.end) ev.push({ date: h.end, time: '', pet: petId, kind, title: `Hết đợt: ${h.title}`, sub: h.dose || '', state: 'info', sample, href: prof, act: '' });
    } else {
      ev.push({ date: h.date, time: '', pet: petId, kind, title: h.title, sub: h.place || '', state: 'done', sample, href: prof, act: '' });
    }
  });
  return ev;
}

/* ---------- 4. TRANG HỒ SƠ THÚ CƯNG (pet-profile.html?pet=…) ---------- */
if ($('[data-profile="detail"]')) {
  // Bé đang xem: ?pet=… trên link, không có thì bé xem lần trước (mypet_last_pet), rồi mới tới bé đầu tiên
  const LAST_PET_KEY = 'mypet_last_pet';
  const lastPet = () => { try { return localStorage.getItem(LAST_PET_KEY); } catch (e) { return null; } };
  const rememberPet = (id) => { try { localStorage.setItem(LAST_PET_KEY, id); } catch (e) { /* trình duyệt chặn lưu: bỏ qua */ } };
  let pet = accountPet(new URLSearchParams(location.search).get('pet')) || accountPet(lastPet()) || ACCOUNT_PETS[0];
  rememberPet(pet.id);
  let rec = petRecord(pet.id);
  let care = petCare(pet.id);   // nhật ký, nhắc nhở, bản ghi khám / thuốc / xét nghiệm (pet-care-data.js)
  const uploads = {};   // giấy tờ vừa tải lên trong lần mở trang này (demo, chưa lưu)
  const sample = () => PET_SAMPLE[pet.id] || { vaccines: [], visits: [], weights: [], docs: [], log: [], remind: { sms: false, email: false, app: true } };

  // Ngày theo giờ máy: isoDay ở util.js
  const pad = (n) => String(n).padStart(2, '0');
  const today = () => isoDay();
  const vnDate = (iso) => iso.split('-').reverse().join('/');
  const vnNum = (n) => String(n).replace('.', ',');
  const stamp = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : `${vnDate(isoDay(d))} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const parseKg = PetRules.kg;   // data.js: '28,2' → 28.2, sai dạng → 0
  const firstChar = (s) => Array.from(s)[0] || '?';
  const row = (k, v) => `<dt>${k}</dt><dd>${v}</dd>`;
  const NONE = '<span class="muted">Chưa ghi</span>';
  const PIC_CAM = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  const copyText = (text, okMsg) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
    .then(() => showToast(okMsg)).catch(() => showToast(text));

  function addLog(text) {
    rec.log.unshift({ at: new Date().toISOString(), text });
    rec.log = rec.log.slice(0, 50);
  }
  const saveRec = () => savePetRecord(pet.id, rec);
  const saveCare = () => savePetCare(pet.id, care);   // false = trình duyệt không cho lưu (đầy bộ nhớ…)
  // Xóa đồ tự ghi: xóa ngay, toast có nút Hoàn tác (không hỏi lại). Đã đổi sang bé khác thì rec / care là của bé đó → không hoàn tác.
  function undoToast(msg, restore) {
    const id = pet.id;
    showToast(msg, { undo: () => (pet.id === id ? restore() : showToast('Đã chuyển sang bé khác nên không hoàn tác được.')) });
  }
  const putBack = (list, item, at) => { if (!list.some((x) => x.id === item.id)) list.splice(Math.min(Math.max(at, 0), list.length), 0, item); return list; };

  // 4a. Danh sách bé (cột trái). Bấm bé khác: đổi hồ sơ ngay, không tải lại trang; link đổi thành ?pet=…
  // Mỗi bé 1 dòng gọn (ảnh, tên, loài · giống). Mọi bé đều có PetID nên không cần huy hiệu.
  // Nhiều bé: danh sách cuộn trong khung (profile.css), từ PP_FIND_MIN bé hiện ô tìm theo tên / loài / giống.
  const PP_FIND_MIN = 6;
  function paintList() {
    $('#pp-count').textContent = `${ACCOUNT_PETS.length} bé`;
    $('#pp-pets').innerHTML = ACCOUNT_PETS.map((p) => {
      return `
      <li data-find="${esc(`${p.name} ${p.speciesLabel} ${p.breed}`.toLowerCase())}"><a class="pp-pet" href="pet-profile.html?pet=${p.id}" data-pet="${p.id}"${p.id === pet.id ? ' aria-current="page"' : ''}>
        ${petPic(p, 'pp-pet__img')}
        <span class="pp-pet__text"><strong>${esc(p.name)}</strong><span>${esc(p.speciesLabel)} · ${esc(p.breed)}</span></span>
      </a></li>`;
    }).join('');
    $('#pp-find-wrap').hidden = ACCOUNT_PETS.length < PP_FIND_MIN;
    $$('[data-sort-open]').forEach((b) => { b.hidden = ACCOUNT_PETS.length < 2; });
    const cur = $('#pp-pets [aria-current="page"]');
    if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'nearest' });   // bé đang chọn nằm dưới khung cuộn → kéo vào tầm nhìn
  }
  $('#pp-find').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    let shown = 0;
    $$('#pp-pets li').forEach((li) => { li.hidden = !!q && !li.dataset.find.includes(q); if (!li.hidden) shown++; });
    $('#pp-find-none').hidden = shown > 0;
  });

  // 4a'. Sắp xếp thứ tự các bé (hộp thoại, dùng được cả khi danh sách là hàng ngang trên điện thoại):
  // kéo ⠿ bằng chuột / ngón tay, hoặc nút ↑ ↓ cho bàn phím. Lưu mypet_pet_order; data.js áp thứ tự cho mọi trang.
  const sortDlg = $('#pp-sort-dlg');
  const sortList = $('#pp-sort-list');
  let sortIds = [];
  let drag = null;
  function paintSort(focusId, dir) {
    sortList.innerHTML = sortIds.map((id, i) => {
      const p = accountPet(id);
      return `
      <li class="sort-item" data-id="${esc(id)}">
        <span class="sort-item__grip" aria-hidden="true" title="Kéo để đổi chỗ">⠿</span>
        ${petPic(p, 'sort-item__img')}
        <span class="sort-item__name"><strong>${esc(p.name)}</strong><span>${esc(p.speciesLabel)} · ${esc(p.breed)}</span></span>
        <button type="button" class="sort-item__btn" data-move="-1" aria-label="Đưa ${esc(p.name)} lên"${i === 0 ? ' disabled' : ''}>↑</button>
        <button type="button" class="sort-item__btn" data-move="1" aria-label="Đưa ${esc(p.name)} xuống"${i === sortIds.length - 1 ? ' disabled' : ''}>↓</button>
      </li>`;
    }).join('');
    if (!focusId) return;
    const li = sortList.querySelector(`[data-id="${focusId}"]`);   // id đã qua accountPet() → là id bé thật
    (li.querySelector(`[data-move="${dir}"]:not([disabled])`) || li.querySelector('[data-move]:not([disabled])')).focus();
  }
  const sayPlace = (id) => { $('#pp-sort-live').textContent = `${accountPet(id).name}: vị trí ${sortIds.indexOf(id) + 1} / ${sortIds.length}.`; };
  $$('[data-sort-open]').forEach((b) => b.addEventListener('click', () => {
    setMenu(false);
    sortIds = ACCOUNT_PETS.map((p) => p.id);
    $('#pp-sort-live').textContent = '';
    paintSort();
    sortDlg.showModal();
  }));
  sortList.addEventListener('click', (e) => {
    const b = e.target.closest('[data-move]');
    if (!b) return;
    const id = b.closest('li').dataset.id;
    const i = sortIds.indexOf(id);
    const j = i + Number(b.dataset.move);
    if (j < 0 || j >= sortIds.length) return;
    [sortIds[i], sortIds[j]] = [sortIds[j], sortIds[i]];
    paintSort(id, b.dataset.move);
    sayPlace(id);
  });
  sortList.addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('.sort-item__grip');
    if (!grip || e.button > 0) return;
    e.preventDefault();
    drag = grip.closest('li');
    drag.classList.add('is-dragging');
  });
  // Nghe trên document: dòng đang kéo bị chuyển chỗ trong DOM, thả chuột ngoài danh sách vẫn kết thúc kéo.
  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const over = [...sortList.children].find((li) => {
      const r = li.getBoundingClientRect();
      return li !== drag && e.clientY >= r.top && e.clientY <= r.bottom;
    });
    if (!over) return;
    const r = over.getBoundingClientRect();
    sortList.insertBefore(drag, e.clientY < r.top + r.height / 2 ? over : over.nextSibling);
  });
  const endDrag = () => {
    if (!drag) return;
    const id = drag.dataset.id;
    drag = null;
    sortIds = [...sortList.children].map((li) => li.dataset.id);
    paintSort();
    sayPlace(id);
  };
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);
  $('#pp-sort-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!writeJSON(PET_ORDER_KEY, sortIds)) { showToast('Trình duyệt không cho lưu. Bạn thử xóa bớt dữ liệu cũ.'); return; }   // BACKEND: PUT /api/me/pets/order
    applyPetOrder(sortIds);
    paintList();
    sortDlg.close();
    showToast('Đã lưu thứ tự các bé.');
  });

  function selectPet(id) {
    pet = accountPet(id) || ACCOUNT_PETS[0];
    rememberPet(pet.id);
    rec = petRecord(pet.id);
    care = petCare(pet.id);
    $$('#pp-pets [data-pet]').forEach((a) => {   // đổi tại chỗ (không vẽ lại) để con trỏ bàn phím vẫn ở bé vừa bấm
      if (a.dataset.pet === pet.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    setMenu(false);
    setShare(false);
    paintPet();
  }
  $('#pp-pets').addEventListener('click', (e) => {
    const a = e.target.closest('[data-pet]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;   // Ctrl + bấm: mở tab mới như link thường
    e.preventDefault();
    if (a.dataset.pet === pet.id) return;
    try { history.pushState(null, '', `?pet=${a.dataset.pet}`); } catch (err) { location.href = a.href; return; }   // file:// có trình duyệt chặn: tải lại trang
    selectPet(a.dataset.pet);
  });
  window.addEventListener('popstate', () => selectPet(new URLSearchParams(location.search).get('pet')));

  // 4b. Phần đầu hồ sơ: ảnh, tên, nhãn, mã PetID
  function pendingTransfer() {
    return readList('mypet_transfers').find((t) => t && t.pet === pet.id);
  }
  function paintHead() {
    const photo = $('#pp-photo');
    photo.innerHTML = petPic(pet, 'pp-head__pic') + `<span class="pp-head__cam" aria-hidden="true">${PIC_CAM}</span>`;
    photo.setAttribute('aria-label', `Đổi ảnh của ${pet.name}`);
    $('#pp-name').textContent = pet.name;
    $('#pp-kind').textContent = [pet.speciesLabel, pet.breed, pet.age].join(' · ');
    // Lần cập nhật gần nhất: thay đổi tự ghi, không có thì mục mới nhất của lịch sử mẫu
    const lastDay = rec.log[0] ? isoDay(new Date(rec.log[0].at)) : (sample().log[0] || [''])[0];
    const ago = lastDay ? Math.round((new Date(today()) - new Date(lastDay)) / 864e5) : 0;
    const tr = pendingTransfer();
    $('#pp-badges').innerHTML =
      '<span class="tag tag--mint">✓ PetID đã kích hoạt</span>' +   // mọi bé đều có PetID (cấp khi tạo hồ sơ)
      (lastDay ? `<span class="tag tag--grey">Cập nhật ${ago <= 0 ? 'hôm nay' : ago === 1 ? 'hôm qua' : ago <= 60 ? `${ago} ngày trước` : vnDate(lastDay)}</span>` : '') +
      (tr ? `<span class="tag tag--orange">Đang chờ chủ mới xác nhận · ${esc(String(tr.code))}</span>` : '');
    $('#pp-id').innerHTML = `<span>Mã PetID</span><span class="pp-code" title="${esc(pet.petId)}">${esc(shortPetId(pet.petId))}</span><button type="button" class="btn-link" data-copy-id aria-label="Sao chép mã PetID đầy đủ">Sao chép</button>`;
    $('#pp-transfer').href = `pet-transfer.html?pet=${pet.id}`;
    $('#pp-lost').href = `lost-report.html?pet=${pet.id}`;
    $('#pp-adopt').href = `adopt-post.html?pet=${pet.id}`;
    $('#pp-cost-link').href = `pet-expenses.html?pet=${pet.id}`;
    $('#pp-cal-link').href = `pet-calendar.html?pet=${pet.id}`;
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-copy-id]')) copyText(pet.petId, 'Đã sao chép mã PetID.');
  });

  // 4c. Tab (dùng được phím mũi tên, Home, End)
  const tabs = $$('#pet-tabs [role="tab"]');
  function selectTab(tab, focus = true) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1 + tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      selectTab(tabs[to % tabs.length]);
    });
  });

  // 4d. Tab Tổng quan: 4 ô số, thông tin của bé, việc sắp tới, làm nhanh
  // Mũi tiêm và việc sắp tới: tính ở mục 3 (dùng chung với trang Lịch chăm sóc)
  const vacList = () => petVaccines(pet.id, rec);
  const todoList = () => petTodos(pet.id, rec);

  // Nhắc nhở chủ nuôi tự tạo: hạn tính theo giờ máy → nhãn hạn + mức gấp (cùng màu với Việc sắp tới)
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
  const remindersSorted = () => care.reminders.slice().sort((a, b) => (a.done - b.done) || a.at.localeCompare(b.at));
  function remindHTML(r) {
    const [due, level] = r.done ? ['Đã xong', 'later'] : remindDue(r.at);
    return todoRow({
      kind: 'NHẮC', title: r.title, done: r.done, due, level,
      meta: careStamp(r.at) + (r.note ? ` · ${r.note}` : ''),
      check: `<input type="checkbox" data-rid="${esc(r.id)}" ${r.done ? 'checked' : ''} aria-label="Đánh dấu xong: ${esc(r.title)}">`,
      act: `<button type="button" class="todo-item__act" data-remind-edit="${esc(r.id)}">Sửa</button>`
    });
  }
  const leftCount = () => todoList().filter((t) => !t.done).length + care.reminders.filter((r) => !r.done).length;

  // Ô "Chi phí tháng này" của bé (số liệu ở pet-expenses.html, cùng nguồn readExpenses)
  function paintCost() {
    const month = monthKey(today());
    const mine = readExpenses().all.filter((x) => x.pet === pet.id);
    const now = mine.filter((x) => monthKey(x.date) === month);
    const total = sumOf(now);
    const prev = sumOf(mine.filter((x) => monthKey(x.date) === shiftMonth(month, -1)));
    $('#h-pp-cost').textContent = `Chi phí ${monthLabel(month, true).toLowerCase()}`;
    if (!total) {
      $('#pp-cost').innerHTML = `<p class="pp-empty">Chưa ghi khoản chi nào cho ${esc(pet.name)} trong tháng này. <a href="pet-expenses.html?pet=${pet.id}&amp;them=1">Thêm khoản chi</a></p>`;
      return;
    }
    const cats = sumByCat(now);
    const diff = prev ? Math.round(((total - prev) / prev) * 100) : null;
    const diffText = diff === null ? 'Tháng trước chưa ghi' : total === prev ? 'Bằng tháng trước' : diff === 0 ? 'Gần bằng tháng trước' : `${diff > 0 ? 'Tăng' : 'Giảm'} ${Math.abs(diff)}% so với tháng trước`;
    $('#pp-cost').innerHTML = `
      <p class="pp-cost__total"><strong>${money(total)}</strong><span>${diffText}</span></p>
      <div class="seg-bar" aria-hidden="true">${cats.map((c) => `<i style="flex-grow:${c.total};background:var(--cat-${catSlot(c.cat)})"></i>`).join('')}</div>
      <ul class="cost-legend">${cats.map((c) => `
        <li><i style="background:var(--cat-${catSlot(c.cat)})" aria-hidden="true"></i><span>${esc(expenseCat(c.cat).label)}</span><strong>${money(c.total)}</strong></li>`).join('')}</ul>`;
  }

  // Việc chưa xong: nhắc nhở tự tạo (theo giờ) rồi việc gợi ý (gần hạn trước). Việc đã xong gom vào nút "Đã xong (N)".
  let showDone = false;
  function paintTodos() {
    const todos = todoList().sort((a, b) => (a.dueIn ?? 1e9) - (b.dueIn ?? 1e9));
    const reminders = remindersSorted();
    const open = reminders.filter((r) => !r.done).map(remindHTML).concat(todos.filter((t) => !t.done).map(todoHTML));
    const done = reminders.filter((r) => r.done).map(remindHTML).concat(todos.filter((t) => t.done).map(todoHTML));
    $('#todo-list').innerHTML = (open.join('') || (done.length ? '<li class="pp-empty">Đã xong hết việc sắp tới.</li>'
      : '<li class="pp-empty">Chưa có việc nào sắp tới. <button type="button" class="btn-link" data-proxy="[data-remind-new]">+ Tạo nhắc nhở</button></li>')) +
      (done.length ? `<li class="todo-more"><button type="button" class="btn-link" data-todo-more aria-expanded="${showDone}">${showDone ? 'Ẩn' : 'Xem'} việc đã xong (${done.length})</button></li>` +
        (showDone ? done.join('') : '') : '');
  }
  $('#todo-list').addEventListener('click', (e) => {
    if (!e.target.closest('[data-todo-more]')) return;
    showDone = !showDone;
    paintTodos();
    $('#todo-list [data-todo-more]').focus();
  });

  function paintOverview() {
    const vacs = vacList();
    const late = vacs.filter((v) => v.status === 'late').length;
    const soon = vacs.filter((v) => v.status === 'soon').length;
    const vacText = !vacs.length ? 'Chưa ghi' : late ? `${late} quá hạn` : soon ? `${soon} sắp đến hạn` : 'Còn hiệu lực';
    $('#pp-stats').innerHTML = [['Giới tính', pet.sex], ['Tuổi', pet.age], ['Cân nặng', pet.weight], ['Tiêm phòng', vacText]]
      .map(([k, v]) => `<div><span>${k}</span><strong>${esc(v)}</strong></div>`).join('');
    $('#pp-info').innerHTML =
      row('Loài', esc(pet.speciesLabel)) +
      row('Giống', esc(pet.breed)) +
      row('Giới tính', esc(pet.sex)) +
      row('Ngày sinh', pet.birth ? `${vnDate(pet.birth)} · ${esc(pet.age)}` : pet.ageMonths == null ? NONE : `Chưa ghi · khoảng ${esc(pet.age)}`) +   // ageMonths null: bé tự tạo chưa ghi ngày sinh
      row('Cân nặng', esc(pet.weight)) +
      row('Màu lông', pet.color ? esc(pet.color) : NONE) +
      row('Đặc điểm nhận dạng', pet.marks ? esc(pet.marks) : NONE) +
      row('Dị ứng, bệnh nền, thuốc', pet.health ? esc(pet.health).replace(/\n/g, '<br>') : NONE);
    paintTodos();
    $('#todo-left').textContent = leftCount();
    paintCost();
    $('#pp-quick').innerHTML = [
      [`vet-booking.html?pet=${pet.id}`, 'KHÁM', 'var(--tint)', 'var(--navy)', 'Đặt lịch khám', 'Chọn cơ sở thú y gần bạn'],
      [`petshop-list.html?loai=${SHOP_FOR[pet.species] || 'cho'}`, 'SHOP', 'var(--mint)', 'var(--green-darker)', `Mua đồ hợp với ${esc(pet.name)}`, `Sản phẩm cho ${esc(pet.speciesLabel.toLowerCase())}`],
      ['pet-declaration-guide.html', 'KHAI', 'var(--warn-bg)', 'var(--warn-text)', 'Khai báo với phường / xã', 'Giấy tờ cần chuẩn bị']
    ].map(([href, tag, bg, color, title, sub]) => `
      <a class="quick-row" href="${href}"><span class="quick-row__tag" style="background:${bg};color:${color}">${tag}</span><span><strong>${title}</strong><em>${sub}</em></span></a>`).join('');
  }
  // Tick xong / bỏ tick: đổi tại chỗ (không vẽ lại danh sách, con trỏ vẫn ở ô vừa tick)
  $('#todo-list').addEventListener('change', (e) => {
    const rid = e.target.dataset.rid;
    if (rid) {   // nhắc nhở tự tạo. BACKEND: PATCH /api/pets/{id}/reminders/{rid}
      const r = care.reminders.find((x) => x.id === rid);
      if (!r) return;
      r.done = e.target.checked;
      saveCare();
      const due = e.target.closest('.todo-item').querySelector('.todo-item__due');
      const [text, level] = r.done ? ['Đã xong', 'later'] : remindDue(r.at);
      due.textContent = text;
      due.style.color = DUE[level][1];
      paintUpcoming();
    } else {
      const id = Number(e.target.dataset.id);
      if (!id) return;
      rec.done[id] = e.target.checked;   // BACKEND: PATCH /api/todos/{id}
      saveRec();
    }
    e.target.closest('.todo-item').classList.toggle('is-done', e.target.checked);
    $('#todo-left').textContent = leftCount();
  });
  // Nút "Ghi lại" (tẩy giun…) → tab Sổ sức khỏe + hộp "Thêm vào sổ" (loại Tiêm chủng) điền sẵn · nút "Sửa" của nhắc nhở
  $('#todo-list').addEventListener('click', (e) => {
    const r = e.target.closest('[data-remind-edit]');
    if (r) { openRemind(r.dataset.remindEdit); return; }
    const b = e.target.closest('[data-todo-vac]');
    if (!b) return;
    const t = TODOS.find((x) => x.id === Number(b.dataset.todoVac));
    selectTab($('#t-health'), false);
    openRec('tiem', t.vac, t.id);
  });

  // 4e. Tab Sổ sức khỏe: lịch chăm sóc sắp tới · lịch sử sức khỏe (4 loại, lọc theo loại) · cân nặng
  // Mọi bản ghi về cùng 1 dạng: { type, title, date (hiển thị), iso (để xếp), sample, lines[], status?, verified?, del? }
  const medOn = (h) => !h.end || h.end >= today();
  function healthItems() {
    const vac = vacList().map((v) => ({
      type: 'tiem', title: v.name, date: v.date, iso: v.iso, sample: !v.own, verified: v.verified,
      lines: [v.place, v.next !== '—' ? `Nhắc lại: ${v.next}` : ''], status: VAC_STATUS[v.status],
      del: v.own ? `data-del-vac="${esc(v.id)}"` : ''
    }));
    const visits = sample().visits.map((v) => ({ type: 'kham', title: v.title, date: vnDate(v.date), iso: v.date, sample: true, lines: [v.place, v.note], file: v.file }));
    const others = care.health.concat(careSample(pet.id).health).map((h) => ({
      type: h.type, title: h.title, iso: h.date, sample: h.id.startsWith('s-'),
      date: h.type === 'thuoc' ? `${vnDate(h.date)} → ${h.end ? vnDate(h.end) : 'chưa đặt ngày kết thúc'}` : vnDate(h.date),
      lines: h.type === 'thuoc' ? [h.dose, h.note] : [h.place, h.type === 'xet-nghiem' && h.note ? `Kết quả: ${h.note}` : h.note],
      status: h.type === 'thuoc' ? (medOn(h) ? ['Đang dùng', 'tag--mint'] : ['Đã xong', 'tag--grey']) : null,
      del: h.id.startsWith('s-') ? '' : `data-del-hb="${esc(h.id)}"`
    }));
    // Mới nhất lên đầu (tự ghi và mẫu xếp chung theo ngày; cùng ngày thì tự ghi trước)
    return vac.concat(visits, others).sort((a, b) => b.iso.localeCompare(a.iso) || (a.sample - b.sample));
  }
  let hbFilter = 'all';
  function paintHealthBook() {
    const all = healthItems();
    const count = (t) => all.filter((x) => t === 'all' || x.type === t).length;
    $('#hb-filter').innerHTML = [['all', 'Tất cả']].concat(Object.keys(HEALTH_TYPES).map((t) => [t, HEALTH_TYPES[t].label]))
      .map(([t, label]) => `<button type="button" class="chip" data-hb="${t}" aria-pressed="${hbFilter === t}">${label} <span class="hb-filter__n">${count(t)}</span></button>`).join('');
    const list = all.filter((x) => hbFilter === 'all' || x.type === hbFilter);
    $('#hb-count').textContent = `${list.length} bản ghi${hbFilter === 'all' ? '' : ` · ${HEALTH_TYPES[hbFilter].label}`}`;
    $('#hb-list').innerHTML = list.length ? list.map((x) => {
      const [bg, color] = KIND[HEALTH_TYPES[x.type].tag] || KIND.KHÁM;
      return `
      <li class="hb-item">
        <span class="todo-item__kind" style="background:${bg};color:${color}" aria-hidden="true">${HEALTH_TYPES[x.type].tag}</span>
        <div class="hb-item__text">
          <strong>${esc(x.title)}${x.verified ? ' <span class="ok-mark" title="Cơ sở thú y xác nhận">✓</span>' : ''}</strong>
          <span class="hb-item__type">${HEALTH_TYPES[x.type].label} · ${x.date}</span>
          ${x.lines.filter(Boolean).map((l) => `<span>${esc(l)}</span>`).join('')}
        </div>
        <div class="hb-item__side">
          ${x.status ? `<span class="tag ${x.status[1]}">${x.status[0]}</span>` : ''}
          ${x.file ? `<a href="#" data-demo="Chưa mở được tệp đính kèm trên web.">${x.file}</a>` : ''}
          ${x.del ? `<button type="button" class="btn-link pp-del" ${x.del} aria-label="Xóa ${esc(x.title)} ngày ${x.date}">Xóa</button>` : ''}
        </div>
      </li>`;
    }).join('') : `<li class="pp-empty">${hbFilter === 'all' ? 'Sổ sức khỏe còn trống.' : `Chưa có bản ghi ${HEALTH_TYPES[hbFilter].label.toLowerCase()}.`} <button type="button" class="btn-link" data-proxy="#hb-add">+ Thêm bản ghi</button></li>`;
  }
  $('#hb-filter').addEventListener('click', (e) => {
    const b = e.target.closest('[data-hb]');
    if (!b) return;
    hbFilter = b.dataset.hb;
    paintHealthBook();
    $(`#hb-filter [data-hb="${hbFilter}"]`).focus();
  });

  // Lịch chăm sóc sắp tới: nhắc nhở chưa xong + mũi sắp đến hạn / quá hạn + thuốc đang dùng
  function paintUpcoming() {
    const rows = remindersSorted().filter((r) => !r.done).map((r) => {
      const [due, level] = remindDue(r.at);
      return { kind: 'NHẮC', title: r.title, meta: careStamp(r.at), due, level, act: `<button type="button" class="todo-item__act" data-remind-edit="${esc(r.id)}">Sửa</button>` };
    }).concat(vacList().filter((v) => v.status === 'late' || v.status === 'soon').map((v) => {
      const [due, level] = dueText(Math.round((new Date(v.nextIso) - new Date(today())) / 864e5));
      return { kind: 'TIÊM', title: v.name, meta: `Hạn ${ddmm(v.nextIso)}`, due, level, act: `<a class="todo-item__act" href="vet-booking.html?pet=${pet.id}">Đặt lịch</a>` };
    }), care.health.concat(careSample(pet.id).health).filter((h) => h.type === 'thuoc' && medOn(h)).map((h) => ({
      kind: 'THUỐC', title: h.title, meta: [h.dose, h.end ? `đến ${ddmm(h.end)}` : ''].filter(Boolean).join(' · '), due: 'Đang dùng', level: 'ok'
    })));
    $('#hb-next').innerHTML = rows.length ? rows.map(todoRow).join('') : '<li class="pp-empty">Chưa có lịch nhắc sắp tới. <button type="button" class="btn-link" data-proxy="[data-remind-new]">+ Tạo nhắc nhở</button></li>';
  }
  $('#hb-next').addEventListener('click', (e) => {
    const r = e.target.closest('[data-remind-edit]');
    if (r) openRemind(r.dataset.remindEdit);
  });
  /* Cân nặng (cột phải Sổ sức khỏe): số mới nhất + chênh lệch, biểu đồ 6 lần gần nhất, nhật ký cân có ngày.
     Lần cân mẫu (PET_SAMPLE: 1 số / tháng, ngày 15, không quá hôm nay) sửa / xóa được: sửa = ẩn bản mẫu + thêm bản
     của bạn; xóa = ẩn (rec.weightHidden). Cân nặng trên hồ sơ luôn theo lần cân có ngày mới nhất. */
  const WT_SHOW = 5;
  let wtEdit = null;   // id lần cân đang sửa; null = ghi mới
  let wtAll = false;   // đã bấm "Xem tất cả"
  const kgText = (kg) => `${vnNum(kg)} kg`;
  function allWeights() {
    const n = sample().weights.length;
    const samples = sample().weights.map((kg, i) => {
      const d = new Date(); d.setDate(15); d.setMonth(d.getMonth() - (n - 1 - i));
      const iso = isoDay(d);
      return { id: `s-${pet.id}-${i}`, date: iso > today() ? today() : iso, kg, sample: true };
    }).filter((w) => !rec.weightHidden.includes(w.id));
    return samples.concat(rec.weights).sort((a, b) => a.date.localeCompare(b.date));
  }
  function syncPetWeight() {
    const last = allWeights().at(-1);
    if (!last || last.kg === pet.weightKg) return;
    applyPetEdit(pet, { weightKg: last.kg });
    savePetEdit(pet.id, { weightKg: last.kg });
  }
  function paintWeights() {
    const ws = allWeights();
    const last = ws.at(-1);
    const prev = ws.at(-2);
    const diff = last && prev ? Math.round((last.kg - prev.kg) * 100) / 100 : 0;
    $('#wt-now').innerHTML = last
      ? `<strong>${kgText(last.kg)}</strong> <span>· cân ngày ${vnDate(last.date)}</span>` +
        (prev ? `<span class="wt-diff${diff > 0 ? ' is-up' : diff < 0 ? ' is-down' : ''}">${diff > 0 ? '+' : ''}${diff ? kgText(diff) : 'Không đổi'} so với lần trước</span>` : '')
      : '<span>Chưa có lần cân nào. <button type="button" class="btn-link" data-proxy="#wt-add">+ Ghi cân</button></span>';
    const recent = ws.slice(-6);
    const max = Math.max(...recent.map((w) => w.kg), 0.1) * 1.15;
    $('#weight-bars').innerHTML = recent.map((w, i) => `
      <div class="bar ${i === recent.length - 1 ? 'is-last' : ''}" title="${vnDate(w.date)}: ${kgText(w.kg)}">
        <b>${vnNum(w.kg)}</b><i style="height:${Math.round((w.kg / max) * 85)}%"></i></div>`).join('');
    $('#weight-labels').innerHTML = recent.map((w) => `<span>${ddmm(w.date)}</span>`).join('');
    const rows = ws.slice().reverse();   // mới nhất ở trên
    $('#wt-log').innerHTML = (wtAll ? rows : rows.slice(0, WT_SHOW)).map((w) => `
      <li${w.id === wtEdit ? ' class="is-editing"' : ''}><span>${vnDate(w.date)}</span>
        <strong>${kgText(w.kg)}</strong><button type="button" data-wt-edit="${w.id}" aria-label="Sửa lần cân ngày ${vnDate(w.date)}">Sửa</button></li>`).join('');
    const more = $('#wt-more');
    more.hidden = rows.length <= WT_SHOW;
    more.textContent = wtAll ? 'Thu gọn' : `Xem tất cả ${rows.length} lần cân`;
  }
  function closeWeightForm() { wtEdit = null; $('#weight-form').hidden = true; $('#wt-add').hidden = false; }
  function openWeightForm(id) {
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
    paintWeights();   // tô dòng đang sửa
    $('#weight-input').focus();
  }
  function weightChanged(text) {
    rec.weights = rec.weights.slice(-60);
    addLog(text);
    saveRec();
    syncPetWeight();
    closeWeightForm();
    paintWeights(); paintOverview(); paintHead(); paintLog();
    $('#weight-msg').classList.remove('is-error');
    $('#weight-msg').textContent = text + '.';
    $('#wt-add').focus();
  }
  function paintHealth() { closeWeightForm(); wtAll = false; $('#weight-msg').textContent = ''; paintUpcoming(); paintHealthBook(); paintWeights(); }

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

  // 4f. Tab Hồ sơ & giấy tờ: định danh, nhắc lịch, giấy tờ
  function paintDocs() {
    $('#pp-ident').innerHTML =
      row('Mã PetID', `<span class="pp-code">${esc(pet.petId)}</span>`) +
      row('Số microchip', pet.microchip ? `<span class="pp-code">${esc(pet.microchip)}</span>` : NONE) +
      row('Màu lông', pet.color ? esc(pet.color) : NONE) +
      row('Đặc điểm nhận dạng', pet.marks ? esc(pet.marks) : NONE) +
      row('Nơi đang nuôi', PetRules.placeText(pet) ? esc(PetRules.placeText(pet)) : NONE);
    const remind = rec.remind || sample().remind;
    $$('[data-remind]').forEach((cb) => { cb.checked = !!remind[cb.dataset.remind]; });
    $$('#doc-grid .doc').forEach((d) => d.remove());
    $('#doc-grid').insertAdjacentHTML('afterbegin', sample().docs.map((d) => `
      <a class="doc" href="#" data-demo="Chưa mở được giấy tờ trên web."><span class="doc__thumb" style="background:${d.bg}">${d.type}</span>
      <span class="doc__body"><strong>${esc(d.name)}</strong><span>${esc(d.meta)}${d.at ? ` ${vnDate(d.at)}` : ''}</span></span></a>`).join('') +
      (uploads[pet.id] || []).map((f) => `
      <div class="doc"><span class="doc__thumb" style="background:#F2F6F9">${f.pdf ? 'PDF' : 'ẢNH'}</span>
      <span class="doc__body"><strong>${esc(f.name)}</strong><span>Vừa tải lên (demo, chưa lưu)</span></span></div>`).join(''));
  }
  $$('[data-remind]').forEach((cb) => cb.addEventListener('change', () => {
    rec.remind = {};
    $$('[data-remind]').forEach((x) => { rec.remind[x.dataset.remind] = x.checked; });
    saveRec();
    showToast('Đã lưu cách nhắc lịch.');
  }));
  $('#doc-input').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    (uploads[pet.id] = uploads[pet.id] || []).push({ name: f.name, pdf: f.type === 'application/pdf' });   // BACKEND: POST /api/pets/{id}/documents
    paintDocs();
    e.target.value = '';
  });

  // 4g. Tab Lịch sử: thay đổi do bạn ghi (mới nhất ở trên) + lịch sử mẫu
  function paintLog() {
    const own = rec.log.map((l) => `<li><time datetime="${esc(l.at)}">${stamp(l.at)}</time><span>${esc(l.text)}</span></li>`);
    const old = sample().log.map(([at, text]) => `<li><time datetime="${at}">${vnDate(at)}</time><span>${esc(text)}</span></li>`);
    $('#pp-log').innerHTML = own.concat(old).join('') || '<li class="pp-empty">Chưa có thay đổi nào.</li>';
  }

  function paintPet() {
    document.title = `Hồ sơ ${pet.name} – MyPet`;
    $('#pp-crumb').textContent = pet.name;
    paintHead(); paintOverview(); paintHealth(); paintDiary(); paintDocs(); paintLog();
  }

  // 4h. Hộp thoại dùng chung: nút ×, nút Hủy, bấm ra nền tối thì đóng (Esc: trình duyệt tự đóng)
  $$('.pp-dialog').forEach((dlg) => {
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  });
  // Ô đang báo lỗi: sửa tới đâu kiểm tra lại tới đó
  function dialogForm(form, prefix, rules) {
    const F = form.elements;
    const setErr = (k, msg) => {
      $(`#${prefix}-err-${k}`).textContent = msg;
      F[k].setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    form.addEventListener('input', (e) => {
      const k = e.target.name;
      if (rules[k] && e.target.getAttribute('aria-invalid') === 'true') setErr(k, rules[k]());
    });
    return {
      F,
      clear: () => Object.keys(rules).forEach((k) => setErr(k, '')),
      ok: () => {   // kiểm tra hết, con trỏ tới ô lỗi đầu tiên
        let first = null;
        Object.keys(rules).forEach((k) => { const m = rules[k](); setErr(k, m); if (m && !first) first = k; });
        if (first) F[first].focus();
        return !first;
      }
    };
  }

  // 4i. Hộp "Sửa hồ sơ"
  const editDlg = $('#pp-edit');
  const EF = $('#pp-edit-form').elements;
  // Luật + câu nhắc: PetRules ở data.js (dùng chung với form Tạo hồ sơ)
  const EDIT = dialogForm($('#pp-edit-form'), 'pe', {
    name: () => PetRules.msg.name(EF.name.value),
    breed: () => PetRules.msg.breed(EF.breed.value),
    birth: () => PetRules.msg.birth(EF.birth.value),
    // Bé chưa từng ghi cân nặng (bé tự tạo ở add-pet.html) được để trống; bé đã có cân nặng thì không xóa ở đây được
    weightKg: () => PetRules.msg.weight(EF.weightKg.value, !!pet.weightKg),
    microchip: () => PetRules.msg.microchip(EF.microchip.value)
  });
  PetRules.limit({ name: EF.name, breed: EF.breed, color: EF.color, microchip: EF.microchip, marks: EF.marks, health: EF.health,
    placeWard: EF.placeWard, placeAddress: EF.placeAddress });
  EF.placeProvince.insertAdjacentHTML('beforeend', VN_PROVINCES.map((v) => `<option>${esc(v)}</option>`).join(''));
  EF.placeKind.insertAdjacentHTML('beforeend', PetRules.PLACE_KINDS.map((v) => `<option>${esc(v)}</option>`).join(''));
  // Ô Giống: danh sách theo mã loài cụ thể của bé (pet.animal, cùng mã với BREEDS). Loài không có danh sách (bò sát…) → ô nhập thường.
  if (typeof BREEDS !== 'undefined') breedPicker($('#pe-breed'), () => (BREEDS[pet.animal] ? pet.animal : ''));
  const FIELD_LABEL = { breed: 'giống', sex: 'giới tính', birth: 'ngày sinh', color: 'màu lông', microchip: 'số microchip', marks: 'đặc điểm nhận dạng', health: 'dị ứng / bệnh nền / thuốc' };
  PetRules.PLACE.forEach((k) => { FIELD_LABEL[k] = 'nơi đang nuôi'; });   // 4 ô cùng 1 chữ, ghi lịch sử 1 lần
  $('#pp-edit-open').addEventListener('click', () => {
    if (!editDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp sửa nhanh.'); return; }
    $('#pp-edit-title').textContent = `Sửa hồ sơ ${pet.name}`;
    EF.name.value = pet.name;
    EF.breed.value = pet.breed;
    EF.sex.value = pet.sex;
    EF.birth.value = pet.birth || '';
    EF.birth.max = today();
    EF.weightKg.value = pet.weightKg ? vnNum(pet.weightKg) : '';   // bé tự tạo có thể chưa ghi cân nặng
    $('#pe-weight-req').hidden = !pet.weightKg;
    $('#pe-weight-opt').hidden = !!pet.weightKg;
    EF.color.value = pet.color || '';
    EF.microchip.value = pet.microchip || '';
    EF.marks.value = pet.marks || '';
    EF.health.value = pet.health || '';
    PetRules.PLACE.forEach((k) => { EF[k].value = pet[k] || ''; });   // bé mẫu chưa có → trống
    EDIT.clear();
    editDlg.showModal();
    EF.name.focus();
  });
  $('#pp-edit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!EDIT.ok()) return;
    const next = {
      name: EF.name.value.trim(), breed: EF.breed.value.trim(), sex: EF.sex.value, birth: EF.birth.value,
      weightKg: parseKg(EF.weightKg.value) || null,   // null = vẫn chưa ghi cân nặng (chỉ xảy ra khi bé chưa có cân nặng)
      color: EF.color.value.trim(), microchip: PetRules.chip(EF.microchip.value),
      marks: EF.marks.value.trim(), health: EF.health.value.trim(),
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
    addLog(parts.join(' · '));
    if (changed.includes('weightKg')) {
      // Cân nặng sửa ở đây cũng là 1 lần cân hôm nay trong Sổ sức khỏe (thay lần cân cùng ngày nếu đã có, kể cả lần cân mẫu)
      const d = today();
      allWeights().filter((w) => w.sample && w.date === d).forEach((w) => rec.weightHidden.push(w.id));
      rec.weights = rec.weights.filter((w) => w.date !== d).concat({ id: `w-${Date.now().toString(36)}`, date: d, kg: next.weightKg }).slice(-60);
    }
    saveRec();
    const fields = {};
    changed.forEach((k) => { fields[k] = next[k]; });
    savePetEdit(pet.id, fields);
    applyPetEdit(pet, next);
    paintList();
    paintPet();
    showToast(`Đã lưu hồ sơ ${pet.name}.`);
  });

  // 4i'. Hộp "Ảnh của bé" (bấm ảnh ở đầu hồ sơ): tải ảnh lên hoặc chọn ảnh có sẵn (cùng loài lên trước), "Bỏ ảnh" = về ô màu.
  // Lưu vào mypet_pet_edits[id].photo; data.js kiểm tra lại khi đọc (petPhotoOk) nên mọi trang vẽ ảnh bằng petPic() thấy ngay.
  const picDlg = $('#pp-pic');
  let picDraft = '';
  function paintPicDraft() {
    // Không truyền id: petPic sẽ không lấy ảnh đã lưu của bé khi bản nháp đang là "bỏ ảnh"
    $('#pic-preview').innerHTML = petPic({ name: pet.name, bg: pet.bg, photo: picDraft }, 'pic-now__img');
    $('#pic-clear').hidden = !picDraft;
    $('#pic-up-text').textContent = picDraft ? 'Tải ảnh khác' : 'Tải ảnh lên';
    $$('#pic-grid input').forEach((i) => { i.checked = PET_STOCK.some((s) => s.id === i.value && s.src === picDraft); });
  }
  $('#pp-photo').addEventListener('click', () => {
    if (!picDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp đổi ảnh.'); return; }
    picDraft = pet.photo || '';
    $('#pp-pic-title').textContent = `Ảnh của ${pet.name}`;
    const stock = PET_STOCK.slice().sort((a, b) => (b.species === pet.species) - (a.species === pet.species));
    $('#pic-grid').innerHTML = stock.map((s) => `
      <label class="pic-opt" title="${esc(s.label)}"><input type="radio" name="stock" value="${s.id}" class="visually-hidden"><img src="${s.src}" alt="${esc(s.label)}" width="320" height="320" loading="lazy"></label>`).join('');
    paintPicDraft();
    picDlg.showModal();
    $('#pic-file').focus();
  });
  picDlg.addEventListener('click', (e) => { if (e.target === picDlg || e.target.closest('[data-close]')) picDlg.close(); });
  $('#pic-grid').addEventListener('change', (e) => {
    const s = PET_STOCK.find((x) => x.id === e.target.value);
    if (s) { picDraft = s.src; paintPicDraft(); }
  });
  $('#pic-file').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { showToast('Chọn ảnh JPG, PNG hoặc WebP.'); e.target.value = ''; return; }
    if (f.size > 15 * 1024 * 1024) { showToast('Ảnh lớn hơn 15 MB, bạn chọn ảnh nhỏ hơn.'); e.target.value = ''; return; }
    $('#pic-up-text').textContent = 'Đang xử lý ảnh…';
    squareJpeg(f, 320).then((url) => { picDraft = url; paintPicDraft(); })
      .catch(() => { showToast('Không đọc được ảnh này, bạn thử ảnh khác.'); paintPicDraft(); })
      .finally(() => { e.target.value = ''; });
  });
  $('#pic-clear').addEventListener('click', () => { picDraft = ''; paintPicDraft(); $('#pic-file').focus(); });
  $('#pp-pic-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (picDraft === (pet.photo || '')) { picDlg.close(); $('#pp-photo').focus(); showToast('Chưa có thay đổi nào.'); return; }
    if (picDraft && !petPhotoOk(picDraft)) { showToast('Ảnh này quá lớn, bạn thử ảnh khác.'); return; }
    savePetEdit(pet.id, { photo: picDraft });
    if ((readObj(PET_EDITS_KEY)[pet.id] || {}).photo !== picDraft) { showToast('Bộ nhớ trình duyệt đã đầy, chưa lưu được ảnh.'); return; }
    applyPetEdit(pet, { photo: picDraft });
    addLog(picDraft ? 'Đổi ảnh đại diện' : 'Bỏ ảnh đại diện');
    saveRec();
    picDlg.close();
    paintList();
    paintPet();
    $('#pp-photo').focus();
    showToast(picDraft ? `Đã đổi ảnh của ${pet.name}.` : `Đã bỏ ảnh của ${pet.name}.`);
  });

  // 4j. Hộp "Thêm vào sổ sức khỏe": 4 loại chung 1 form. Tiêm chủng → rec.vaccines (như trước) · khám / thuốc / xét nghiệm → care.health
  const REC_FORM = {
    tiem: { title: 'Thêm mũi tiêm / tẩy giun', name: 'Loại mũi', ph: 'VD: Vắc xin dại, Tẩy giun', date: 'Ngày thực hiện', next: 'Hạn nhắc lại' },
    kham: { title: 'Thêm lần khám', name: 'Lý do khám', ph: 'VD: Khám tổng quát, khám da', date: 'Ngày khám', note: 'Kết luận, chỉ định' },
    thuoc: { title: 'Thêm thuốc đang / đã dùng', name: 'Tên thuốc', ph: 'VD: Thuốc nhỏ tai', date: 'Ngày bắt đầu', next: 'Ngày kết thúc', note: 'Ghi chú' },
    'xet-nghiem': { title: 'Thêm kết quả xét nghiệm', name: 'Tên xét nghiệm', ph: 'VD: Xét nghiệm máu tổng quát', date: 'Ngày xét nghiệm', note: 'Kết quả' }
  };
  const recDlg = $('#pp-rec');
  const RF = $('#pp-rec-form').elements;
  let recTodo = null;   // mở từ nút "Ghi lại" của việc nào → ghi xong tick xong việc đó
  const recType = () => RF.type.value;
  const REC = dialogForm($('#pp-rec-form'), 'pr', {
    name: () => (RF.name.value.trim() ? '' : `Nhập ${REC_FORM[recType()].name.toLowerCase()}.`),
    date: () => {
      const v = RF.date.value;
      if (!v) return `Chọn ${REC_FORM[recType()].date.toLowerCase()}.`;
      if (v > today()) return recType() === 'tiem' ? 'Ngày thực hiện không được sau hôm nay. Lịch sắp tới ghi ở ô Hạn nhắc lại.' : 'Ngày không được sau hôm nay. Việc sắp tới hãy tạo nhắc nhở.';
      return '';
    },
    next: () => {
      const t = recType();
      if (!RF.next.value || !RF.date.value || (t !== 'tiem' && t !== 'thuoc')) return '';
      if (t === 'tiem' && RF.next.value <= RF.date.value) return 'Hạn nhắc lại phải sau ngày thực hiện.';
      if (t === 'thuoc' && RF.next.value < RF.date.value) return 'Ngày kết thúc không được trước ngày bắt đầu.';
      return '';
    }
  });
  function setRecType(t) {
    const f = REC_FORM[t];
    $('#pp-rec-title').textContent = `${f.title} · ${pet.name}`;
    $$('[data-rec-for]', recDlg).forEach((el) => { el.hidden = !el.dataset.recFor.split(' ').includes(t); });
    ['name', 'date', 'next', 'note'].forEach((k) => { const el = $(`[data-rec-label="${k}"]`, recDlg); if (el && f[k]) el.textContent = f[k]; });
    RF.name.placeholder = f.ph;
    if (t === 'tiem') RF.name.setAttribute('list', 'vac-kinds'); else RF.name.removeAttribute('list');
    REC.clear();
  }
  $('#pp-rec-form').addEventListener('change', (e) => { if (e.target.name === 'type') setRecType(e.target.value); });
  function openRec(type = hbFilter === 'all' ? 'tiem' : hbFilter, name = '', todoId = null) {
    if (!recDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp thêm bản ghi.'); return; }
    recTodo = todoId;
    $('#pp-rec-form').reset();
    RF.type.value = type;
    setRecType(type);
    RF.name.value = name;
    RF.date.value = today();
    RF.date.max = today();
    recDlg.showModal();
    (name ? RF.date : RF.name).focus();
  }
  $('#hb-add').addEventListener('click', () => openRec());
  $('#pp-rec-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!REC.ok()) return;
    const t = recType();
    const name = RF.name.value.trim();
    if (t === 'tiem') {
      rec.vaccines.unshift({ id: 'v' + Date.now().toString(36), name, date: RF.date.value, next: RF.next.value, place: RF.place.value.trim() });
      if (recTodo) rec.done[recTodo] = true;
    } else {
      const h = { id: careId('h'), type: t, title: name, date: RF.date.value, note: RF.note.value.trim() };
      if (t === 'thuoc') Object.assign(h, { end: RF.next.value, dose: RF.dose.value.trim() });
      else h.place = RF.place.value.trim();
      care.health.unshift(h);
      if (!saveCare()) { care.health.shift(); showToast('Trình duyệt không cho lưu thêm. Bạn thử xóa bớt dữ liệu cũ.'); return; }
    }
    addLog(`Thêm vào sổ sức khỏe (${HEALTH_TYPES[t].label.toLowerCase()}): ${name} (${vnDate(RF.date.value)})`);
    saveRec();
    recDlg.close();
    if (hbFilter !== 'all' && hbFilter !== t) hbFilter = t;   // đang lọc loại khác → chuyển sang loại vừa thêm để thấy ngay
    paintHealth(); paintOverview(); paintHead(); paintLog();
    $('#hb-add').focus();
    showToast(`Đã ghi "${name}" vào sổ sức khỏe của ${pet.name}.`);
  });
  $('#hb-list').addEventListener('click', (e) => {
    const bv = e.target.closest('[data-del-vac]');
    const bh = e.target.closest('[data-del-hb]');
    const repaint = () => { saveRec(); paintHealth(); paintOverview(); paintHead(); paintLog(); $('#hb-add').focus(); };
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

  // 4l. Nhắc nhở (chủ nuôi tự tạo): hiện ở Việc sắp tới (Tổng quan) + Lịch chăm sóc sắp tới (Sổ sức khỏe)
  // Bản demo chỉ hiện trong trang; gửi SMS / Email / thông báo app thật cần backend (theo công tắc "Nhắc lịch qua").
  const remDlg = $('#pp-remind');
  const MF = $('#pp-remind-form').elements;
  let remEditing = null;   // null = tạo mới
  const REM = dialogForm($('#pp-remind-form'), 'pm', {
    at: () => {
      if (!ISO_MIN.test(MF.at.value)) return 'Chọn ngày và giờ nhắc.';
      const unchanged = remEditing && remEditing.at === MF.at.value;   // sửa nhắc nhở đã quá hạn mà không đổi giờ: vẫn cho lưu
      if (!unchanged && MF.at.value < careNow()) return 'Thời gian nhắc phải sau bây giờ.';
      return '';
    },
    title: () => (MF.title.value.trim() ? '' : 'Nhập việc cần nhắc, VD: Cho uống thuốc.')
  });
  const CHANNEL = { sms: 'SMS', email: 'Email', app: 'Thông báo trong app' };
  // day = 'yyyy-mm-dd' (từ Lịch chăm sóc): nhắc nhở mới đặt sẵn 9:00 ngày đó (hôm nay thì 1 giờ nữa)
  function openRemind(id = null, day = '') {
    if (!remDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp tạo nhắc nhở.'); return; }
    remEditing = id ? care.reminders.find((r) => r.id === id) || null : null;
    $('#pp-remind-form').reset();
    $('#pp-remind-title').textContent = remEditing ? 'Sửa nhắc nhở' : `Tạo nhắc nhở cho ${pet.name}`;
    $('#pm-submit').textContent = remEditing ? 'Lưu thay đổi' : 'Tạo nhắc nhở';
    $('#pm-delete').hidden = !remEditing;
    const soon = new Date(Date.now() + 36e5);   // mặc định: 1 giờ nữa, tròn phút
    MF.at.value = remEditing ? remEditing.at : (day && day > today() ? `${day}T09:00` : careNow(soon));
    MF.at.min = careNow();
    MF.title.value = remEditing ? remEditing.title : '';
    MF.note.value = remEditing ? remEditing.note : '';
    const ch = rec.remind || sample().remind;
    const on = Object.keys(CHANNEL).filter((k) => ch[k]).map((k) => CHANNEL[k]);
    $('#pm-channels').innerHTML = (on.length
      ? `Hiện trong Việc sắp tới và Sổ sức khỏe, nhắc qua <strong>${on.join(', ')}</strong>.`
      : 'Bạn đang tắt mọi cách nhắc: nhắc nhở chỉ hiện trong Việc sắp tới và Sổ sức khỏe.')
      + ' <button type="button" class="btn-link" data-goto-docs>Đổi cách nhắc</button>';
    REM.clear();
    remDlg.showModal();
    MF.title.focus();
  }
  $$('[data-remind-new]').forEach((b) => b.addEventListener('click', () => openRemind()));
  // pet-profile.html?pet=…&nhac=yyyy-mm-dd (nút "+ Nhắc nhở ngày này" ở Lịch chăm sóc) → mở hộp tạo nhắc nhở cho ngày đó, rồi bỏ ?nhac khỏi link
  const askDay = new URLSearchParams(location.search).get('nhac');
  if (ISO_DAY.test(askDay || '') && askDay >= today()) {
    setTimeout(() => openRemind(null, askDay));
    try { history.replaceState(null, '', `?pet=${pet.id}`); } catch (e) { /* file:// có trình duyệt chặn: bỏ qua */ }
  }
  $('#pm-channels').addEventListener('click', (e) => {
    if (!e.target.closest('[data-goto-docs]')) return;
    remDlg.close();
    selectTab($('#t-docs'));
    $('[data-remind]').focus();
  });
  $('#pp-remind-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!REM.ok()) return;
    const data = { at: MF.at.value, title: MF.title.value.trim(), note: MF.note.value.trim() };
    if (remEditing) Object.assign(remEditing, data, { done: remEditing.at === data.at ? remEditing.done : false });
    else care.reminders.push(Object.assign({ id: careId('r'), done: false }, data));
    saveCare();
    addLog(`${remEditing ? 'Sửa' : 'Tạo'} nhắc nhở: ${data.title} (${careStamp(data.at)})`);
    saveRec();
    remDlg.close();
    paintOverview(); paintUpcoming(); paintLog();
    showToast(remEditing ? 'Đã lưu nhắc nhở.' : `Đã tạo nhắc nhở lúc ${careStamp(data.at)}.`);
  });
  $('#pm-delete').addEventListener('click', () => {
    if (!remEditing) return;
    const r = remEditing;
    const at = care.reminders.indexOf(r);
    const repaint = () => { saveCare(); saveRec(); paintOverview(); paintUpcoming(); paintLog(); };
    care.reminders = care.reminders.filter((x) => x !== r);
    addLog(`Xóa nhắc nhở: ${r.title}`);
    remDlg.close();
    repaint();
    undoToast(`Đã xóa nhắc nhở "${r.title}".`, () => {
      putBack(care.reminders, r, at);
      addLog(`Khôi phục nhắc nhở: ${r.title}`);
      repaint();
      showToast(`Đã khôi phục nhắc nhở "${r.title}".`);
    });
  });

  // 4m. Nhật ký: bài tự viết (sửa / xóa được) + bài mẫu, mới nhất ở trên. Ảnh cắt vuông 520 × 520 JPEG, lưu cùng bài.
  function paintDiary() {
    $('#h-diary').textContent = `Nhật ký của ${pet.name}`;
    const own = care.diary.map((d) => Object.assign({ own: true }, d));
    const list = own.concat(careSample(pet.id).diary).sort((a, b) => b.at.localeCompare(a.at));
    $('#diary-list').innerHTML = list.length ? list.map((d) => `
      <li class="diary-item${d.photo ? ' has-photo' : ''}">
        ${d.photo ? `<img class="diary-item__photo" src="${d.photo}" alt="Ảnh trong nhật ký: ${esc(d.title)}" width="520" height="520" loading="lazy">` : ''}
        <div class="diary-item__body">
          <div class="diary-item__head">
            <time datetime="${esc(d.at)}">${careStamp(d.at)}</time>
            ${d.own ? `<button type="button" class="btn-link" data-diary-edit="${esc(d.id)}" aria-label="Sửa bài: ${esc(d.title)}">Sửa</button>` : ''}
          </div>
          <h3>${esc(d.title)}</h3>
          ${d.body ? `<p>${esc(d.body)}</p>` : ''}
        </div>
      </li>`).join('') : `<li class="pp-empty">Chưa có bài nhật ký nào. Ghi lại khoảnh khắc đầu tiên của ${esc(pet.name)}: <button type="button" class="btn-link" data-proxy="#diary-add">+ Viết nhật ký</button></li>`;
  }
  const diaryDlg = $('#pp-diary');
  const DF = $('#pp-diary-form').elements;
  let diaryEditing = null;
  let diaryPhoto = '';   // dataURL ảnh đang chọn trong hộp
  const DIARY = dialogForm($('#pp-diary-form'), 'pd', {
    at: () => {
      if (!ISO_MIN.test(DF.at.value)) return 'Chọn ngày và giờ.';
      if (DF.at.value > careNow()) return 'Nhật ký ghi lại việc đã xảy ra: chọn thời gian trước bây giờ.';
      return '';
    },
    title: () => (DF.title.value.trim() ? '' : 'Nhập tiêu đề, VD: Đi dạo công viên.')
  });
  function showDiaryPhoto() {
    const thumb = $('#pd-thumb');
    thumb.innerHTML = diaryPhoto ? `<img src="${diaryPhoto}" alt="">` : '<svg class="icon" aria-hidden="true"><use href="#i-paw"/></svg>';
    $('#pd-photo-text').textContent = diaryPhoto ? 'Đổi ảnh khác' : 'Thêm ảnh';
    $('#pd-photo-del').hidden = !diaryPhoto;
  }
  function openDiary(id = null) {
    if (!diaryDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp viết nhật ký.'); return; }
    diaryEditing = id ? care.diary.find((d) => d.id === id) || null : null;
    $('#pp-diary-form').reset();
    $('#pp-diary-title').textContent = diaryEditing ? 'Sửa nhật ký' : `Viết nhật ký cho ${pet.name}`;
    $('#pd-delete').hidden = !diaryEditing;
    DF.at.value = diaryEditing ? diaryEditing.at : careNow();
    DF.at.max = careNow();
    DF.title.value = diaryEditing ? diaryEditing.title : '';
    DF.body.value = diaryEditing ? diaryEditing.body : '';
    diaryPhoto = diaryEditing ? diaryEditing.photo || '' : '';
    showDiaryPhoto();
    DIARY.clear();
    diaryDlg.showModal();
    DF.title.focus();
  }
  DF.photo.addEventListener('change', () => {
    const f = DF.photo.files[0];
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { showToast('Chọn ảnh JPG, PNG hoặc WebP.'); DF.photo.value = ''; return; }
    if (f.size > 15 * 1024 * 1024) { showToast('Ảnh lớn hơn 15 MB, bạn chọn ảnh nhỏ hơn.'); DF.photo.value = ''; return; }
    $('#pd-photo-text').textContent = 'Đang xử lý ảnh…';
    squareJpeg(f).then((url) => { diaryPhoto = url; showDiaryPhoto(); })
      .catch(() => { showToast('Không đọc được ảnh này, bạn thử ảnh khác.'); showDiaryPhoto(); })
      .finally(() => { DF.photo.value = ''; });
  });
  $('#pd-photo-del').addEventListener('click', () => { diaryPhoto = ''; showDiaryPhoto(); DF.photo.focus(); });
  $('#diary-add').addEventListener('click', () => openDiary());
  $('#diary-list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-diary-edit]');
    if (b) openDiary(b.dataset.diaryEdit);
  });
  $('#pp-diary-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!DIARY.ok()) return;
    const data = { at: DF.at.value, title: DF.title.value.trim(), body: DF.body.value.trim(), photo: diaryPhoto };
    const before = care.diary.slice();
    if (diaryEditing) care.diary = care.diary.map((d) => (d === diaryEditing ? Object.assign({}, d, data) : d));
    else care.diary.push(Object.assign({ id: careId('d') }, data));
    if (!saveCare()) {   // thường do ảnh: bộ nhớ trình duyệt (~5 MB) đã đầy
      care.diary = before;
      showToast(data.photo ? 'Bộ nhớ trình duyệt đã đầy, chưa lưu được ảnh. Bạn thử bỏ ảnh hoặc xóa bớt bài cũ.' : 'Trình duyệt không cho lưu. Bạn thử xóa bớt bài cũ.');
      return;
    }
    addLog(`${diaryEditing ? 'Sửa' : 'Viết'} nhật ký: ${data.title}`);
    saveRec();
    diaryDlg.close();
    paintDiary(); paintLog();
    $('#diary-add').focus();
    showToast(diaryEditing ? 'Đã lưu bài nhật ký.' : 'Đã thêm vào nhật ký.');
  });
  $('#pd-delete').addEventListener('click', () => {
    if (!diaryEditing) return;
    const d = diaryEditing;
    const at = care.diary.indexOf(d);
    const repaint = () => { saveCare(); saveRec(); paintDiary(); paintLog(); $('#diary-add').focus(); };
    care.diary = care.diary.filter((x) => x !== d);
    addLog(`Xóa nhật ký: ${d.title}`);
    diaryDlg.close();
    repaint();
    undoToast(`Đã xóa bài "${d.title}".`, () => {
      putBack(care.diary, d, at);
      addLog(`Khôi phục nhật ký: ${d.title}`);
      repaint();
      showToast(`Đã khôi phục bài "${d.title}".`);
    });
  });

  // 4n. Thẻ PetID: mặt trước = thông tin công khai, mặt sau = mã QR mở trang Tra cứu PetID (petid-lookup.html?code=…)
  // Mã QR tạo trên trình duyệt bằng qrcode-generator (CDN). Không tải được thư viện → mặt sau chỉ hiện mã chữ.
  // QR luôn màu tối trên nền trắng (cả chế độ Tối) để máy quét đọc được.
  const cardDlg = $('#pp-petcard');
  const lookupUrl = () => new URL(`petid-lookup.html?code=${encodeURIComponent(pet.petId)}`, location.href).href;
  function makeQr(text) {
    if (typeof qrcode !== 'function') return null;
    try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q; } catch (e) { return null; }
  }
  function qrSvg(q) {
    const n = q.getModuleCount();
    const size = n + 8;   // 4 ô viền trắng mỗi bên (chuẩn QR)
    let d = '';
    for (let r = 0; r < n; r += 1) for (let c = 0; c < n; c += 1) if (q.isDark(r, c)) d += `M${c + 4} ${r + 4}h1v1h-1z`;
    return `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="Mã QR tra cứu PetID của ${esc(pet.name)}"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#0E2E5C"/></svg>`;
  }
  function setFlip(back) {
    $('#petcard').classList.toggle('is-flipped', back);
    $('#petcard-front').inert = back;
    $('#petcard-back').inert = !back;
    $('#petcard-front').setAttribute('aria-hidden', String(back));
    $('#petcard-back').setAttribute('aria-hidden', String(!back));
    const btn = $('#petcard-flip');
    btn.setAttribute('aria-pressed', String(back));
    btn.textContent = back ? 'Mặt trước' : 'Mặt sau';
  }
  function openCard() {
    if (!cardDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp xem thẻ.'); return; }
    const born = pet.birth ? vnDate(pet.birth) : pet.ageMonths == null ? 'Chưa rõ' : `${esc(pet.age)} (ước tính)`;
    $('#pp-petcard-title').textContent = `Thẻ PetID · ${pet.name}`;
    $('#petcard-front').innerHTML = `
      <div class="petcard__top"><span class="petcard__brand"><svg class="icon icon--sm" aria-hidden="true"><use href="#i-paw"/></svg>MyPet</span><span class="petcard__kind">Thẻ định danh</span></div>
      <div class="petcard__main">
        ${petPic(pet, 'petcard__photo')}
        <div class="petcard__info">
          <strong class="petcard__name">${esc(pet.name)}</strong>
          <dl>
            <div><dt>Giới tính</dt><dd>${esc(pet.sex)}</dd></div>
            <div><dt>Ngày sinh</dt><dd>${born}</dd></div>
            <div class="petcard__wide"><dt>Giống / loài</dt><dd>${esc(pet.breed)} · ${esc(pet.speciesLabel)}</dd></div>
          </dl>
        </div>
      </div>
      <div class="petcard__foot"><span><span class="petcard__label">Mã PetID</span><code>${esc(pet.petId)}</code></span><span class="petcard__status">✓ Đã kích hoạt</span></div>`;
    const q = makeQr(lookupUrl());
    $('#petcard-back').innerHTML = `
      <div class="petcard__qr">${q ? qrSvg(q) : '<span class="petcard__noqr">Không tải được thư viện tạo mã QR. Kiểm tra kết nối mạng rồi mở lại.</span>'}</div>
      <div class="petcard__scan">
        <strong>Quét để xem thông tin của ${esc(pet.name)}</strong>
        <span>Người nhặt được bé quét mã bằng camera điện thoại, hoặc nhập mã tại trang Tra cứu PetID.</span>
        <span class="petcard__label">Mã PetID</span><code>${esc(pet.petId)}</code>
      </div>`;
    $('#petcard-png').disabled = !q;
    setFlip(false);
    cardDlg.showModal();
    $('#petcard-flip').focus();
  }
  $('#pp-card-open').addEventListener('click', openCard);
  $('[data-card-open]').addEventListener('click', openCard);
  $('#petcard-flip').addEventListener('click', () => setFlip(!$('#petcard').classList.contains('is-flipped')));
  $('#petcard-link').addEventListener('click', () => copyText(lookupUrl(), 'Đã sao chép link tra cứu PetID.'));
  $('#petcard-png').addEventListener('click', () => {
    const q = makeQr(lookupUrl());
    if (!q) return;
    const n = q.getModuleCount();
    const cell = 12;
    const c = document.createElement('canvas');
    c.width = c.height = (n + 8) * cell;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#0E2E5C';
    for (let r = 0; r < n; r += 1) for (let k = 0; k < n; k += 1) if (q.isDark(r, k)) g.fillRect((k + 4) * cell, (r + 4) * cell, cell, cell);
    const a = document.createElement('a');
    a.download = `PetID-${pet.name}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
    showToast('Đã tải mã QR. In ra và gắn lên vòng cổ của bé.');
  });

  // 4k. Chia sẻ hồ sơ với bác sĩ + menu "Thêm" (Chuyển chủ / tặng, Đăng tin cho nuôi)
  function setShare(open) {
    $('#share-box').hidden = !open;
    $('#share-toggle').setAttribute('aria-expanded', String(open));
  }
  $('#share-toggle').addEventListener('click', () => {   // nằm trong menu "Thêm": đóng menu, mở hộp chia sẻ ngay dưới phần đầu
    const open = $('#share-box').hidden;
    setMenu(false);
    setShare(open);
    (open ? $('#share-copy') : moreBtn).focus();
  });
  $('#share-copy').addEventListener('click', () => {
    // BACKEND: POST /api/pets/{id}/share → link có hạn 24 giờ
    copyText(`${location.origin}${location.pathname}?share=${Math.random().toString(36).slice(2, 10)}`, `Đã sao chép link xem hồ sơ của ${pet.name} (24 giờ).`);
  });
  const moreBtn = $('#pp-more-btn');
  const moreMenu = $('#pp-more-menu');
  function setMenu(open) {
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

  // 4l. Xóa hồ sơ bé (menu "Thêm"). Xóa cả dữ liệu riêng của bé, không hoàn tác được → hỏi lại trước (askConfirm).
  // Chưa cho xóa khi bé còn việc dở liên quan tới người khác (báo rõ phải làm gì trước), hoặc khi là bé duy nhất
  // (Lịch chăm sóc, Chi phí, Đặt lịch… cần ít nhất 1 bé). Bé mẫu chỉ bị ẩn (PetsDeleted ở data.js).
  function petBlockers(p) {
    const out = [];
    if (readList('mypet_adopt_my_posts').some((x) => x && x.fromPet === p.id)) {
      out.push('Tin cho nuôi đang đăng: bấm "Gỡ tin" ở trang tin (mục Nhận nuôi).');
    }
    // Tin báo mất cũ chưa lưu id bé (fromPet) → so theo tên
    const lost = readObj('mypet_lost_mine').posts;
    if (Array.isArray(lost) && lost.some((x) => x && x.kind === 'lost' && x.status === 'lost' && (x.fromPet ? x.fromPet === p.id : x.name === p.name))) {
      out.push('Tin báo mất chưa đóng: bấm "Đã tìm thấy bé" hoặc "Gỡ tin" ở trang tin (mục Thất lạc).');
    }
    if (readList('mypet_transfers').some((t) => t && t.pet === p.id)) {
      out.push('Yêu cầu chuyển chủ đang chờ: bấm "Hủy yêu cầu" ở trang Chuyển chủ.');
    }
    // Lịch hẹn cũ chưa lưu id bé (petId) → so theo chữ "Tên bé · …"
    const d = today();
    if (readList('mypet_appointments').some((a) => a && ['cho-xac-nhan', 'da-xac-nhan'].includes(a.status) && a.date >= d
      && (a.petId ? a.petId === p.id : typeof a.pet === 'string' && a.pet.startsWith(`${p.name} · `)))) {
      out.push('Lịch hẹn thú y sắp tới: bấm "Hủy lịch" ở Tài khoản › Lịch hẹn thú y.');
    }
    return out;
  }
  // Dữ liệu riêng của bé lưu theo id. Tin, đơn, lịch hẹn đã được chặn ở trên nên không cần xóa ở đây.
  function wipePetData(id) {
    [PET_REC_KEY, CARE_KEY, PET_EDITS_KEY].forEach((key) => {
      const all = readObj(key);
      if (id in all) { delete all[id]; writeJSON(key, all); }
    });
    const ex = readObj(EXPENSE_KEY);
    if (Array.isArray(ex.items)) { ex.items = ex.items.filter((x) => !x || x.pet !== id); writeJSON(EXPENSE_KEY, ex); }
    writeJSON(PET_ORDER_KEY, readList(PET_ORDER_KEY).filter((x) => x !== id));
    const members = readList('mypet_members');   // quyền của từng thành viên theo bé (account.js mục 9)
    if (members.length) {
      members.forEach((m) => { if (m && m.perms && typeof m.perms === 'object') delete m.perms[id]; });
      writeJSON('mypet_members', members);
    }
    if (lastPet() === id) { try { localStorage.removeItem(LAST_PET_KEY); } catch (e) { /* bỏ qua */ } }
  }
  $('#pp-delete').addEventListener('click', () => {
    setMenu(false);
    const p = pet;
    if (ACCOUNT_PETS.length < 2) {
      askConfirm(`${p.name} là bé duy nhất trong tài khoản nên chưa xóa được.`, { ok: 'Đã hiểu', cancel: null }).then(() => moreBtn.focus());
      return;
    }
    const block = petBlockers(p);
    if (block.length) {
      askConfirm(`Chưa xóa được hồ sơ ${p.name}. Bạn xử lý xong những việc sau rồi xóa lại:\n• ${block.join('\n• ')}`, { ok: 'Đã hiểu', cancel: null }).then(() => moreBtn.focus());
      return;
    }
    askConfirm(`Xóa hồ sơ ${p.name}?\nSổ sức khỏe, nhật ký, nhắc nhở, giấy tờ và chi phí của bé cũng bị xóa. Người quét mã QR PetID của bé sẽ không thấy hồ sơ nữa. Không hoàn tác được.`,
      { ok: 'Xóa hồ sơ', cancel: 'Giữ lại', danger: true }).then((ok) => {
      if (!ok) { moreBtn.focus(); return; }
      if (!PetsDeleted.add(p.id)) { showToast('Chưa xóa được: trình duyệt không cho lưu.'); return; }
      wipePetData(p.id);
      ACCOUNT_PETS.splice(ACCOUNT_PETS.indexOf(p), 1);
      const next = ACCOUNT_PETS[0];
      try { history.replaceState(null, '', `?pet=${next.id}`); } catch (err) { /* file:// có trình duyệt chặn: bỏ qua */ }
      selectPet(next.id);
      paintList();
      $('#pp-name').focus();
      showToast(`Đã xóa hồ sơ ${p.name}.`);
    });
  });

  paintList();
  paintPet();
}

/* ---------- Ô chọn giống (combobox có tìm kiếm) ----------
   Ô nhập role="combobox" + danh sách role="listbox" (mẫu ARIA "editable combobox with list autocomplete").
   Gõ để lọc (không cần dấu: "phoc soc" → Phốc sóc, tìm cả tên gọi khác "pomeranian"); ↓ ↑ chọn, Enter lấy, Esc đóng.
   Vẫn gõ được giống không có trong danh sách (giá trị ô = tên giống lưu vào hồ sơ).
   speciesOf() trả về mã loài đang chọn ('cho', 'meo'…). Danh sách: BREEDS + BREED_EXTRA ở breed-data.js. */
function breedPicker(input, speciesOf) {
  const box = input.closest('.bp');
  const list = $('[role="listbox"]', box);
  let shown = [];   // các lựa chọn đang hiện, đúng thứ tự trên màn hình
  let active = -1;

  const optionsFor = (sp) => (BREEDS[sp] || []).concat(BREED_EXTRA.map((b) => [b[0], b[1], b[2], null]));
  function render(query) {
    const q = foldText(query);
    const all = optionsFor(speciesOf());
    const hit = q ? all.filter(([name, , alias]) => foldText(name).includes(q) || foldText(alias || '').includes(q)) : all;
    const groups = q
      ? [['Kết quả', hit]]
      : [['Phổ biến ở Việt Nam', hit.filter((b) => b[3] === true)],
        ['Giống khác (A–Z)', hit.filter((b) => b[3] === false).sort((a, b) => a[0].localeCompare(b[0], 'vi'))],
        ['Không rõ giống', hit.filter((b) => b[3] === null)]];
    shown = [];
    list.innerHTML = groups.filter((g) => g[1].length).map(([label, items], gi) => `
      <div role="group" aria-labelledby="${list.id}-g${gi}"><div class="bp__group" id="${list.id}-g${gi}">${label}</div>${items.map(([name, note]) => {
        const i = shown.push(name) - 1;
        return `<div class="bp__opt" role="option" id="${list.id}-o${i}" data-i="${i}" aria-selected="${foldText(name) === foldText(input.value)}"><span>${esc(name)}</span><em>${esc(note)}</em></div>`;
      }).join('')}</div>`).join('') ||
      `<p class="bp__none">Không có "${esc(query.trim())}" trong danh sách. Cứ để nguyên, hồ sơ sẽ ghi đúng tên bạn gõ.</p>`;
    setActive(-1);
  }
  function setActive(i) {
    active = i;
    $$('.bp__opt', list).forEach((o) => o.classList.toggle('is-active', Number(o.dataset.i) === i));
    if (i < 0) { input.removeAttribute('aria-activedescendant'); return; }
    input.setAttribute('aria-activedescendant', `${list.id}-o${i}`);
    $(`#${list.id}-o${i}`).scrollIntoView({ block: 'nearest' });
  }
  function open(query = input.value) {
    if (!BREEDS[speciesOf()]) return;
    render(query);
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }
  function close() {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    setActive(-1);
  }
  function pick(i) {
    input.value = shown[i];
    close();
    input.dispatchEvent(new Event('input', { bubbles: true }));   // cập nhật ô xem trước
  }

  input.addEventListener('input', (e) => { if (e.isTrusted) open(); });
  input.addEventListener('click', () => { if (list.hidden) open(''); });
  input.addEventListener('keydown', (e) => {
    const isOpen = !list.hidden;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) { open(e.altKey ? '' : input.value); if (e.altKey) return; }
      if (!shown.length) return;
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive(active < 0 ? (step > 0 ? 0 : shown.length - 1) : (active + step + shown.length) % shown.length);
    } else if (e.key === 'Enter' && isOpen) {
      e.preventDefault();   // không gửi form
      if (active >= 0) pick(active); else close();
    } else if (e.key === 'Escape') {
      if (isOpen) { e.preventDefault(); close(); } else if (input.value) { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); }
    } else if (e.key === 'Tab' && isOpen) {
      close();
    }
  });
  $('[data-bp-toggle]', box).addEventListener('click', () => {
    if (list.hidden) { open(''); input.focus(); } else close();
  });
  list.addEventListener('mousedown', (e) => e.preventDefault());   // bấm chọn / bấm mũi tên không làm ô nhập mất focus (blur sẽ đóng danh sách)
  $('[data-bp-toggle]', box).addEventListener('mousedown', (e) => e.preventDefault());
  list.addEventListener('click', (e) => {
    const o = e.target.closest('.bp__opt');
    if (o) pick(Number(o.dataset.i));
  });
  list.addEventListener('mousemove', (e) => {
    const o = e.target.closest('.bp__opt');
    if (o && Number(o.dataset.i) !== active) setActive(Number(o.dataset.i));
  });
  input.addEventListener('blur', close);

  // Đổi loài: giống đang chọn từ danh sách loài cũ không còn đúng → xóa
  let lastSp = speciesOf();
  return function speciesChanged() {
    const sp = speciesOf();
    if (sp === lastSp) return;
    const old = optionsFor(lastSp).some((b) => foldText(b[0]) === foldText(input.value));
    const keep = BREED_EXTRA.some((b) => foldText(b[0]) === foldText(input.value));
    if (old && !keep) input.value = '';
    lastSp = sp;
    close();
  };
}

/* ---------- 5. TRANG TẠO HỒ SƠ (2 bước: Thông tin → Sức khỏe & PetID) ----------
   Mọi bé đều có PetID: mã được cấp ngay khi tạo hồ sơ, không có lựa chọn "Để sau". */
if ($('[data-profile="add"]')) {
  const form = $('#pet-form');
  const steps = $$('.rstep', form);
  let current = 0;

  // Thẻ chọn loài: vẽ từ PET_SPECIES (data.js, bảng loài duy nhất: nhãn, màu nền, gợi ý ô Giống, loài phải hỏi tên). Mặc định Mèo.
  $('#sp-grid').innerHTML = PET_SPECIES.map((s) => `<label class="sp-card"><input type="radio" name="species" value="${s.id}"${s.id === 'meo' ? ' checked' : ''}>`
    + `<span class="sp-card__dot" style="background:${s.bg}">${s.img ? `<img src="${esc(s.img)}" alt="" loading="lazy" onerror="this.replaceWith(${esc(JSON.stringify(s.dot))})">` : esc(s.dot)}</span>${esc(s.label)}</label>`).join('');
  const spOf = () => petSpecies($('input[name="species"]:checked').value);

  // Chủ nuôi = tài khoản đang đăng nhập (Account trong layout.js), không hỏi lại trong form.
  // Chưa đăng nhập → khối mời đăng nhập (login.html?next=add-pet.html quay lại đây).
  // Bản thật: GET /api/me; hồ sơ bé gắn với tài khoản khi POST /api/pets.
  if (!Account.loggedIn()) {
    $('#pet-layout').hidden = true;
    $('#pet-gate').hidden = false;
  }
  // Dòng "Chủ nuôi" + khung nhắc thiếu SĐT (chỉ nhắc, không chặn: tài khoản đăng ký bằng email không có số).
  // Vẽ lại khi tab khác lưu mypet_owner (sự kiện storage) hoặc khi quay lại tab này → thêm số ở account.html xong, form không mất.
  function paintOwner() {
    const me = Account.get();
    $('#owner-line').innerHTML = `<span>Chủ nuôi: <strong>${esc(me.ownerName || 'Chưa có tên')}</strong> · ${esc(me.ownerPhone || 'Chưa có số điện thoại')}</span><a href="account.html">Sửa trong Tài khoản</a>`;
    $('#phone-warn').hidden = !!me.ownerPhone;
    $('#place-copy-row').hidden = !(me.ownerProvince || me.ownerWard || me.ownerStreet);
  }
  paintOwner();
  window.addEventListener('storage', (e) => { if (e.key === Account.OWNER || e.key === null) paintOwner(); });
  window.addEventListener('focus', paintOwner);

  function showStep(i) {
    current = i;
    paintSteps(i, { steps, stepper: '#stepper', back: '#btn-back', next: '#btn-next', submit: '#btn-submit' });
    window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
    paint();
  }
  // Luật dữ liệu: PetRules ở data.js (dùng chung với hộp Sửa hồ sơ). Độ dài tối đa đặt ở đây, không ghi trong HTML.
  PetRules.limit({ name: form.petName, breed: form.breed, speciesLabel: form.wildName, color: form.color,
    microchip: form.chip, marks: form.marks, health: form.allergy, placeWard: form.placeWard, placeAddress: form.placeAddress });
  // Nơi đang nuôi: lựa chọn từ VN_PROVINCES + PetRules.PLACE_KINDS (data.js)
  const optionsHTML = (list) => list.map((v) => `<option>${esc(v)}</option>`).join('');
  form.placeProvince.insertAdjacentHTML('beforeend', optionsHTML(VN_PROVINCES));
  form.placeKind.insertAdjacentHTML('beforeend', optionsHTML(PetRules.PLACE_KINDS));
  // "Dùng địa chỉ chủ nuôi": chép tỉnh / phường / địa chỉ từ Tài khoản (mypet_owner). Tỉnh ở Tài khoản là chữ gõ tay
  // ("Thành phố Hà Nội", "ha noi"…) → so không dấu với VN_PROVINCES, không khớp tỉnh nào thì để trống ô tỉnh
  $('#place-copy').addEventListener('click', () => {
    const me = Account.get();
    const typed = foldText(me.ownerProvince || '').replace(/^(thanh pho|tp\.?|tinh)\s+/, '');
    const prov = typed ? VN_PROVINCES.find((p) => foldText(p).replace(/^tp\.\s*/, '') === typed) : '';
    form.placeProvince.value = prov || '';
    form.placeWard.value = (me.ownerWard || '').slice(0, PetRules.MAX.placeWard);
    form.placeAddress.value = (me.ownerStreet || '').slice(0, PetRules.MAX.placeAddress);
    if (!form.placeKind.value) form.placeKind.value = 'Nuôi tại nhà';
    showToast(prov || !me.ownerProvince ? 'Đã điền theo địa chỉ chủ nuôi.' : 'Đã điền phường và địa chỉ. Bạn chọn lại tỉnh / thành phố.');
  });
  form.birth.min = PetRules.BIRTH_MIN;
  form.birth.max = isoDay();
  const vacDates = $$('.vac-row input[type="date"]');
  vacDates.forEach((d) => { d.max = isoDay(); });
  const CHECKS = [[form.weight, (v) => PetRules.msg.weight(v, false)], [form.chip, PetRules.msg.microchip], [form.birth, PetRules.msg.birth]]
    .concat(vacDates.map((d) => [d, PetRules.msg.vacDate]));
  const runChecks = () => CHECKS.forEach(([el, msg]) => el.setCustomValidity(msg(el.value)));

  function stepValid() {
    // Kiểm tra mọi ô trong bước: ô bắt buộc chưa điền, ô sai định dạng (cân nặng, microchip, ngày)
    runChecks();
    const bad = $$('input, select, textarea', steps[current]).find((f) => !f.checkValidity());
    if (!bad) return true;
    const fold = bad.closest('details');
    if (fold) fold.open = true;   // ô sai nằm trong "Thêm thông tin" đang gập → mở ra để thấy ô và lời nhắc
    bad.reportValidity();
    return false;
  }
  $('#btn-next').addEventListener('click', () => {
    if (!stepValid()) return;
    showStep(current + 1);
  });
  $('#btn-back').addEventListener('click', () => showStep(current - 1));

  // Ảnh đại diện: cắt vuông 320 × 320 JPEG (giống ảnh đổi ở trang hồ sơ) → xem trước + lưu cùng hồ sơ
  let avatarData = '';
  let avatarTurn = 0;   // chọn ảnh mới khi ảnh trước chưa xử lý xong → chỉ lấy ảnh chọn sau cùng
  function setAvatar(url) {
    avatarData = url;
    $('#avatar-up').style.backgroundImage = url ? `url("${url}")` : '';
    $('#avatar-up').classList.toggle('has-img', !!url);
    paint();
  }
  $('#avatar-input').addEventListener('change', (e) => {
    const f = e.target.files[0];
    const turn = ++avatarTurn;
    if (!f) { setAvatar(''); return; }
    squareJpeg(f, 320).then((url) => { if (turn === avatarTurn) setAvatar(url); })
      .catch(() => { if (turn !== avatarTurn) return; e.target.value = ''; setAvatar(''); showToast('Không đọc được ảnh này, bạn thử ảnh khác.'); });
  });

  // Nhật ký tiêm: tick mục thì hiện ô ngày
  $$('[data-vac]').forEach((cb) => cb.addEventListener('change', () => {
    const date = cb.closest('.vac-row').querySelector('input[type="date"]');
    date.hidden = !cb.checked;
    if (cb.checked) date.focus();
  }));

  // Giá thẻ đeo QR = giá sản phẩm id 5 ở Petshop (shop-data.js, giá mẫu). Không có dữ liệu shop → không hiện giá.
  const tagItem = typeof shopProduct === 'function' ? shopProduct(5) : null;
  if (tagItem) $('#tag-price').innerHTML = ` · ${esc(money(tagItem.price))} <span class="tag tag--sample">Giá mẫu</span>`;

  // Ô Giống: danh sách theo loài đang chọn
  const breedSpeciesChanged = breedPicker($('#breed-input'), () => $('input[name="species"]:checked').value);

  // Cập nhật giao diện theo lựa chọn + ô xem trước
  function paint() {
    const sp = spOf();
    const wild = !!sp.wild;
    $('#wild-box').hidden = !wild;
    $('#breed-field').hidden = wild;
    $('#breed-input').placeholder = sp.hint;
    breedSpeciesChanged();
    $('#btn-submit').disabled = !form.agree.checked;

    const name = form.petName.value.trim();
    $('#pv-name').textContent = name || 'Chưa đặt tên';
    const breed = wild ? '' : form.breed.value.trim();
    $('#pv-info').textContent = [sp.label, breed, form.gender.value || 'Chưa chọn giới tính'].filter(Boolean).join(' · ');
    $('#pv-img').style.backgroundColor = sp.bg;
    $('#pv-img').style.backgroundImage = avatarData ? `url("${avatarData}")` : '';
    $('#pv-img').textContent = avatarData ? '' : 'Ảnh';
    $('#pv-id').textContent = 'Mã được cấp khi tạo hồ sơ';
    // Hồ sơ hoàn thiện: 8 mục giúp tìm lại bé khi thất lạc hoặc giúp người khám biết về bé
    const items = [
      ['tên', !!name], ['ảnh', !!avatarData],
      [wild ? 'tên loài' : 'giống', !!(wild ? form.wildName.value.trim() : breed)],
      ['giới tính', !!form.gender.value], ['ngày sinh', !!form.birth.value], ['cân nặng', !!PetRules.kg(form.weight.value)],
      ['màu lông hoặc đặc điểm', !!(form.color.value.trim() || form.marks.value.trim())],
      ['tiêm phòng hoặc dị ứng', $$('[data-vac]:checked').length > 0 || !!form.allergy.value.trim()]
    ];
    const miss = items.filter((it) => !it[1]).map((it) => it[0]);
    const pct = Math.round(((items.length - miss.length) / items.length) * 100);
    $('#pv-progress').textContent = `${pct}%`;
    $('#pv-bar').style.width = `${pct}%`;
    $('#pv-miss').textContent = miss.length ? `Còn thiếu: ${miss.join(', ')}.` : 'Đủ thông tin để người khác giúp tìm lại bé.';
  }
  form.addEventListener('input', paint);
  form.addEventListener('change', paint);

  // Tạo hồ sơ: lưu bé (PetsCreated ở data.js → hiện ở pet-profile.html và mọi trang dùng ACCOUNT_PETS, tra cứu được bằng PetID)
  // + mũi tiêm, lần cân đầu vào mypet_pet_records. Lưu không được (bộ nhớ đầy) → báo lỗi, form giữ nguyên.
  const VAC_NAME = { rabies: 'Vắc xin dại', multi: 'Vắc xin phòng nhiều bệnh', worm: 'Tẩy giun', flea: 'Phòng ve, rận' };
  const made = [];   // các bé đã tạo trong lần mở trang này (danh sách ở màn hình xong)
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!stepValid()) return;
    // BACKEND: POST /api/pets (multipart: ảnh + thông tin) → trả về id bé + mã PetID (dạng MP- + 32 ký tự hex). Bản demo tự sinh.
    const hex = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    const sp = spOf();
    const pet = {
      id: `p-${Date.now().toString(36)}${hex.slice(0, 4).toLowerCase()}`,
      name: form.petName.value.trim(),   // ô bắt buộc nên không bao giờ trống ở đây
      animal: sp.id,   // nhóm lọc (species) và màu nền suy ra từ PET_SPECIES khi nạp (data.js)
      speciesLabel: (sp.wild && form.wildName.value.trim()) || sp.label,
      breed: (!sp.wild && form.breed.value.trim()) || 'Chưa rõ',
      sex: form.gender.value || 'Chưa rõ',
      birth: form.birth.value,
      weightKg: PetRules.kg(form.weight.value) || null,   // null = chưa ghi cân nặng
      color: form.color.value.trim(),
      marks: form.marks.value.trim(),
      microchip: PetRules.chip(form.chip.value),
      health: form.allergy.value.trim(),
      placeProvince: form.placeProvince.value,
      placeWard: form.placeWard.value.trim(),
      placeAddress: form.placeAddress.value.trim(),
      placeKind: form.placeKind.value,
      petId: `MP-${hex}`,
      createdAt: new Date().toISOString()
    };
    if (avatarData) pet.photo = avatarData;
    if (!PetsCreated.add(pet)) {
      showToast(avatarData ? 'Chưa tạo được hồ sơ: bộ nhớ trình duyệt đã đầy. Thử bỏ ảnh đại diện rồi tạo lại.' : 'Chưa tạo được hồ sơ: bộ nhớ trình duyệt đã đầy.');
      return;
    }
    const vaccines = $$('[data-vac]:checked').map((cb, i) => {
      const date = cb.closest('.vac-row').querySelector('input[type="date"]').value;
      return date ? { id: `v${Date.now().toString(36)}${i}`, name: VAC_NAME[cb.dataset.vac], date, next: '', place: '' } : null;
    }).filter(Boolean);
    const weights = pet.weightKg ? [{ id: `w-${Date.now().toString(36)}`, date: isoDayIn(0), kg: pet.weightKg }] : [];
    savePetRecord(pet.id, { vaccines, weights, weightHidden: [], log: [{ at: pet.createdAt, text: 'Tạo hồ sơ, cấp mã PetID' }], done: {}, remind: null });
    if (form.tag.checked) Cart.add(5, 1);   // thẻ đeo QR PetID (sản phẩm id 5 trong shop-data.js) vào giỏ Petshop

    made.push(pet);
    $('#done-name').textContent = pet.name;
    $('#done-id').textContent = pet.petId;
    $('#done-text').textContent = `Mã QR đã sẵn sàng trong hồ sơ.${form.tag.checked ? ' Thẻ đeo QR đã được thêm vào giỏ hàng Petshop.' : ''} Bạn có thể bổ sung sổ tiêm và giấy tờ bất cứ lúc nào.`;
    $('#done-view').href = `pet-profile.html?pet=${pet.id}`;   // id đúng dạng p-[a-z0-9] (PetsCreated.ok)
    $('#done-view').textContent = `Xem hồ sơ ${pet.name}`;
    $('#done-list').hidden = made.length < 2;
    $('#done-pets').innerHTML = made.map((p) => `<li><a href="pet-profile.html?pet=${p.id}">${esc(p.name)}<span>${esc(p.speciesLabel)}</span></a></li>`).join('');
    form.hidden = true;
    $('#report-aside').hidden = true;
    $('#report-done').hidden = false;
    $('#report-done h1').focus();
  });

  // Tạo tiếp: form trống lại, giữ loài vừa chọn, về bước 1, con trỏ ở ô Tên bé
  $('#btn-again').addEventListener('click', () => {
    const keep = $('input[name="species"]:checked').value;
    form.reset();
    $$('input[name="species"]').forEach((r) => { r.checked = r.value === keep; });
    runChecks();   // ô trống lại → bỏ các lời nhắc cũ
    avatarTurn++;
    setAvatar('');
    $$('.vac-row input[type="date"]').forEach((d) => { d.hidden = true; });
    $('#more-fields').open = false;
    $('#place-fields').open = false;
    form.hidden = false;
    $('#report-aside').hidden = false;
    $('#report-done').hidden = true;
    showStep(0);
    form.petName.focus();
  });
  showStep(0);
}

/* ---------- 6. TRANG CHUYỂN CHỦ / TẶNG (3 bước: Chọn bé → Chủ mới → Xem lại & gửi) ---------- */
// Bé lấy từ ACCOUNT_PETS (data.js). ?pet=milo → chọn sẵn bé (nút "Chuyển nhượng, tặng" trong hồ sơ bé).
// Yêu cầu đã gửi lưu tạm trong trình duyệt: mypet_transfers = [{ code, pet, name, phone, email, hasAccount, date, note, sentAt }]
// Mỗi bé chỉ có 1 yêu cầu đang chờ: gửi lại cho cùng bé thì yêu cầu mới thay yêu cầu cũ.
// BACKEND: POST /api/pets/{id}/transfers → chủ mới nhận thông báo, xác nhận xong mới đổi chủ;
//          DELETE /api/transfers/{code} → hủy yêu cầu.
if ($('[data-profile="transfer"]')) {
  const form = $('#tr-form');
  const F = form.elements;   // dùng F.name, F.date… (form.name là tên của chính form, không phải ô "name")
  const steps = $$('.rstep', form);
  const KEY = 'mypet_transfers';
  const me = Account.get();
  let current = 0;
  let sentCode = '';

  if (!Account.loggedIn()) {
    $('#tr-layout').hidden = true;
    $('#tr-gate').hidden = false;
    $('a', $('#tr-gate')).href = loginUrl('pet-transfer.html' + location.search);   // đăng nhập xong quay lại đúng bé
  }

  const loadTransfers = () => readList(KEY);
  const saveTransfers = (list) => writeJSON(KEY, list);
  const today = isoDay();
  const maxDay = isoDay(new Date(Date.now() + 365 * 864e5));   // bàn giao trong vòng 1 năm
  const vnDate = (iso) => (iso ? iso.split('-').reverse().join('/') : '');

  // 6a. Thẻ chọn bé. Bé đang có yêu cầu chờ xác nhận thì ghi chú rõ.
  const waiting = {};
  loadTransfers().forEach((t) => { waiting[t.pet] = t; });
  $('#tr-pets').innerHTML = ACCOUNT_PETS.map((p) => `
    <label class="choice choice--text tr-pet">
      <input type="radio" name="pet" value="${p.id}">
      ${petPic(p, 'tr-pet__img')}
      <span><strong>${esc(p.name)}</strong><em>${esc(p.speciesLabel)} · ${esc(p.breed)}</em>
        ${waiting[p.id] ? `<em class="tr-pet__wait">Đang chờ chủ mới xác nhận (${esc(waiting[p.id].code)}). Gửi lại sẽ thay yêu cầu cũ.</em>` : ''}</span>
    </label>`).join('');
  const want = accountPet(new URLSearchParams(location.search).get('pet'));
  if (want) $(`#tr-pets input[value="${want.id}"]`).checked = true;

  F.date.min = today;
  F.date.max = maxDay;
  if (!F.date.value) F.date.value = today;

  // 6a'. Tra số điện thoại chủ mới: có tài khoản MyPet → gửi vào tài khoản; chưa có → tin nhắn mời.
  //      Người dùng không phải tự chọn (dễ chọn sai → yêu cầu không đến được ai).
  //      Bản demo: vài tài khoản mẫu. BACKEND: GET /api/users/lookup?phone=… → { exists, maskedName }
  //      (chỉ trả tên đã che, không lộ thông tin người khác).
  const DEMO_USERS = { '0987654321': 'Trần Minh Châu', '0912345678': 'Nguyễn Thu Hà' };
  const maskName = (n) => n.replace(/(\S)\S*$/, '$1***');   // "Trần Minh Châu" → "Trần Minh C***"
  const lookupPhone = (v) => (isPhone(v) && !(me.ownerPhone && v === phoneDigits(me.ownerPhone))
    ? { valid: true, user: DEMO_USERS[v] ? maskName(DEMO_USERS[v]) : '' } : { valid: false, user: '' });

  // 6b. Kiểm tra từng ô: trả về câu báo lỗi, '' = hợp lệ
  const RULES = {
    pet: () => (F.pet.value ? '' : 'Chọn bé cần chuyển.'),
    name: () => (F.name.value.trim().length >= 2 ? '' : 'Nhập họ và tên chủ mới.'),
    phone: () => {
      const v = phoneDigits(F.phone.value);
      if (!v) return 'Nhập số điện thoại của chủ mới.';
      if (!isPhone(v)) return ` VD: 0987 654 321`;
      if (me.ownerPhone && v === phoneDigits(me.ownerPhone)) return 'Đây là số của bạn. Nhập số điện thoại của chủ mới.';
      return '';
    },
    email: () => {
      const v = F.email.value.trim();
      if (!v) return '';
      if (!isEmail(v)) return 'Email chưa đúng dạng. VD: ten@email.com';
      if (me.ownerEmail && v.toLowerCase() === me.ownerEmail.toLowerCase()) return 'Đây là email của bạn. Nhập email của chủ mới hoặc để trống.';
      return '';
    },
    date: () => {
      const v = F.date.value;
      if (!v) return 'Chọn ngày bàn giao.';
      if (v < today) return 'Ngày bàn giao không được trước hôm nay.';
      if (v > maxDay) return 'Chọn ngày trong vòng 1 năm tới.';
      return '';
    },
    agree: () => (F.agree.checked ? '' : 'Tick ô này để xác nhận bạn đã trao đổi với chủ mới.')
  };
  const STEP_FIELDS = [['pet'], ['name', 'phone', 'email', 'date', 'agree'], []];
  const target = (k) => (k === 'pet' ? $('#tr-pets') : F[k]);
  function setErr(k, msg) {
    $(`#tr-err-${k}`).textContent = msg;
    target(k).setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function stepOk(i = current) {
    let first = null;
    STEP_FIELDS[i].forEach((k) => {
      const msg = RULES[k]();
      setErr(k, msg);
      if (msg && !first) first = k;
    });
    if (first) (first === 'pet' ? ($('#tr-pets input:checked') || $('#tr-pets input')) : F[first]).focus();
    return !first;
  }
  // Ô đang báo lỗi: sửa tới đâu kiểm tra lại tới đó
  form.addEventListener('input', (e) => {
    const k = e.target.name;
    if (RULES[k] && target(k).getAttribute('aria-invalid') === 'true') setErr(k, RULES[k]());
  });

  // 6c. Chuyển bước (giống form Nộp đơn nhận nuôi)
  function showStep(i, focus = true) {
    current = i;
    paintSteps(i, { steps, stepper: '#tr-stepper', back: '#tr-back', next: '#tr-next', submit: '#tr-submit' });
    if (i === steps.length - 1) paintSummary();
    if (focus) {
      const legend = $(':scope > legend', steps[i]);
      legend.tabIndex = -1;
      legend.focus();   // trình đọc màn hình đọc tên bước mới; trang cuộn tới đầu bước
    }
  }
  const next = () => { if (stepOk()) showStep(current + 1); };
  $('#tr-next').addEventListener('click', next);
  $('#tr-back').addEventListener('click', () => showStep(current - 1));

  // 6d. Khung "Xem trước yêu cầu" (bên phải) + bảng xem lại ở bước 3
  const data = () => {
    const pet = accountPet(F.pet.value);
    const phone = phoneDigits(F.phone.value);
    const found = lookupPhone(phone);
    return {
      pet,
      name: F.name.value.trim(),
      phone,
      email: F.email.value.trim(),
      phoneOk: found.valid,
      hasAccount: !!found.user,
      accountName: found.user,
      date: F.date.value,
      note: F.note.value.trim()
    };
  };
  const row = (k, v) => `<dt>${k}</dt><dd>${v}</dd>`;
  const via = (d, long) => (!d.phoneOk ? '—' : d.hasAccount
    ? `Tài khoản MyPet${long ? ' của chủ mới' : ''} (${esc(d.accountName)})`
    : `Tin nhắn mời tạo tài khoản${long ? ' MyPet' : ''}`);
  function paint() {
    const d = data();
    const lk = $('#tr-lookup');   // kết quả tra số, hiện ngay dưới ô khi số hợp lệ
    lk.hidden = !d.phoneOk;
    lk.classList.toggle('is-found', d.hasAccount);
    lk.textContent = !d.phoneOk ? '' : d.hasAccount
      ? `✓ Số này đã có tài khoản MyPet: ${d.accountName}. Yêu cầu sẽ gửi vào tài khoản này.`
      : 'Số này chưa có tài khoản MyPet. MyPet sẽ nhắn lời mời tạo tài khoản tới số này.';
    const img = $('#tr-pv-img');
    img.style.backgroundColor = d.pet ? d.pet.bg : '';
    img.innerHTML = d.pet && d.pet.photo ? `<img src="${d.pet.photo}" alt="">` : esc(d.pet ? Array.from(d.pet.name)[0] : 'Ảnh');   // photo đã kiểm tra ở data.js
    img.classList.toggle('has-pet', !!d.pet);
    img.classList.toggle('has-photo', !!(d.pet && d.pet.photo));
    $('#tr-pv-name').textContent = d.pet ? d.pet.name : 'Chưa chọn bé';
    $('#tr-pv-info').textContent = d.pet ? `${d.pet.speciesLabel} · ${d.pet.breed}` : 'Chưa chọn bé';
    $('#tr-pv-list').innerHTML =
      row('Chủ mới', d.name ? esc(d.name) : '—') +
      row('Liên hệ', isPhone(d.phone) ? prettyPhone(d.phone) : '—') +
      row('Gửi qua', via(d, false)) +
      row('Bàn giao', d.date ? vnDate(d.date) : '—');
  }
  function paintSummary() {
    const d = data();
    if (!d.pet) return;
    $('#tr-summary').innerHTML =
      row('Bé', `<strong>${esc(d.pet.name)}</strong> · ${esc(d.pet.speciesLabel)} · ${esc(d.pet.breed)}`) +
      row('Mã PetID', esc(d.pet.petId)) +
      row('Chủ mới', esc(d.name)) +
      row('Số điện thoại', prettyPhone(d.phone)) +
      (d.email ? row('Email', esc(d.email)) : '') +
      row('Gửi qua', via(d, true)) +
      row('Ngày bàn giao', vnDate(d.date)) +
      (d.note ? row('Ghi chú', esc(d.note).replace(/\n/g, '<br>')) : '');
  }
  form.addEventListener('input', paint);
  form.addEventListener('change', (e) => {
    if (e.target.name === 'pet') setErr('pet', '');
    paint();
  });

  // 6e. Gửi yêu cầu
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (current !== steps.length - 1) { next(); return; }   // nhấn Enter ở bước 1–2 = bấm Tiếp tục, không nhảy qua bước Xem lại
    const bad = STEP_FIELDS.findIndex((f) => f.some((k) => RULES[k]()));
    if (bad !== -1) { showStep(bad, false); stepOk(bad); return; }   // phòng hờ: quay về bước còn lỗi
    const d = data();
    sentCode = 'TR-' + Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0');
    const list = loadTransfers().filter((t) => t.pet !== d.pet.id);
    list.push({ code: sentCode, pet: d.pet.id, name: d.name, phone: d.phone, email: d.email, hasAccount: d.hasAccount, date: d.date, note: d.note, sentAt: new Date().toISOString() });
    saveTransfers(list);

    $('#tr-done-name').textContent = d.pet.name;
    $('#tr-done-back').href = `pet-profile.html?pet=${d.pet.id}`;
    $('#tr-done-text').textContent = `Mã yêu cầu: ${sentCode}. ` +
      (d.hasAccount ? `MyPet gửi yêu cầu vào tài khoản MyPet ${d.accountName} (số ${prettyPhone(d.phone)}). ` : `Số ${prettyPhone(d.phone)} chưa có tài khoản MyPet, nên MyPet nhắn lời mời tạo tài khoản tới số này. `) +
      `Hồ sơ của ${d.pet.name} chỉ chuyển sang chủ mới khi người này xác nhận. Trước đó bạn vẫn là chủ nuôi và hủy được yêu cầu.`;
    form.hidden = true;
    $('#tr-aside').hidden = true;
    const done = $('#tr-done');
    done.hidden = false;
    done.focus();
  });

  $('#tr-copy').addEventListener('click', () => {
    const ok = () => showToast(`Đã sao chép mã ${sentCode}.`);
    (navigator.clipboard ? navigator.clipboard.writeText(sentCode) : Promise.reject()).then(ok).catch(() => showToast(`Mã yêu cầu: ${sentCode}`));
  });
  $('#tr-cancel').addEventListener('click', () => {
    askConfirm('Hủy yêu cầu chuyển này? Bé vẫn ở trong hồ sơ của bạn.', { ok: 'Hủy yêu cầu', cancel: 'Giữ yêu cầu', danger: true }).then((ok) => {
      if (!ok) return;
      saveTransfers(loadTransfers().filter((t) => t.code !== sentCode));
      $('#tr-done-title').textContent = 'Đã hủy yêu cầu chuyển';
      $('#tr-done-text').textContent = `Yêu cầu ${sentCode} đã hủy. Hồ sơ của bé vẫn thuộc tài khoản của bạn.`;
      $('#tr-cancel').hidden = true;
      $('#tr-copy').hidden = true;
      $('#tr-done').focus();
    });
  });

  paint();
  showStep(0, false);
}

/* ---------- 7. LỊCH CHĂM SÓC (pet-calendar.html) ----------
   Lịch tuần / tháng gom việc của mọi bé (careEvents ở mục 3b), lọc theo bé, bấm 1 ngày để xem chi tiết bên phải.
   ?xem=tuan|thang · ?ngay=yyyy-mm-dd · ?pet=milo. Trang chỉ để xem: thêm / sửa việc làm ở hồ sơ từng bé. */
if ($('[data-profile="calendar"]')) {
  const DOW = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const DOW_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return isoDay(d); };
  const monday = (s) => addDays(s, -((parse(s).getDay() + 6) % 7));
  const validDay = (s) => ISO_DAY.test(s || '') && isoDay(parse(s)) === s;
  const TODAY = isoDay();
  const ORDER = { late: 0, todo: 1, info: 2, done: 3 };

  const q = new URLSearchParams(location.search);
  const st = {
    view: q.get('xem') === 'tuan' ? 'tuan' : 'thang',
    day: validDay(q.get('ngay')) ? q.get('ngay') : TODAY,
    pet: accountPet(q.get('pet')) ? q.get('pet') : 'all'
  };
  // Trang chỉ xem nên tính sự kiện 1 lần khi mở trang
  const ALL = ACCOUNT_PETS.flatMap((p) => careEvents(p.id))
    .sort((a, b) => a.date.localeCompare(b.date) || (ORDER[a.state] - ORDER[b.state]) || a.time.localeCompare(b.time));
  const petOf = (id) => accountPet(id) || { name: id, bg: 'var(--surface-2)' };
  const shown = () => ALL.filter((e) => st.pet === 'all' || e.pet === st.pet);

  function range() {
    if (st.view === 'tuan') { const s = monday(st.day); return [s, addDays(s, 6)]; }
    const f = parse(`${st.day.slice(0, 7)}-01`);
    const last = isoDay(new Date(f.getFullYear(), f.getMonth() + 1, 0));   // ngày 0 của tháng sau = ngày cuối tháng này
    return [monday(isoDay(f)), addDays(monday(last), 6)];
  }
  function label() {
    if (st.view === 'thang') return `Tháng ${Number(st.day.slice(5, 7))}/${st.day.slice(0, 4)}`;
    const [s, e] = range();
    return s.slice(0, 7) === e.slice(0, 7) ? `${Number(s.slice(8))} – ${dmy(e)}` : `${dmy(s).slice(0, 5)} – ${dmy(e)}`;
  }
  function writeUrl() {
    const p = new URLSearchParams();
    if (st.view === 'tuan') p.set('xem', 'tuan');
    if (st.day !== TODAY) p.set('ngay', st.day);
    if (st.pet !== 'all') p.set('pet', st.pet);
    try { history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname); } catch (e) { /* file:// có trình duyệt chặn: bỏ qua */ }
  }

  function paintBar() {
    $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === st.view)));
    const unit = st.view === 'tuan' ? 'Tuần' : 'Tháng';
    $('#cal-prev').setAttribute('aria-label', `${unit} trước`);
    $('#cal-next').setAttribute('aria-label', `${unit} sau`);
    $('#cal-label').textContent = label();
    $('#cal-pets').innerHTML = [`<button type="button" class="chip" data-pet="all" aria-pressed="${st.pet === 'all'}">Tất cả bé</button>`]
      .concat(ACCOUNT_PETS.map((p) => `
        <button type="button" class="chip ex-pet-chip" data-pet="${p.id}" aria-pressed="${st.pet === p.id}">${petPic(p, 'ex-dot')}${esc(p.name)}</button>`)).join('');
  }

  function chip(e) {
    const [bg, fg] = KIND[e.kind] || KIND.KHÁM;
    const p = petOf(e.pet);
    return `<span class="cal-chip cal-chip--${e.state}" style="--k-bg:${bg};--k-fg:${fg}">${petPic(p, 'cal-chip__pet')}${esc(e.title)}</span>`;
  }
  function paintGrid() {
    const [s, e] = range();
    const evs = shown();
    const max = st.view === 'tuan' ? 6 : 2;
    const month = st.day.slice(0, 7);
    const cells = [];
    for (let d = s; d <= e; d = addDays(d, 1)) {
      const list = evs.filter((x) => x.date === d);
      const late = list.filter((x) => x.state === 'late').length;
      const todo = list.filter((x) => x.state === 'todo').length;
      const dt = parse(d);
      const say = [`${DOW[dt.getDay()]} ${dmy(d)}`, d === TODAY ? 'hôm nay' : '',
        list.length ? `${list.length} mục${todo ? `, ${todo} cần làm` : ''}${late ? `, ${late} quá hạn` : ''}` : 'không có việc'].filter(Boolean).join(', ');
      cells.push(`
        <button type="button" class="cal-day${st.view === 'thang' && d.slice(0, 7) !== month ? ' is-out' : ''}${d === TODAY ? ' is-today' : ''}" data-day="${d}"
          aria-pressed="${d === st.day}" tabindex="${d === st.day ? 0 : -1}" aria-label="${say}">
          <span class="cal-day__n">${st.view === 'tuan' ? `<small>${DOW_SHORT[dt.getDay()]}</small>` : ''}${dt.getDate()}</span>
          <span class="cal-day__chips" aria-hidden="true">${list.slice(0, max).map(chip).join('')}${list.length > max ? `<span class="cal-more">+${list.length - max}</span>` : ''}</span>
          <span class="cal-day__dots" aria-hidden="true">${list.slice(0, 4).map((x) => `<i class="cal-key cal-key--${x.state === 'info' ? 'done' : x.state}"></i>`).join('')}</span>
        </button>`);
    }
    const grid = $('#cal-grid');
    grid.className = `cal-grid cal-grid--${st.view}`;
    grid.innerHTML = cells.join('');
  }

  function row(e, withDate) {
    const p = petOf(e.pet);
    const [due, level] = e.state === 'late' ? ['Quá hạn', 'urgent']
      : e.state === 'todo' ? dueText(daysFromToday(e.date))
      : e.state === 'done' ? [e.date > TODAY ? 'Đã xong' : 'Đã làm', 'later']
      : [e.date < TODAY ? 'Đã qua' : 'Sắp tới', 'later'];
    return todoRow({
      kind: KIND[e.kind] ? e.kind : 'KHÁM', title: e.title, due, level, done: false,
      meta: [withDate ? `${DOW_SHORT[parse(e.date).getDay()]} ${ddmm(e.date)}` : '',
        st.pet === 'all' ? p.name : '', e.time, e.sub].filter(Boolean).join(' · '),
      act: `<a class="todo-item__act" href="${e.href}">${esc(e.act || 'Xem')}</a>`
    });
  }
  function paintAgenda() {
    const dt = parse(st.day);
    const evs = shown();
    const day = evs.filter((e) => e.date === st.day);
    $('#cal-day-h').textContent = `${DOW[dt.getDay()]}, ${dmy(st.day)}${st.day === TODAY ? ' · Hôm nay' : ''}`;
    $('#cal-day-n').textContent = day.length ? `${day.length} mục` : '';
    // Tạo nhắc nhở cho ngày đang chọn (không cho ngày đã qua): mở Hồ sơ của bé đang lọc, "Tất cả bé" thì bé đầu tiên
    const remindPet = st.pet !== 'all' ? st.pet : ACCOUNT_PETS[0].id;
    $('#cal-remind').hidden = st.day < TODAY;
    $('#cal-remind').href = `pet-profile.html?pet=${remindPet}&nhac=${st.day}`;
    $('#cal-remind').textContent = st.pet !== 'all' ? `+ Nhắc nhở cho ${petOf(st.pet).name}` : '+ Nhắc nhở ngày này';
    $('#cal-day').innerHTML = day.length ? day.map((e) => row(e, false)).join('')
      : '<li class="pp-empty">Không có việc nào trong ngày này.</li>';
    const [s, e] = range();
    const rest = evs.filter((x) => x.date >= s && x.date <= e && x.date !== st.day && (x.state === 'todo' || x.state === 'late'));
    $('#cal-rest-h').textContent = `Việc cần làm khác trong ${st.view === 'tuan' ? 'tuần' : 'tháng'}`;
    $('#cal-rest').innerHTML = rest.length ? rest.map((x) => row(x, true)).join('')
      : `<li class="pp-empty">Không còn việc cần làm nào khác trong ${st.view === 'tuan' ? 'tuần' : 'tháng'} này.</li>`;
  }
  function paint() { paintBar(); paintGrid(); paintAgenda(); writeUrl(); }

  function selectDay(d, focus) {
    const [s, e] = range();
    const out = st.view === 'thang' ? d.slice(0, 7) !== st.day.slice(0, 7) : d < s || d > e;
    st.day = d;
    if (out) paint();
    else {
      $$('#cal-grid [data-day]').forEach((b) => { const on = b.dataset.day === d; b.setAttribute('aria-pressed', String(on)); b.tabIndex = on ? 0 : -1; });
      paintAgenda();
      writeUrl();
    }
    if (focus) $(`#cal-grid [data-day="${d}"]`).focus();
  }
  $('#cal-grid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-day]');
    if (b) selectDay(b.dataset.day, true);
  });
  $('#cal-grid').addEventListener('keydown', (e) => {
    const b = e.target.closest('[data-day]');
    if (!b) return;
    const d = b.dataset.day;
    const wd = (parse(d).getDay() + 6) % 7;
    const to = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -wd, End: 6 - wd }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    selectDay(addDays(d, to), true);
  });
  $('.cal-view').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (!b || b.dataset.view === st.view) return;
    st.view = b.dataset.view;
    paint();
  });
  function shift(n) {
    if (st.view === 'tuan') st.day = addDays(st.day, 7 * n);
    else {
      const d = parse(`${st.day.slice(0, 7)}-01`);
      const first = isoDay(new Date(d.getFullYear(), d.getMonth() + n, 1));
      st.day = first.slice(0, 7) === TODAY.slice(0, 7) ? TODAY : first;   // về tháng này thì chọn hôm nay
    }
    paint();
  }
  $('#cal-prev').addEventListener('click', () => shift(-1));
  $('#cal-next').addEventListener('click', () => shift(1));
  $('#cal-today').addEventListener('click', () => { st.day = TODAY; paint(); $(`#cal-grid [data-day="${TODAY}"]`).focus(); });
  $('#cal-pets').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pet]');
    if (!b) return;
    st.pet = b.dataset.pet;
    paint();
    $(`#cal-pets [data-pet="${st.pet}"]`).focus();
  });
  paint();
}