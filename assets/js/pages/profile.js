/* Pet profile pages: pet-profile.html (pet list on the left, the selected pet in 5 tabs: overview, health book, weight, diary, documents), add-pet.html (2-step create, always issues a PetID), pet-transfer.html (transfer / gift, 3 steps), pet-calendar.html (care calendar). The old my-pets.html only redirects to pet-profile.html. Pets come from ACCOUNT_PETS. The data below is sample data; [placeholder] marks real data still to come from the backend.
   1 Sample data per pet · 2 Browser storage · 3 Upcoming tasks · 3b Calendar events · 4 Profile page · 5 Create page · 6 Transfer page · 7 Care calendar */

/* 1. Sample data (keyed by ACCOUNT_PETS id) */
// kind: the label on the left (text + colours) · level: urgency (due label colour).
// Colours use the style.css variables, so dark mode follows.
const KIND = {
  vaccine: { label: 'TIÊM', bg: 'var(--orange-bg)', fg: 'var(--orange-text)' }, deworm: { label: 'GIUN', bg: 'var(--warn-bg)', fg: 'var(--warn-text)' },
  buy: { label: 'MUA', bg: 'var(--mint)', fg: 'var(--green-darker)' }, visit: { label: 'KHÁM', bg: 'var(--tint)', fg: 'var(--navy)' },
  remind: { label: 'NHẮC', bg: 'var(--info-bg)', fg: 'var(--info-text)' }, medicine: { label: 'THUỐC', bg: 'var(--amber-bg)', fg: 'var(--amber-text)' },
  lab: { label: 'XN', bg: 'var(--surface-2)', fg: 'var(--text-2)' }
};
const DUE = { urgent: ['var(--orange-bg)', 'var(--orange-text)'], soon: ['var(--warn-bg)', 'var(--warn-text)'], ok: ['var(--ok-bg)', 'var(--ok-darker)'], later: ['var(--surface-2)', 'var(--text-2)'] };
// Sample dates count from today (device time) so "còn N ngày" and "quá hạn" always
// agree. Clinic and vet names below are MADE UP for the demo and are not real clinics.
const SAMPLE_CLINIC = 'Phòng khám Thú y An Bình (mẫu)';
const SAMPLE_VET = 'BS. Trần Minh Khoa';
// dueIn = days until due (gives "Hạn dd/mm", "Còn N ngày" and urgency) · lastBuy
// = days since the last purchase. href = button link · vac = "Ghi lại" opens
// "Thêm vào sổ sức khỏe" (vaccination) prefilled, and saving ticks this task.
const TODOS = [
  { id: 1, pet: 'milo', kind: 'vaccine', title: 'Tiêm nhắc lại vắc xin dại', dueIn: 6, action: 'Đặt lịch', href: 'vet-booking.html?pet=milo' },
  { id: 2, pet: 'mochi', kind: 'deworm', title: 'Tẩy giun định kỳ', dueIn: 12, action: 'Ghi lại', vac: 'Tẩy giun' },
  { id: 3, pet: 'milo', kind: 'buy', title: 'Hạt khô sắp hết (túi 8 kg)', lastBuy: 23, due: 'Còn khoảng 1 tuần', level: 'ok', action: 'Mua lại', href: 'product.html?id=22', done: true },
  { id: 4, pet: 'mochi', kind: 'visit', title: 'Khám sức khỏe định kỳ', dueIn: 165, action: 'Đặt lịch', href: 'vet-booking.html?pet=mochi' },
  { id: 5, pet: 'milo', kind: 'deworm', title: 'Tẩy giun định kỳ', dueIn: 20, action: 'Ghi lại', vac: 'Tẩy giun' },
  { id: 6, pet: 'milo', kind: 'visit', title: 'Khám sức khỏe định kỳ', dueIn: 245, action: 'Đặt lịch', href: 'vet-booking.html?pet=milo' },
  { id: 7, pet: 'bong', kind: 'visit', title: 'Khám sức khỏe lần đầu', dueIn: 14, action: 'Đặt lịch', href: 'vet-booking.html?pet=bong' }
];
const VAC_STATUS = { late: ['Quá hạn', 'tag--orange'], soon: ['Sắp đến hạn', 'tag--orange'], ok: ['Còn hiệu lực', 'tag--mint'], done: ['Đã xong', 'tag--grey'] };
// Per pet: sample shots (date / next as 'yyyy-mm-dd', empty next = no repeat), visits, weights
// for the last 6 months, documents, sample history ([date, text]), default reminder channels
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
const SHOP_FOR = { dog: 'dog', cat: 'cat', other: 'small-pet' };   // species → shop list (petshop-list.html?species=…)

/* 2. Browser storage (demo, no server).
   mypet_pets_created: pets made on add-pet.html (PetsCreated in data.js appends them to ACCOUNT_PETS)
   mypet_pet_edits: edited pet fields (name, breed, weight…), merged into ACCOUNT_PETS in data.js
   mypet_pet_records = { milo: { vaccines: [own shots], weights: [{ id, date: 'yyyy-mm-dd', kg }], weightHidden: [ids of edited / deleted sample weights], log: [{ at, text }], done: { taskId: true|false }, remind: { sms, email, app } } } (old weights ['21/12', 28.2] are converted on read)
   BACKEND: docs/api.md#pet-care */
const PET_REC_KEY = 'mypet_pet_records';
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
function petRecord(id) {
  const r = readObj(PET_REC_KEY)[id];
  const ok = r && typeof r === 'object';
  const isoDay = /^\d{4}-\d{2}-\d{2}$/;
  return {   // drop broken parts instead of breaking the page
    vaccines: ok && Array.isArray(r.vaccines) ? r.vaccines.filter((v) => v && typeof v.id === 'string' && typeof v.name === 'string' && isoDay.test(v.date)) : [],
    weights: ok && Array.isArray(r.weights) ? r.weights.map(normWeight).filter(Boolean) : [],
    weightHidden: ok && Array.isArray(r.weightHidden) ? r.weightHidden.filter((x) => typeof x === 'string') : [],
    log: ok && Array.isArray(r.log) ? r.log.filter((l) => l && typeof l.at === 'string' && typeof l.text === 'string') : [],
    done: ok && r.done && typeof r.done === 'object' ? r.done : {},
    remind: ok && r.remind && typeof r.remind === 'object' ? r.remind : null
  };
}
// Transfer requests waiting for the new owner (mypet_transfers, written by the transfer page, section 6).
// Cancelling asks first because the new owner was already told. Resolves true once cancelled.
// BACKEND: docs/api.md#transfers
const TRANSFER_KEY = 'mypet_transfers';
const pendingTransfers = () => readList(TRANSFER_KEY).filter((t) => t && typeof t.code === 'string' && typeof t.pet === 'string');
function cancelTransfer(t, petName) {
  return askConfirm(`Hủy yêu cầu chuyển ${petName} cho ${t.name || 'chủ mới'} (${t.code})? ${petName} vẫn ở trong hồ sơ của bạn.`,
    { ok: 'Hủy yêu cầu', cancel: 'Giữ yêu cầu', danger: true }).then((ok) => {
    if (ok) writeJSON(TRANSFER_KEY, readList(TRANSFER_KEY).filter((x) => !x || x.code !== t.code));
    return ok;
  });
}
function savePetRecord(id, rec) { const all = readObj(PET_REC_KEY); all[id] = rec; writeJSON(PET_REC_KEY, all); }
function savePetEdit(id, fields) { const all = readObj(PET_EDITS_KEY); all[id] = Object.assign({}, all[id], fields); writeJSON(PET_EDITS_KEY, all); }
// Photo: centre square crop scaled to size × size (default 520), JPEG so it fits browser
// storage. Used for pet photos (320), diary photos (520) and the add-pet avatar.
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

/* 3. Upcoming tasks (selected pet). One compact row each: [checkbox] [kind
   label] title / "Hạn dd/mm · Còn N ngày" (coloured by urgency) [button]. Shared
   by the overview tasks, own reminders and the health book's upcoming list. */
const ddmm = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
function dueText(days) {   // days until due → [text, urgency]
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
  const k = KIND[o.kind];
  return `
    <li class="todo-item${o.done ? ' is-done' : ''}">
      ${o.check || ''}
      <span class="todo-item__kind" style="background:${k.bg};color:${k.fg}" aria-hidden="true">${k.label}</span>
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

// Shot (sample or own, both ISO) → display form: date, next due, urgency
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
// Own shots (newest) first. An own shot of the same type marks a due / overdue sample shot as done.
function petVaccines(petId, rec) {
  const done = new Set(rec.vaccines.map((v) => v.name.trim().toLowerCase()));
  const old = ((PET_SAMPLE[petId] || {}).vaccines || []).map((v) => vacView(v, false))
    .map((v) => (done.has(v.name.toLowerCase()) && (v.status === 'soon' || v.status === 'late') ? Object.assign(v, { status: 'done' }) : v));
  return rec.vaccines.map((v) => vacView(v, true)).concat(old);
}
const petTodos = (petId, rec) => TODOS.filter((t) => t.pet === petId)
  .map((t) => Object.assign({}, t, { done: typeof rec.done[t.id] === 'boolean' ? rec.done[t.id] : !!t.done }));

/* 3b. Care calendar: every dated task / record of one pet as an event.
   { date: 'yyyy-mm-dd', time: 'hh:mm' | '', pet, kind (KIND key), title, sub, state, sample, href, act }
   state: 'todo' · 'late' (overdue, not done) · 'done' · 'info' (a point inside a course, for example the last pill)
   Sources: TODOS + mypet_pet_records (shots, ticked tasks) · PET_SAMPLE (sample shots, visits) · pet-care-data.js (reminders, visits / medicine / tests). Needs pet-care-data.js (petCare, careSample). Shopping tasks (MUA) have no date, so they stay off the calendar. */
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
    ev.push({ date: r.at.slice(0, 10), time: r.at.slice(11, 16), pet: petId, kind: 'remind', title: r.title, sub: r.note || 'Nhắc nhở bạn tạo',
      state: r.done ? 'done' : r.at < careNow() ? 'late' : 'todo', sample: false, href: prof, act: 'Mở hồ sơ' });
  });
  const todoKeys = new Set(todos.map((t) => `${isoDayIn(t.dueIn)}|${t.kind}`));
  petVaccines(petId, rec).forEach((v) => {
    const tag = /giun/i.test(v.name) ? 'deworm' : 'vaccine';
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

/* 4. Profile page (pet-profile.html?pet=…) */
if ($('[data-profile="detail"]')) {
  // Selected pet: ?pet=… in the URL, else the last viewed pet (mypet_last_pet), else the first one
  const LAST_PET_KEY = 'mypet_last_pet';
  const lastPet = () => { try { return localStorage.getItem(LAST_PET_KEY); } catch (e) { return null; } };
  const rememberPet = (id) => { try { localStorage.setItem(LAST_PET_KEY, id); } catch (e) { /* storage blocked: ignore */ } };
  let pet = accountPet(new URLSearchParams(location.search).get('pet')) || accountPet(lastPet()) || ACCOUNT_PETS[0];
  rememberPet(pet.id);
  let rec = petRecord(pet.id);
  let care = petCare(pet.id);   // diary, reminders, visit / medicine / test records (pet-care-data.js)
  const uploads = {};   // documents uploaded during this visit (demo, not saved)
  const sample = () => PET_SAMPLE[pet.id] || { vaccines: [], visits: [], weights: [], docs: [], log: [], remind: { sms: false, email: false, app: true } };

  // Device-time dates: isoDay in util.js
  const pad = (n) => String(n).padStart(2, '0');
  const today = () => isoDay();
  const vnDate = (iso) => iso.split('-').reverse().join('/');
  const vnNum = (n) => String(n).replace('.', ',');
  const stamp = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : `${vnDate(isoDay(d))} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const parseKg = PetRules.kg;   // data.js: '28,2' → 28.2, bad input → 0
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
  const saveCare = () => savePetCare(pet.id, care);   // false = browser refused to store (full…)
  // Deleting own entries is immediate, with an Undo toast (no prompt). After
  // switching pets, rec / care belong to the other pet, so Undo is refused.
  function undoToast(msg, restore) {
    const id = pet.id;
    showToast(msg, { undo: () => (pet.id === id ? restore() : showToast('Đã chuyển sang bé khác nên không hoàn tác được.')) });
  }
  const putBack = (list, item, at) => { if (!list.some((x) => x.id === item.id)) list.splice(Math.min(Math.max(at, 0), list.length), 0, item); return list; };

  // 4a. Pet list (left column). Clicking another pet switches the profile without a
  // reload and sets ?pet=…. One compact row per pet (photo, name, species · breed);
  // every pet has a PetID, so no badge. Long lists scroll inside the box (profile.css);
  // from PP_FIND_MIN pets a search box filters by name / species / breed.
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
    if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'nearest' });   // scroll the selected pet into view
  }
  $('#pp-find').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    let shown = 0;
    $$('#pp-pets li').forEach((li) => { li.hidden = !!q && !li.dataset.find.includes(q); if (!li.hidden) shown++; });
    $('#pp-find-none').hidden = shown > 0;
  });

  // 4a'. Reorder pets (a dialog, so it also works when the list is a phone row): drag ⠿ with mouse or
  // finger, or ↑ ↓ buttons for keyboards. Saved in mypet_pet_order; data.js applies the order on every page.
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
    const li = sortList.querySelector(`[data-id="${focusId}"]`);   // id came through accountPet(), so it is a real pet id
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
  // Listen on document: the dragged row moves in the DOM, and releasing outside the list still ends the drag.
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
    if (!writeJSON(PET_ORDER_KEY, sortIds)) { showToast('Trình duyệt không cho lưu. Bạn thử xóa bớt dữ liệu cũ.'); return; }   // BACKEND: docs/api.md#pets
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
    $$('#pp-pets [data-pet]').forEach((a) => {   // update in place (no redraw) so keyboard focus stays on the clicked pet
      if (a.dataset.pet === pet.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    setMenu(false);
    setShare(false);
    paintPet();
  }
  $('#pp-pets').addEventListener('click', (e) => {
    const a = e.target.closest('[data-pet]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;   // Ctrl + click opens a new tab like a normal link
    e.preventDefault();
    if (a.dataset.pet === pet.id) return;
    try { history.pushState(null, '', `?pet=${a.dataset.pet}`); } catch (err) { location.href = a.href; return; }   // some browsers block it on file://: reload instead
    selectPet(a.dataset.pet);
  });
  window.addEventListener('popstate', () => selectPet(new URLSearchParams(location.search).get('pet')));

  // 4b. Profile header: photo, name, tags, PetID
  const pendingTransfer = () => pendingTransfers().find((t) => t.pet === pet.id);
  function paintHead() {
    const photo = $('#pp-photo');
    photo.innerHTML = petPic(pet, 'pp-head__pic') + `<span class="pp-head__cam" aria-hidden="true">${PIC_CAM}</span>`;
    photo.setAttribute('aria-label', `Đổi ảnh của ${pet.name}`);
    $('#pp-name').textContent = pet.name;
    $('#pp-kind').textContent = [pet.speciesLabel, pet.breed, pet.age].join(' · ');
    // Last update: the newest own change, else the newest sample history entry
    const lastDay = rec.log[0] ? isoDay(new Date(rec.log[0].at)) : (sample().log[0] || [''])[0];
    const ago = lastDay ? Math.round((new Date(today()) - new Date(lastDay)) / 864e5) : 0;
    const tr = pendingTransfer();
    $('#pp-badges').innerHTML =
      '<span class="tag tag--mint">✓ PetID đã kích hoạt</span>' +   // every pet has a PetID (issued on create)
      (lastDay ? `<span class="tag tag--grey">Cập nhật ${ago <= 0 ? 'hôm nay' : ago === 1 ? 'hôm qua' : ago <= 60 ? `${ago} ngày trước` : vnDate(lastDay)}</span>` : '');
    // Pending transfer: one line with the new owner and a cancel button
    const bar = $('#pp-transfer-bar');
    bar.hidden = !tr;
    bar.innerHTML = tr ? `<span>Đang chuyển ${esc(pet.name)} cho <strong>${esc(tr.name || 'chủ mới')}</strong>, chờ xác nhận</span>
      <button type="button" class="btn-link" data-tr-cancel>Hủy yêu cầu</button>` : '';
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
  $('#pp-transfer-bar').addEventListener('click', (e) => {
    const tr = e.target.closest('[data-tr-cancel]') && pendingTransfer();
    if (!tr) return;
    cancelTransfer(tr, pet.name).then((ok) => {
      if (!ok) return;
      paintHead();
      $('#pp-name').focus();
      showToast(`Đã hủy yêu cầu chuyển. ${pet.name} vẫn ở trong hồ sơ của bạn.`);
    });
  });

  // 4c. Tabs (arrow keys, Home, End)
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

  // 4d. Overview tab: pet info, upcoming tasks, quick actions, cost of the month.
  // Shots and upcoming tasks come from section 3 (shared with the care calendar).
  const vacList = () => petVaccines(pet.id, rec);
  const todoList = () => petTodos(pet.id, rec);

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
  const remindersSorted = () => care.reminders.slice().sort((a, b) => (a.done - b.done) || a.at.localeCompare(b.at));
  function remindHTML(r) {
    const [due, level] = r.done ? ['Đã xong', 'later'] : remindDue(r.at);
    return todoRow({
      kind: 'remind', title: r.title, done: r.done, due, level,
      meta: careStamp(r.at) + (r.note ? ` · ${r.note}` : ''),
      check: `<input type="checkbox" data-rid="${esc(r.id)}" ${r.done ? 'checked' : ''} aria-label="Đánh dấu xong: ${esc(r.title)}">`,
      act: `<button type="button" class="todo-item__act" data-remind-edit="${esc(r.id)}">Sửa</button>`
    });
  }
  const leftCount = () => todoList().filter((t) => !t.done).length + care.reminders.filter((r) => !r.done).length;

  // "Chi phí tháng này" box for this pet (numbers from pet-expenses.html, same readExpenses source)
  function paintCost() {
    const month = monthKey(today());
    const mine = readExpenses().all.filter((x) => x.pet === pet.id);
    const now = mine.filter((x) => monthKey(x.date) === month);
    const total = sumOf(now);
    const prev = sumOf(mine.filter((x) => monthKey(x.date) === shiftMonth(month, -1)));
    $('#h-pp-cost').textContent = `Chi phí ${monthLabel(month, true).toLowerCase()}`;
    if (!total) {
      $('#pp-cost').innerHTML = `<p class="pp-empty">Chưa ghi khoản chi nào cho ${esc(pet.name)} trong tháng này. <a href="pet-expenses.html?pet=${pet.id}&amp;add=1">Thêm khoản chi</a></p>`;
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

  // Open tasks: own reminders (by time), then suggested tasks
  // (nearest due first). Done tasks collapse into "Đã xong (N)".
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
    $('#pp-info').innerHTML =
      row('Loài', esc(pet.speciesLabel)) +
      row('Giống', esc(pet.breed)) +
      row('Giới tính', esc(pet.sex)) +
      row('Ngày sinh', pet.birth ? `${vnDate(pet.birth)} · ${esc(pet.age)}` : pet.ageMonths == null ? NONE : `Chưa ghi · khoảng ${esc(pet.age)}`) +   // ageMonths null: created pet without a birth date
      row('Cân nặng', esc(pet.weight)) +
      row('Màu lông', pet.color ? esc(pet.color) : NONE) +
      row('Đặc điểm nhận dạng', pet.marks ? esc(pet.marks) : NONE) +
      row('Dị ứng, bệnh nền, thuốc', pet.health ? esc(pet.health).replace(/\n/g, '<br>') : NONE);
    paintTodos();
    $('#todo-left').textContent = leftCount();
    paintCost();
    $('#pp-quick').innerHTML = [
      [`vet-booking.html?pet=${pet.id}`, 'KHÁM', 'var(--tint)', 'var(--navy)', 'Đặt lịch khám', 'Chọn cơ sở thú y gần bạn'],
      [`petshop-list.html?species=${SHOP_FOR[pet.species] || 'dog'}`, 'SHOP', 'var(--mint)', 'var(--green-darker)', `Mua đồ hợp với ${esc(pet.name)}`, `Sản phẩm cho ${esc(pet.speciesLabel.toLowerCase())}`],
      ['pet-declaration-guide.html', 'KHAI', 'var(--warn-bg)', 'var(--warn-text)', 'Khai báo với phường / xã', 'Giấy tờ cần chuẩn bị']
    ].map(([href, tag, bg, color, title, sub]) => `
      <a class="quick-row" href="${href}"><span class="quick-row__tag" style="background:${bg};color:${color}">${tag}</span><span><strong>${title}</strong><em>${sub}</em></span></a>`).join('');
  }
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
    selectTab($('#t-health'), false);
    openRec('vaccination', t.vac, t.id);
  });

  // 4e. Health book tab: upcoming care · health history (4 types, filterable) · weight. Every record has
  // one shape: { type, title, date (display), iso (sort), sample, lines[], status?, verified?, del? }
  const medOn = (h) => !h.end || h.end >= today();
  function healthItems() {
    const vac = vacList().map((v) => ({
      type: 'vaccination', title: v.name, date: v.date, iso: v.iso, sample: !v.own, verified: v.verified,
      lines: [v.place, v.next !== '—' ? `Nhắc lại: ${v.next}` : ''], status: VAC_STATUS[v.status],
      del: v.own ? `data-del-vac="${esc(v.id)}"` : ''
    }));
    const visits = sample().visits.map((v) => ({ type: 'visit', title: v.title, date: vnDate(v.date), iso: v.date, sample: true, lines: [v.place, v.note], file: v.file }));
    const others = care.health.concat(careSample(pet.id).health).map((h) => ({
      type: h.type, title: h.title, iso: h.date, sample: h.id.startsWith('s-'),
      date: h.type === 'medicine' ? `${vnDate(h.date)} → ${h.end ? vnDate(h.end) : 'chưa đặt ngày kết thúc'}` : vnDate(h.date),
      lines: h.type === 'medicine' ? [h.dose, h.note] : [h.place, h.type === 'lab-test' && h.note ? `Kết quả: ${h.note}` : h.note],
      status: h.type === 'medicine' ? (medOn(h) ? ['Đang dùng', 'tag--mint'] : ['Đã xong', 'tag--grey']) : null,
      del: h.id.startsWith('s-') ? '' : `data-del-hb="${esc(h.id)}"`
    }));
    // Newest first (own and sample entries sorted together by date; own first on the same day)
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
      const k = KIND[HEALTH_TYPES[x.type].kind] || KIND.visit;
      return `
      <li class="hb-item">
        <span class="todo-item__kind" style="background:${k.bg};color:${k.fg}" aria-hidden="true">${k.label}</span>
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

  /* Weight tab: latest value and change, chart of the last 6,
     dated weight log. Sample weights (PET_SAMPLE: one per month on the 15th, never after
     today) can be edited / deleted: edit = hide the sample and add your own; delete = hide
     (rec.weightHidden). The profile weight always follows the newest dated weighing. */
  const WT_SHOW = 5;
  let wtEdit = null;   // id being edited; null = new entry
  let wtAll = false;   // "Xem tất cả" clicked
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
    const rows = ws.slice().reverse();   // newest on top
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
    paintWeights();   // highlight the row being edited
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
  function paintHealth() { closeWeightForm(); wtAll = false; $('#weight-msg').textContent = ''; paintHealthBook(); paintWeights(); }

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

  // 4f. Documents tab: identity (colour and marks are on the overview), reminders, documents
  function paintDocs() {
    $('#pp-ident').innerHTML =
      row('Mã PetID', `<span class="pp-code">${esc(pet.petId)}</span>`) +
      row('Số microchip', pet.microchip ? `<span class="pp-code">${esc(pet.microchip)}</span>` : NONE) +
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
    (uploads[pet.id] = uploads[pet.id] || []).push({ name: f.name, pdf: f.type === 'application/pdf' });   // BACKEND: docs/api.md#pet-care
    paintDocs();
    e.target.value = '';
  });

  // 4g. Profile history (collapsed box at the end of the documents tab): your changes (newest on top) + sample history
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

  // 4h. Shared dialogs: ×, Hủy and backdrop click close them (the browser handles Esc)
  $$('.pp-dialog').forEach((dlg) => {
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  });
  // A field with an error is re-checked as the user types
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
      ok: () => {   // check all, focus the first error
        let first = null;
        Object.keys(rules).forEach((k) => { const m = rules[k](); setErr(k, m); if (m && !first) first = k; });
        if (first) F[first].focus();
        return !first;
      }
    };
  }

  // 4i. "Sửa hồ sơ" dialog
  const editDlg = $('#pp-edit');
  const EF = $('#pp-edit-form').elements;
  // Rules and messages: PetRules in data.js (shared with the add-pet form)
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
  EF.placeProvince.insertAdjacentHTML('beforeend', VN_PROVINCES.map((v) => `<option>${esc(v)}</option>`).join(''));
  EF.placeKind.insertAdjacentHTML('beforeend', PetRules.PLACE_KINDS.map((v) => `<option>${esc(v)}</option>`).join(''));
  // Breed field: list by the pet's fine species code (pet.animal, same
  // keys as BREEDS). Species without a list (reptiles…) get a plain input.
  if (typeof BREEDS !== 'undefined') breedPicker($('#pe-breed'), () => (BREEDS[pet.animal] ? pet.animal : ''));
  const FIELD_LABEL = { breed: 'giống', sex: 'giới tính', birth: 'ngày sinh', color: 'màu lông', microchip: 'số microchip', marks: 'đặc điểm nhận dạng', health: 'dị ứng / bệnh nền / thuốc' };
  PetRules.PLACE.forEach((k) => { FIELD_LABEL[k] = 'nơi đang nuôi'; });   // the 4 place fields share one label and one history entry
  $('#pp-edit-open').addEventListener('click', () => {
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
    PetRules.PLACE.forEach((k) => { EF[k].value = pet[k] || ''; });   // sample pets have none: empty
    EDIT.clear();
    editDlg.showModal();
    EF.name.focus();
  });
  $('#pp-edit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!EDIT.ok()) return;
    const next = {
      name: EF.name.value.trim(), breed: EF.breed.value.trim(), sex: EF.sex.value, birth: EF.birth.value,
      weightKg: parseKg(EF.weightKg.value) || null,   // null = still no weight (only when the pet had none)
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
    paintList();
    paintPet();
    showToast(`Đã lưu hồ sơ ${pet.name}.`);
  });

  // 4i'. "Ảnh của bé" dialog (click the header photo): upload or pick a built-in image (same
  // species first); "Bỏ ảnh" goes back to the colour box. Saved in mypet_pet_edits[id].photo;
  // data.js re-checks it on read (petPhotoOk), so every page drawing with petPic() sees it.
  const picDlg = $('#pp-pic');
  let picDraft = '';
  function paintPicDraft() {
    // No id passed, so petPic does not fall back to the saved photo while the draft is "no photo"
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

  // 4j. "Thêm vào sổ sức khỏe" dialog: 4 types share one form.
  // Vaccination → rec.vaccines · visit / medicine / test → care.health
  const REC_FORM = {
    vaccination: { title: 'Thêm mũi tiêm / tẩy giun', name: 'Loại mũi', ph: 'VD: Vắc xin dại, Tẩy giun', date: 'Ngày thực hiện', next: 'Hạn nhắc lại' },
    visit: { title: 'Thêm lần khám', name: 'Lý do khám', ph: 'VD: Khám tổng quát, khám da', date: 'Ngày khám', note: 'Kết luận, chỉ định' },
    medicine: { title: 'Thêm thuốc đang / đã dùng', name: 'Tên thuốc', ph: 'VD: Thuốc nhỏ tai', date: 'Ngày bắt đầu', next: 'Ngày kết thúc', note: 'Ghi chú' },
    'lab-test': { title: 'Thêm kết quả xét nghiệm', name: 'Tên xét nghiệm', ph: 'VD: Xét nghiệm máu tổng quát', date: 'Ngày xét nghiệm', note: 'Kết quả' }
  };
  const recDlg = $('#pp-rec');
  const RF = $('#pp-rec-form').elements;
  let recTodo = null;   // opened from a task's "Ghi lại": saving ticks that task
  const recType = () => RF.type.value;
  const REC = dialogForm($('#pp-rec-form'), 'pr', {
    name: () => (RF.name.value.trim() ? '' : `Nhập ${REC_FORM[recType()].name.toLowerCase()}.`),
    date: () => {
      const v = RF.date.value;
      if (!v) return `Chọn ${REC_FORM[recType()].date.toLowerCase()}.`;
      if (v > today()) return recType() === 'vaccination' ? 'Ngày thực hiện không được sau hôm nay. Lịch sắp tới ghi ở ô Hạn nhắc lại.' : 'Ngày không được sau hôm nay. Việc sắp tới hãy tạo nhắc nhở.';
      return '';
    },
    next: () => {
      const t = recType();
      if (!RF.next.value || !RF.date.value || (t !== 'vaccination' && t !== 'medicine')) return '';
      if (t === 'vaccination' && RF.next.value <= RF.date.value) return 'Hạn nhắc lại phải sau ngày thực hiện.';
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
    if (t === 'vaccination') RF.name.setAttribute('list', 'vac-kinds'); else RF.name.removeAttribute('list');
    REC.clear();
  }
  $('#pp-rec-form').addEventListener('change', (e) => { if (e.target.name === 'type') setRecType(e.target.value); });
  function openRec(type = hbFilter === 'all' ? 'vaccination' : hbFilter, name = '', todoId = null) {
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
    if (t === 'vaccination') {
      rec.vaccines.unshift({ id: 'v' + Date.now().toString(36), name, date: RF.date.value, next: RF.next.value, place: RF.place.value.trim() });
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

  // 4l. Own reminders: shown in the overview tasks and the health book's upcoming list. The demo only shows
  // them on the page; real SMS / email / app alerts need the backend (per the "Nhắc lịch qua" switches).
  const remDlg = $('#pp-remind');
  const MF = $('#pp-remind-form').elements;
  let remEditing = null;   // null = new
  const REM = dialogForm($('#pp-remind-form'), 'pm', {
    at: () => {
      if (!ISO_MIN.test(MF.at.value)) return 'Chọn ngày và giờ nhắc.';
      const unchanged = remEditing && remEditing.at === MF.at.value;   // editing an overdue reminder without changing its time is still allowed
      if (!unchanged && MF.at.value < careNow()) return 'Thời gian nhắc phải sau bây giờ.';
      return '';
    },
    title: () => (MF.title.value.trim() ? '' : 'Nhập việc cần nhắc, VD: Cho uống thuốc.')
  });
  const CHANNEL = { sms: 'SMS', email: 'Email', app: 'Thông báo trong app' };
  // day = 'yyyy-mm-dd' (from the care calendar): a new
  // reminder starts at 9:00 that day (in one hour if today)
  function openRemind(id = null, day = '') {
    if (!remDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp tạo nhắc nhở.'); return; }
    remEditing = id ? care.reminders.find((r) => r.id === id) || null : null;
    $('#pp-remind-form').reset();
    $('#pp-remind-title').textContent = remEditing ? 'Sửa nhắc nhở' : `Tạo nhắc nhở cho ${pet.name}`;
    $('#pm-submit').textContent = remEditing ? 'Lưu thay đổi' : 'Tạo nhắc nhở';
    $('#pm-delete').hidden = !remEditing;
    const soon = new Date(Date.now() + 36e5);   // default: one hour from now, whole minutes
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
  // pet-profile.html?pet=…&remind=yyyy-mm-dd ("+ Nhắc nhở ngày này" on the care
  // calendar) opens a new reminder for that day, then drops ?nhac from the URL
  const askDay = new URLSearchParams(location.search).get('remind');
  if (ISO_DAY.test(askDay || '') && askDay >= today()) {
    setTimeout(() => openRemind(null, askDay));
    try { history.replaceState(null, '', `?pet=${pet.id}`); } catch (e) { /* some browsers block it on file:// */ }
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
    paintOverview(); paintLog();
    showToast(remEditing ? 'Đã lưu nhắc nhở.' : `Đã tạo nhắc nhở lúc ${careStamp(data.at)}.`);
  });
  $('#pm-delete').addEventListener('click', () => {
    if (!remEditing) return;
    const r = remEditing;
    const at = care.reminders.indexOf(r);
    const repaint = () => { saveCare(); saveRec(); paintOverview(); paintLog(); };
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

  // 4m. Diary: own posts (editable) and sample posts, newest on top.
  // Photos are cropped to 520 × 520 JPEG and stored with the post.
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
  let diaryPhoto = '';   // data URL of the photo picked in the dialog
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
    if (!saveCare()) {   // usually the photo: browser storage (~5 MB) is full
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

  // 4n. PetID card: front = public info, back = QR that opens petid-lookup.html?code=…. The QR
  // is drawn in the browser with qrcode-generator (CDN); if the library fails, the back shows
  // only the code text. The QR is always dark on white (dark mode too) so scanners read it.
  const cardDlg = $('#pp-petcard');
  const lookupUrl = () => new URL(`petid-lookup.html?code=${encodeURIComponent(pet.petId)}`, location.href).href;
  function makeQr(text) {
    if (typeof qrcode !== 'function') return null;
    try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q; } catch (e) { return null; }
  }
  function qrSvg(q) {
    const n = q.getModuleCount();
    const size = n + 8;   // 4-module quiet zone on each side (QR standard)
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

  // 4k. Share the profile with a vet + "Thêm" menu (transfer / gift, rehoming post)
  function setShare(open) {
    $('#share-box').hidden = !open;
    $('#share-toggle').setAttribute('aria-expanded', String(open));
  }
  $('#share-toggle').addEventListener('click', () => {   // inside the "Thêm" menu: close it and open the share box under the header
    const open = $('#share-box').hidden;
    setMenu(false);
    setShare(open);
    (open ? $('#share-copy') : moreBtn).focus();
  });
  $('#share-copy').addEventListener('click', () => {
    // BACKEND: docs/api.md#pet-care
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

  // 4l. Delete a pet ("Thêm" menu). Wipes the pet's own data and cannot be undone, so
  // askConfirm first. Blocked while the pet has open work involving other people (the
  // message says what to finish first), or when it is the only pet (calendar, expenses,
  // booking… need at least one). Sample pets are only hidden (PetsDeleted in data.js).
  function petBlockers(p) {
    const out = [];
    if (readList('mypet_adopt_my_posts').some((x) => x && x.fromPet === p.id)) {
      out.push('Tin cho nuôi đang đăng: bấm "Gỡ tin" ở trang tin (mục Nhận nuôi).');
    }
    // Old lost posts without a pet id (fromPet): match by name
    const lost = readObj('mypet_lost_mine').posts;
    if (Array.isArray(lost) && lost.some((x) => x && x.kind === 'lost' && x.status === 'lost' && (x.fromPet ? x.fromPet === p.id : x.name === p.name))) {
      out.push('Tin báo mất chưa đóng: bấm "Đã tìm thấy bé" hoặc "Gỡ tin" ở trang tin (mục Thất lạc).');
    }
    if (pendingTransfers().some((t) => t.pet === p.id)) {
      out.push('Yêu cầu chuyển chủ đang chờ: bấm "Hủy yêu cầu" ở trang Chuyển chủ.');
    }
    // Old appointments without petId: match the "Name · …" prefix
    const d = today();
    if (readList('mypet_appointments').some((a) => a && ['pending', 'confirmed'].includes(a.status) && a.date >= d
      && (a.petId ? a.petId === p.id : typeof a.pet === 'string' && a.pet.startsWith(`${p.name} · `)))) {
      out.push('Lịch hẹn thú y sắp tới: bấm "Hủy lịch" ở Tài khoản › Lịch hẹn thú y.');
    }
    return out;
  }
  // The pet's own data, stored by id. Posts, applications and
  // appointments are blocked above, so they need no wipe here.
  function wipePetData(id) {
    [PET_REC_KEY, CARE_KEY, PET_EDITS_KEY].forEach((key) => {
      const all = readObj(key);
      if (id in all) { delete all[id]; writeJSON(key, all); }
    });
    const ex = readObj(EXPENSE_KEY);
    if (Array.isArray(ex.items)) { ex.items = ex.items.filter((x) => !x || x.pet !== id); writeJSON(EXPENSE_KEY, ex); }
    writeJSON(PET_ORDER_KEY, readList(PET_ORDER_KEY).filter((x) => x !== id));
    const members = readList('mypet_members');   // per-pet member permissions (account.js section 9)
    if (members.length) {
      members.forEach((m) => { if (m && m.perms && typeof m.perms === 'object') delete m.perms[id]; });
      writeJSON('mypet_members', members);
    }
    if (lastPet() === id) { try { localStorage.removeItem(LAST_PET_KEY); } catch (e) { } }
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
      try { history.replaceState(null, '', `?pet=${next.id}`); } catch (err) { /* some browsers block it on file:// */ }
      selectPet(next.id);
      paintList();
      $('#pp-name').focus();
      showToast(`Đã xóa hồ sơ ${p.name}.`);
    });
  });

  paintList();
  paintPet();
}

/* Breed picker (searchable combobox). An input with role="combobox" and a role="listbox" list (ARIA
   "editable combobox with list autocomplete" pattern). Typing filters without diacritics ("phoc
   soc" → Phốc sóc; other names like "pomeranian" match too); ↓ ↑ move, Enter picks, Esc closes.
   Breeds outside the list can still be typed (the input value is what gets saved). speciesOf()
   returns the current species code ('dog', 'cat'…). Lists: BREEDS + BREED_EXTRA in breed-data.js. */
function breedPicker(input, speciesOf) {
  const box = input.closest('.bp');
  const list = $('[role="listbox"]', box);
  let shown = [];   // options in view, in screen order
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
    input.dispatchEvent(new Event('input', { bubbles: true }));   // update the preview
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
      e.preventDefault();   // do not submit the form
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
  list.addEventListener('mousedown', (e) => e.preventDefault());   // clicking an option or the arrow keeps focus in the input (blur closes the list)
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

  // Species changed: a breed picked from the old species' list no longer fits, so clear it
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

/* 5. Create page (2 steps: info → health & PetID). Every
   pet gets a PetID on create; there is no "Để sau" option. */
if ($('[data-profile="add"]')) {
  const form = $('#pet-form');
  const steps = $$('.rstep', form);
  let current = 0;

  // Species cards from PET_SPECIES (the only species table: label,
  // background, breed hint, species that need a typed name). Cat by default.
  $('#sp-grid').innerHTML = PET_SPECIES.map((s) => `<label class="sp-card"><input type="radio" name="species" value="${s.id}"${s.id === 'cat' ? ' checked' : ''}>`
    + `<span class="sp-card__dot" style="background:${s.bg}">${s.img ? `<img src="${esc(s.img)}" alt="" loading="lazy" onerror="this.replaceWith(${esc(JSON.stringify(s.dot))})">` : esc(s.dot)}</span>${esc(s.label)}</label>`).join('');
  const spOf = () => petSpecies($('input[name="species"]:checked').value);

  // The owner is the logged-in account (Account in layout.js), never asked in the form.
  // Logged out shows a login prompt (login.html?next=add-pet.html comes back here).
  // BACKEND: docs/api.md#pets (the server ties the new pet to the logged-in account)
  if (!Account.loggedIn()) {
    $('#pet-layout').hidden = true;
    $('#pet-gate').hidden = false;
  }
  // "Chủ nuôi" row and the missing-phone note (a reminder only, never a block: email
  // sign-ups have no phone). Redrawn when another tab saves mypet_owner (storage event)
  // or this tab regains focus, so adding a phone on account.html keeps the form.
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
  // Field rules: PetRules in data.js (shared with the edit
  // dialog). Max lengths are set here, not in the HTML.
  PetRules.limit({ name: form.petName, breed: form.breed, speciesLabel: form.wildName, color: form.color,
    microchip: form.chip, marks: form.marks, health: form.allergy, placeWard: form.placeWard, placeAddress: form.placeAddress });
  // "Nơi đang nuôi": options from VN_PROVINCES + PetRules.PLACE_KINDS (data.js)
  const optionsHTML = (list) => list.map((v) => `<option>${esc(v)}</option>`).join('');
  form.placeProvince.insertAdjacentHTML('beforeend', optionsHTML(VN_PROVINCES));
  form.placeKind.insertAdjacentHTML('beforeend', optionsHTML(PetRules.PLACE_KINDS));
  // "Dùng địa chỉ chủ nuôi" copies province / ward / address from the account
  // (mypet_owner). The account province is free text ("Thành phố Hà Nội", "ha noi"…), so
  // match it against VN_PROVINCES without diacritics; no match leaves the province empty.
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
    // Check every field in the step: required, format (weight, microchip, date)
    runChecks();
    const bad = $$('input, select, textarea', steps[current]).find((f) => !f.checkValidity());
    if (!bad) return true;
    const fold = bad.closest('details');
    if (fold) fold.open = true;   // invalid field inside a collapsed "Thêm thông tin": open it so the field and message show
    bad.reportValidity();
    return false;
  }
  $('#btn-next').addEventListener('click', () => {
    if (!stepValid()) return;
    showStep(current + 1);
  });
  $('#btn-back').addEventListener('click', () => showStep(current - 1));

  // Avatar: square 320 × 320 JPEG (same as on the profile page), previewed and saved with the pet
  let avatarData = '';
  let avatarTurn = 0;   // a newer pick while the previous one is still processing: keep only the last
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

  // Vaccine log: ticking a row shows its date field
  $$('[data-vac]').forEach((cb) => cb.addEventListener('change', () => {
    const date = cb.closest('.vac-row').querySelector('input[type="date"]');
    date.hidden = !cb.checked;
    if (cb.checked) date.focus();
  }));

  // QR tag price = shop product id 5 (shop-data.js, sample price). Without shop data, no price shows.
  const tagItem = typeof shopProduct === 'function' ? shopProduct(5) : null;
  if (tagItem) $('#tag-price').innerHTML = ` · ${esc(money(tagItem.price))} <span class="tag tag--sample">Giá mẫu</span>`;

  // Breed list for the selected species
  const breedSpeciesChanged = breedPicker($('#breed-input'), () => $('input[name="species"]:checked').value);

  // Update the UI from the choices and the preview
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
    // Profile completeness: 8 fields that help find a lost pet or inform a vet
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

  // Create: save the pet (PetsCreated in data.js, so it shows on pet-profile.html and every
  // page using ACCOUNT_PETS, and can be looked up by PetID) plus shots and the first weight
  // in mypet_pet_records. If saving fails (storage full), show an error and keep the form.
  const VAC_NAME = { rabies: 'Vắc xin dại', multi: 'Vắc xin phòng nhiều bệnh', worm: 'Tẩy giun', flea: 'Phòng ve, rận' };
  const made = [];   // pets created during this visit (listed on the done screen)
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!stepValid()) return;
    // BACKEND: docs/api.md#pets. The demo makes the pet id and PetID (MP- + 32 hex chars) itself.
    const hex = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    const sp = spOf();
    const pet = {
      id: `p-${Date.now().toString(36)}${hex.slice(0, 4).toLowerCase()}`,
      name: form.petName.value.trim(),   // required, so never empty here
      animal: sp.id,   // filter group (species) and background come from PET_SPECIES on load (data.js)
      speciesLabel: (sp.wild && form.wildName.value.trim()) || sp.label,
      breed: (!sp.wild && form.breed.value.trim()) || 'Chưa rõ',
      sex: form.gender.value || 'Chưa rõ',
      birth: form.birth.value,
      weightKg: PetRules.kg(form.weight.value) || null,   // null = no weight yet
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
    if (form.tag.checked) Cart.add(5, 1);   // PetID QR tag (shop product id 5) into the cart

    made.push(pet);
    $('#done-name').textContent = pet.name;
    $('#done-id').textContent = pet.petId;
    $('#done-text').textContent = `Mã QR đã sẵn sàng trong hồ sơ.${form.tag.checked ? ' Thẻ đeo QR đã được thêm vào giỏ hàng Petshop.' : ''} Bạn có thể bổ sung sổ tiêm và giấy tờ bất cứ lúc nào.`;
    $('#done-view').href = `pet-profile.html?pet=${pet.id}`;   // id matches p-[a-z0-9] (PetsCreated.ok)
    $('#done-view').textContent = `Xem hồ sơ ${pet.name}`;
    $('#done-list').hidden = made.length < 2;
    $('#done-pets').innerHTML = made.map((p) => `<li><a href="pet-profile.html?pet=${p.id}">${esc(p.name)}<span>${esc(p.speciesLabel)}</span></a></li>`).join('');
    form.hidden = true;
    $('#report-aside').hidden = true;
    $('#report-done').hidden = false;
    $('#report-done h1').focus();
  });

  // Create another: clear the form, keep the species, go to step 1, focus the name field
  $('#btn-again').addEventListener('click', () => {
    const keep = $('input[name="species"]:checked').value;
    form.reset();
    $$('input[name="species"]').forEach((r) => { r.checked = r.value === keep; });
    runChecks();   // empty form: clear old messages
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

/* 6. Transfer / gift page (3 steps: pet → new owner → review & send) */
// Pets come from ACCOUNT_PETS. ?pet=milo preselects a pet ("Chuyển nhượng, tặng" on the profile).
// Sent requests are kept in the browser: mypet_transfers = [{ code, pet, name, phone, email, hasAccount,
// date, note, sentAt }]. One pending request per pet: sending again for the same pet replaces the old one.
// BACKEND: docs/api.md#transfers
if ($('[data-profile="transfer"]')) {
  const form = $('#tr-form');
  const F = form.elements;   // use F.name, F.date… (form.name is the form's own name, not the "name" field)
  const steps = $$('.rstep', form);
  const me = Account.get();
  let current = 0;
  let sentCode = '';

  if (!Account.loggedIn()) {
    $('#tr-layout').hidden = true;
    $('#tr-gate').hidden = false;
    $('a', $('#tr-gate')).href = loginUrl('pet-transfer.html' + location.search);   // come back to the same pet after login
  }

  const loadTransfers = pendingTransfers;
  const saveTransfers = (list) => writeJSON(TRANSFER_KEY, list);
  const today = isoDay();
  const maxDay = isoDay(new Date(Date.now() + 365 * 864e5));   // handover within one year
  const vnDate = (iso) => (iso ? iso.split('-').reverse().join('/') : '');

  // 6a. Pending requests (each with "Hủy yêu cầu") above the pet cards; a pet with a pending request is marked.
  function paintPets() {
    const picked = ($('#tr-pets input:checked') || {}).value;   // F.pet is undefined until the cards exist
    const pending = loadTransfers().filter((t) => accountPet(t.pet));
    const waiting = {};
    pending.forEach((t) => { waiting[t.pet] = t; });
    $('#tr-pending').hidden = !pending.length;
    $('#tr-pending').innerHTML = pending.length ? `<h2>Yêu cầu đang chờ chủ mới xác nhận</h2><ul>${pending.map((t) => `
      <li><span><strong>${esc(accountPet(t.pet).name)}</strong> → ${esc(t.name || 'chủ mới')} · ${esc(t.code)}${/^\d{4}-\d{2}-\d{2}$/.test(t.date || '') ? ` · bàn giao ${vnDate(t.date)}` : ''}</span>
        <button type="button" class="btn-link" data-tr-cancel="${esc(t.code)}">Hủy yêu cầu</button></li>`).join('')}</ul>` : '';
    $('#tr-pets').innerHTML = ACCOUNT_PETS.map((p) => `
      <label class="choice choice--text tr-pet">
        <input type="radio" name="pet" value="${p.id}"${p.id === picked ? ' checked' : ''}>
        ${petPic(p, 'tr-pet__img')}
        <span><strong>${esc(p.name)}</strong><em>${esc(p.speciesLabel)} · ${esc(p.breed)}</em>
          ${waiting[p.id] ? '<em class="tr-pet__wait">Đang chờ chủ mới xác nhận. Gửi lại sẽ thay yêu cầu cũ.</em>' : ''}</span>
      </label>`).join('');
  }
  $('#tr-pending').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tr-cancel]');
    const t = b && loadTransfers().find((x) => x.code === b.dataset.trCancel);
    if (!t) return;
    cancelTransfer(t, accountPet(t.pet).name).then((ok) => {
      if (!ok) return;
      paintPets();
      ($('#tr-pending button') || $('#tr-pets input:checked') || $('#tr-pets input')).focus();
      showToast(`Đã hủy yêu cầu ${t.code}. ${accountPet(t.pet).name} vẫn ở trong hồ sơ của bạn.`);
    });
  });
  const want = accountPet(new URLSearchParams(location.search).get('pet'));
  paintPets();
  if (want) $(`#tr-pets input[value="${want.id}"]`).checked = true;

  F.date.min = today;
  F.date.max = maxDay;
  if (!F.date.value) F.date.value = today;

  // 6a'. Look up the new owner's phone: with a MyPet account the request goes to the
  // account, otherwise an invite SMS. The user does not choose (a wrong pick would send the
  // request to nobody). Demo: a few sample accounts. BACKEND: docs/api.md#transfers
  // → { exists, maskedName } (masked name only, nothing else about the other person).
  const DEMO_USERS = { '0987654321': 'Trần Minh Châu', '0912345678': 'Nguyễn Thu Hà' };
  const maskName = (n) => n.replace(/(\S)\S*$/, '$1***');   // "Trần Minh Châu" → "Trần Minh C***"
  const lookupPhone = (v) => (isPhone(v) && !(me.ownerPhone && v === phoneDigits(me.ownerPhone))
    ? { valid: true, user: DEMO_USERS[v] ? maskName(DEMO_USERS[v]) : '' } : { valid: false, user: '' });

  // 6b. Per-field checks: return the error message, '' = valid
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
  // A field with an error is re-checked as the user types
  form.addEventListener('input', (e) => {
    const k = e.target.name;
    if (RULES[k] && target(k).getAttribute('aria-invalid') === 'true') setErr(k, RULES[k]());
  });

  // 6c. Steps (same as the adoption application)
  function showStep(i, focus = true) {
    current = i;
    paintSteps(i, { steps, stepper: '#tr-stepper', back: '#tr-back', next: '#tr-next', submit: '#tr-submit' });
    if (i === steps.length - 1) paintSummary();
    if (focus) {
      const legend = $(':scope > legend', steps[i]);
      legend.tabIndex = -1;
      legend.focus();   // screen readers read the new step name; the page scrolls to the step
    }
  }
  const next = () => { if (stepOk()) showStep(current + 1); };
  $('#tr-next').addEventListener('click', next);
  $('#tr-back').addEventListener('click', () => showStep(current - 1));

  // 6d. "Xem trước yêu cầu" panel (right) and the review table on step 3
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
    const lk = $('#tr-lookup');   // lookup result, shown under the field once the number is valid
    lk.hidden = !d.phoneOk;
    lk.classList.toggle('is-found', d.hasAccount);
    lk.textContent = !d.phoneOk ? '' : d.hasAccount
      ? `✓ Số này đã có tài khoản MyPet: ${d.accountName}. Yêu cầu sẽ gửi vào tài khoản này.`
      : 'Số này chưa có tài khoản MyPet. MyPet sẽ nhắn lời mời tạo tài khoản tới số này.';
    const img = $('#tr-pv-img');
    img.style.backgroundColor = d.pet ? d.pet.bg : '';
    img.innerHTML = d.pet && d.pet.photo ? `<img src="${d.pet.photo}" alt="">` : esc(d.pet ? Array.from(d.pet.name)[0] : 'Ảnh');   // photo already checked in data.js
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

  // 6e. Send
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (current !== steps.length - 1) { next(); return; }   // Enter on steps 1–2 means "Tiếp tục" and never skips the review step
    const bad = STEP_FIELDS.findIndex((f) => f.some((k) => RULES[k]()));
    if (bad !== -1) { showStep(bad, false); stepOk(bad); return; }   // safety net: go back to the step with an error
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
    const t = loadTransfers().find((x) => x.code === sentCode);
    if (!t) return;
    cancelTransfer(t, accountPet(t.pet).name).then((ok) => {
      if (!ok) return;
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

/* 7. Care calendar (pet-calendar.html). Week / month view of every pet's tasks (careEvents
   in 3b), filtered by pet; clicking a day shows its details on the right. ?view=week|month ·
   ?day=yyyy-mm-dd · ?pet=milo. View only: tasks are added and edited on each pet's profile. */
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
    view: q.get('view') === 'week' ? 'week' : 'month',
    day: validDay(q.get('day')) ? q.get('day') : TODAY,
    pet: accountPet(q.get('pet')) ? q.get('pet') : 'all'
  };
  // View only, so events are computed once on load
  const ALL = ACCOUNT_PETS.flatMap((p) => careEvents(p.id))
    .sort((a, b) => a.date.localeCompare(b.date) || (ORDER[a.state] - ORDER[b.state]) || a.time.localeCompare(b.time));
  const petOf = (id) => accountPet(id) || { name: id, bg: 'var(--surface-2)' };
  const shown = () => ALL.filter((e) => st.pet === 'all' || e.pet === st.pet);

  function range() {
    if (st.view === 'week') { const s = monday(st.day); return [s, addDays(s, 6)]; }
    const f = parse(`${st.day.slice(0, 7)}-01`);
    const last = isoDay(new Date(f.getFullYear(), f.getMonth() + 1, 0));   // day 0 of next month = last day of this month
    return [monday(isoDay(f)), addDays(monday(last), 6)];
  }
  function label() {
    if (st.view === 'month') return `Tháng ${Number(st.day.slice(5, 7))}/${st.day.slice(0, 4)}`;
    const [s, e] = range();
    return s.slice(0, 7) === e.slice(0, 7) ? `${Number(s.slice(8))} – ${dmy(e)}` : `${dmy(s).slice(0, 5)} – ${dmy(e)}`;
  }
  function writeUrl() {
    const p = new URLSearchParams();
    if (st.view === 'week') p.set('view', 'week');
    if (st.day !== TODAY) p.set('day', st.day);
    if (st.pet !== 'all') p.set('pet', st.pet);
    try { history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname); } catch (e) { /* some browsers block it on file:// */ }
  }

  function paintBar() {
    $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === st.view)));
    const unit = st.view === 'week' ? 'Tuần' : 'Tháng';
    $('#cal-prev').setAttribute('aria-label', `${unit} trước`);
    $('#cal-next').setAttribute('aria-label', `${unit} sau`);
    $('#cal-label').textContent = label();
    $('#cal-pets').innerHTML = [`<button type="button" class="chip" data-pet="all" aria-pressed="${st.pet === 'all'}">Tất cả bé</button>`]
      .concat(ACCOUNT_PETS.map((p) => `
        <button type="button" class="chip ex-pet-chip" data-pet="${p.id}" aria-pressed="${st.pet === p.id}">${petPic(p, 'ex-dot')}${esc(p.name)}</button>`)).join('');
  }

  function chip(e) {
    const { bg, fg } = KIND[e.kind] || KIND.visit;
    const p = petOf(e.pet);
    return `<span class="cal-chip cal-chip--${e.state}" style="--k-bg:${bg};--k-fg:${fg}">${petPic(p, 'cal-chip__pet')}${esc(e.title)}</span>`;
  }
  function paintGrid() {
    const [s, e] = range();
    const evs = shown();
    const max = st.view === 'week' ? 6 : 2;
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
        <button type="button" class="cal-day${st.view === 'month' && d.slice(0, 7) !== month ? ' is-out' : ''}${d === TODAY ? ' is-today' : ''}" data-day="${d}"
          aria-pressed="${d === st.day}" tabindex="${d === st.day ? 0 : -1}" aria-label="${say}">
          <span class="cal-day__n">${st.view === 'week' ? `<small>${DOW_SHORT[dt.getDay()]}</small>` : ''}${dt.getDate()}</span>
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
      kind: KIND[e.kind] ? e.kind : 'visit', title: e.title, due, level, done: false,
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
    // New reminder for the selected day (never a past day): opens
    // the filtered pet's profile, or the first pet for "Tất cả bé"
    const remindPet = st.pet !== 'all' ? st.pet : ACCOUNT_PETS[0].id;
    $('#cal-remind').hidden = st.day < TODAY;
    $('#cal-remind').href = `pet-profile.html?pet=${remindPet}&remind=${st.day}`;
    $('#cal-remind').textContent = st.pet !== 'all' ? `+ Nhắc nhở cho ${petOf(st.pet).name}` : '+ Nhắc nhở ngày này';
    $('#cal-day').innerHTML = day.length ? day.map((e) => row(e, false)).join('')
      : '<li class="pp-empty">Không có việc nào trong ngày này.</li>';
    const [s, e] = range();
    const rest = evs.filter((x) => x.date >= s && x.date <= e && x.date !== st.day && (x.state === 'todo' || x.state === 'late'));
    $('#cal-rest-h').textContent = `Việc cần làm khác trong ${st.view === 'week' ? 'tuần' : 'tháng'}`;
    $('#cal-rest').innerHTML = rest.length ? rest.map((x) => row(x, true)).join('')
      : `<li class="pp-empty">Không còn việc cần làm nào khác trong ${st.view === 'week' ? 'tuần' : 'tháng'} này.</li>`;
  }
  function paint() { paintBar(); paintGrid(); paintAgenda(); writeUrl(); }

  function selectDay(d, focus) {
    const [s, e] = range();
    const out = st.view === 'month' ? d.slice(0, 7) !== st.day.slice(0, 7) : d < s || d > e;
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
    if (st.view === 'week') st.day = addDays(st.day, 7 * n);
    else {
      const d = parse(`${st.day.slice(0, 7)}-01`);
      const first = isoDay(new Date(d.getFullYear(), d.getMonth() + n, 1));
      st.day = first.slice(0, 7) === TODAY.slice(0, 7) ? TODAY : first;   // back to this month selects today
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