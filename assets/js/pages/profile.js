/* =========================================================
   HỒ SƠ THÚ CƯNG – TƯƠNG TÁC (dùng cho 3 trang)
   pet-profile.html (danh sách bé bên trái + hồ sơ bé đang chọn, 5 tab) · add-pet.html (tạo hồ sơ 3 bước)
   · pet-transfer.html (chuyển chủ / tặng, 3 bước). my-pets.html cũ chỉ còn tự chuyển sang pet-profile.html.
   Header/footer, $, esc, showToast… lấy từ assets/js/core/layout.js. Bé lấy từ ACCOUNT_PETS (data.js).
   Dữ liệu dưới đây là mẫu: [placeholder] là chỗ chờ dữ liệu thật từ backend.
   1. Dữ liệu mẫu từng bé      3. Việc sắp tới                  5. Trang tạo hồ sơ
   2. Lưu trong trình duyệt    4. Trang hồ sơ thú cưng          6. Trang chuyển chủ / tặng
   ========================================================= */

/* ---------- 1. DỮ LIỆU MẪU (khóa = id của bé trong ACCOUNT_PETS) ---------- */
// kind: màu nhãn bên trái · level: mức gấp (màu nhãn hạn)
// [nền, chữ] – dùng biến màu ở đầu style.css nên chế độ tối tự đổi theo
const KIND = { TIÊM: ['var(--orange-bg)', 'var(--orange-text)'], GIUN: ['var(--warn-bg)', 'var(--warn-text)'], MUA: ['var(--mint)', 'var(--green-darker)'], KHÁM: ['var(--tint)', 'var(--navy)'],
  NHẮC: ['var(--info-bg)', 'var(--info-text)'], THUỐC: ['var(--amber-bg)', 'var(--amber-text)'], XN: ['var(--surface-2)', 'var(--text-2)'] };
const DUE = { urgent: ['var(--orange-bg)', 'var(--orange-text)'], soon: ['var(--warn-bg)', 'var(--warn-text)'], ok: ['var(--ok-bg)', 'var(--ok-darker)'], later: ['var(--surface-2)', 'var(--text-2)'] };
// href = link của nút · vac = nút "Ghi lại": mở hộp "Thêm mũi" điền sẵn loại, ghi xong thì việc này tự tick xong
const TODOS = [
  { id: 1, pet: 'milo', kind: 'TIÊM', title: 'Tiêm nhắc lại vắc xin dại', when: 'Hạn [ngày]', due: 'Còn 6 ngày', level: 'urgent', action: 'Đặt lịch', href: 'vet-booking.html?pet=milo' },
  { id: 2, pet: 'mochi', kind: 'GIUN', title: 'Tẩy giun định kỳ', when: 'Hạn [ngày]', due: 'Còn 12 ngày', level: 'soon', action: 'Ghi lại', vac: 'Tẩy giun' },
  { id: 3, pet: 'milo', kind: 'MUA', title: 'Hạt khô sắp hết (túi 8 kg)', when: 'Mua lần trước [ngày]', due: 'Khoảng 1 tuần', level: 'ok', action: 'Mua lại', href: 'product.html?id=22', done: true },
  { id: 4, pet: 'mochi', kind: 'KHÁM', title: 'Khám sức khỏe định kỳ', when: 'Gợi ý theo hồ sơ', due: 'Tháng sau', level: 'later', action: 'Đặt lịch', href: 'vet-booking.html?pet=mochi' },
  { id: 5, pet: 'milo', kind: 'GIUN', title: 'Tẩy giun định kỳ', when: 'Hạn [ngày]', due: 'Còn 20 ngày', level: 'soon', action: 'Ghi lại', vac: 'Tẩy giun' },
  { id: 6, pet: 'milo', kind: 'KHÁM', title: 'Khám sức khỏe định kỳ', when: 'Gợi ý theo hồ sơ', due: 'Tháng sau', level: 'later', action: 'Đặt lịch', href: 'vet-booking.html?pet=milo' },
  { id: 7, pet: 'bong', kind: 'KHÁM', title: 'Khám sức khỏe định kỳ', when: 'Gợi ý theo hồ sơ', due: 'Tháng sau', level: 'later', action: 'Đặt lịch', href: 'vet-booking.html?pet=bong' }
];
const VAC_STATUS = { late: ['Quá hạn', 'tag--orange'], soon: ['Sắp đến hạn', 'tag--orange'], ok: ['Còn hiệu lực', 'tag--mint'], done: ['Đã xong', 'tag--grey'] };
// Mỗi bé: mũi tiêm mẫu, lần khám, cân nặng 6 tháng (số liệu mẫu), giấy tờ, lịch sử hồ sơ mẫu, cách nhắc lịch mặc định
const PET_SAMPLE = {
  milo: {
    vaccines: [
      { name: 'Vắc xin dại', date: '[ngày]', next: '[ngày] · còn 6 ngày', place: '[Cơ sở thú y]', status: 'soon', verified: true },
      { name: 'Vắc xin phòng nhiều bệnh (mũi nhắc lại)', date: '[ngày]', next: '[ngày]', place: '[Cơ sở thú y]', status: 'ok', verified: true },
      { name: 'Tẩy giun', date: '[ngày]', next: '[ngày]', place: 'Tự làm tại nhà', status: 'ok' },
      { name: 'Phòng ve, rận', date: '[ngày]', next: '—', place: 'Tự làm tại nhà', status: 'done' }
    ],
    visits: [
      { date: '[ngày]', title: 'Khám tổng quát', place: '[Cơ sở thú y] · BS [Tên]', note: '[Kết luận của bác sĩ]', file: 'Xem phiếu khám' },
      { date: '[ngày]', title: 'Tiêm vắc xin dại', place: '[Cơ sở thú y]', note: 'Hẹn tiêm nhắc lại sau 12 tháng', file: 'Xem sổ tiêm' },
      { date: '[ngày]', title: 'Khám da', place: '[Cơ sở thú y] · BS [Tên]', note: '[Chẩn đoán, đơn thuốc]', file: 'Xem đơn thuốc' }
    ],
    weights: [['T7', 24.5], ['T8', 25.6], ['T9', 26.4], ['T10', 27.1], ['T11', 27.6], ['T12', 28]],
    docs: [
      { name: 'Sổ tiêm phòng', meta: 'Ảnh · cập nhật [ngày]', type: 'ẢNH', bg: '#F6EFD9' },
      { name: 'Giấy chứng nhận PetID', meta: 'PDF · cấp [ngày]', type: 'PDF', bg: '#ECFAF4' },
      { name: 'Giấy tờ nguồn gốc', meta: '[Hóa đơn / giấy nhận nuôi]', type: 'ẢNH', bg: '#E6EEF8' }
    ],
    log: [['[ngày]', 'Cơ sở thú y xác nhận mũi vắc xin dại'], ['[ngày]', 'Kích hoạt PetID, đặt thẻ QR'], ['[ngày]', 'Tạo hồ sơ']],
    remind: { sms: true, email: false, app: true }
  },
  mochi: {
    vaccines: [
      { name: 'Vắc xin phòng nhiều bệnh', date: '[ngày]', next: '[ngày]', place: '[Cơ sở thú y]', status: 'ok', verified: true },
      { name: 'Tẩy giun', date: '[ngày]', next: '[ngày] · còn 12 ngày', place: 'Tự làm tại nhà', status: 'soon' }
    ],
    visits: [
      { date: '[ngày]', title: 'Khám tổng quát', place: '[Cơ sở thú y] · BS [Tên]', note: '[Kết luận của bác sĩ]', file: 'Xem phiếu khám' }
    ],
    weights: [['T7', 3.4], ['T8', 3.6], ['T9', 3.8], ['T10', 3.9], ['T11', 4.1], ['T12', 4.2]],
    docs: [{ name: 'Sổ tiêm phòng', meta: 'Ảnh · cập nhật [ngày]', type: 'ẢNH', bg: '#F6EFD9' }],
    log: [['[ngày]', 'Tạo hồ sơ']],
    remind: { sms: true, email: false, app: true }
  },
  bong: {
    vaccines: [],
    visits: [],
    weights: [['T7', 0.9], ['T8', 1.1], ['T9', 1.2], ['T10', 1.4], ['T11', 1.5], ['T12', 1.6]],
    docs: [],
    log: [['[ngày]', 'Tạo hồ sơ']],
    remind: { sms: false, email: false, app: true }
  }
};
const SHOP_FOR = { cho: 'cho', meo: 'meo', khac: 'thu-nho' };   // loài → trang Petshop (petshop-list.html?loai=…)

/* ---------- 2. LƯU TRONG TRÌNH DUYỆT (bản demo, chưa có máy chủ) ----------
   mypet_pet_edits    thông tin bé đã sửa (tên, giống, cân nặng…): đọc và gộp vào ACCOUNT_PETS ở data.js
   mypet_pet_records  = { milo: { vaccines: [mũi tự ghi], weights: [['21/12', 28.2]], log: [{ at, text }],
                                 done: { idViệc: true|false }, remind: { sms, email, app } } }
   BACKEND: PATCH /api/pets/{id} · POST /api/pets/{id}/vaccines · POST /api/pets/{id}/weights · GET /api/pets/{id}/history */
const PET_REC_KEY = 'mypet_pet_records';
const readStore = (key) => {
  try { const v = JSON.parse(localStorage.getItem(key)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; }
};
const writeStore = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* trình duyệt chặn lưu: bỏ qua */ } };
function petRecord(id) {
  const r = readStore(PET_REC_KEY)[id];
  const ok = r && typeof r === 'object';
  const isoDay = /^\d{4}-\d{2}-\d{2}$/;
  return {   // dữ liệu hỏng thì bỏ phần hỏng, không làm vỡ trang
    vaccines: ok && Array.isArray(r.vaccines) ? r.vaccines.filter((v) => v && typeof v.id === 'string' && typeof v.name === 'string' && isoDay.test(v.date)) : [],
    weights: ok && Array.isArray(r.weights) ? r.weights.filter((w) => Array.isArray(w) && typeof w[0] === 'string' && typeof w[1] === 'number') : [],
    log: ok && Array.isArray(r.log) ? r.log.filter((l) => l && typeof l.at === 'string' && typeof l.text === 'string') : [],
    done: ok && r.done && typeof r.done === 'object' ? r.done : {},
    remind: ok && r.remind && typeof r.remind === 'object' ? r.remind : null
  };
}
function savePetRecord(id, rec) { const all = readStore(PET_REC_KEY); all[id] = rec; writeStore(PET_REC_KEY, all); }
function savePetEdit(id, fields) { const all = readStore(PET_EDITS_KEY); all[id] = Object.assign({}, all[id], fields); writeStore(PET_EDITS_KEY, all); }

/* ---------- 3. VIỆC SẮP TỚI (của bé đang chọn) ---------- */
function todoHTML(t) {
  const [kBg, kColor] = KIND[t.kind];
  const [dBg, dColor] = DUE[t.level];
  const act = t.vac
    ? `<button type="button" class="todo-item__act" data-todo-vac="${t.id}">${t.action}</button>`
    : `<a class="todo-item__act" href="${t.href}">${t.action}</a>`;
  return `
    <li class="todo-item ${t.done ? 'is-done' : ''}">
      <input type="checkbox" data-id="${t.id}" ${t.done ? 'checked' : ''} aria-label="Đánh dấu xong: ${esc(t.title)}">
      <span class="todo-item__kind" style="background:${kBg};color:${kColor}">${t.kind}</span>
      <span class="todo-item__text"><strong>${esc(t.title)}</strong>${esc(t.when)}</span>
      <span class="todo-item__due" style="background:${dBg};color:${dColor}">${esc(t.due)}</span>
      ${act}
    </li>`;
}

/* ---------- 4. TRANG HỒ SƠ THÚ CƯNG (pet-profile.html?pet=…) ---------- */
if ($('[data-profile="detail"]')) {
  let pet = accountPet(new URLSearchParams(location.search).get('pet')) || ACCOUNT_PETS[0];
  let rec = petRecord(pet.id);
  let care = petCare(pet.id);   // nhật ký, nhắc nhở, bản ghi khám / thuốc / xét nghiệm (pet-care-data.js)
  const uploads = {};   // giấy tờ vừa tải lên trong lần mở trang này (demo, chưa lưu)
  const sample = () => PET_SAMPLE[pet.id] || { vaccines: [], visits: [], weights: [], docs: [], log: [], remind: { sms: false, email: false, app: true } };

  // Ngày theo giờ máy người dùng (toISOString() là giờ UTC: trước 7h sáng ở VN sẽ ra ngày hôm qua)
  const pad = (n) => String(n).padStart(2, '0');
  const isoLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => isoLocal(new Date());
  const vnDate = (iso) => iso.split('-').reverse().join('/');
  const vnNum = (n) => String(n).replace('.', ',');
  const stamp = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : `${vnDate(isoLocal(d))} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const parseKg = (v) => { const n = Number(String(v).trim().replace(',', '.')); return n > 0 && n < 200 ? Math.round(n * 100) / 100 : 0; };
  const firstChar = (s) => Array.from(s)[0] || '?';
  const row = (k, v) => `<dt>${k}</dt><dd>${v}</dd>`;
  const NONE = '<span class="muted">Chưa ghi</span>';
  const copyText = (text, okMsg) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
    .then(() => showToast(okMsg)).catch(() => showToast(text));

  function addLog(text) {
    rec.log.unshift({ at: new Date().toISOString(), text });
    rec.log = rec.log.slice(0, 50);
  }
  const saveRec = () => savePetRecord(pet.id, rec);
  const saveCare = () => savePetCare(pet.id, care);   // false = trình duyệt không cho lưu (đầy bộ nhớ…)

  // 4a. Danh sách bé (cột trái). Bấm bé khác: đổi hồ sơ ngay, không tải lại trang; link đổi thành ?pet=…
  function paintList() {
    $('#pp-count').textContent = `${ACCOUNT_PETS.length} bé`;
    $('#pp-pets').innerHTML = ACCOUNT_PETS.map((p) => `
      <li><a class="pp-pet" href="pet-profile.html?pet=${p.id}" data-pet="${p.id}"${p.id === pet.id ? ' aria-current="page"' : ''}>
        <span class="pp-pet__img" style="background:${p.bg}" aria-hidden="true">${esc(firstChar(p.name))}</span>
        <span class="pp-pet__text"><strong>${esc(p.name)}</strong><span>${esc(p.speciesLabel)} · ${esc(p.breed)}</span>
          <span class="pp-pet__id${p.petId ? '' : ' is-none'}">${p.petId ? '✓ Có PetID' : 'Chưa có PetID'}</span></span>
      </a></li>`).join('');
  }
  function selectPet(id) {
    pet = accountPet(id) || ACCOUNT_PETS[0];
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
    try { const list = JSON.parse(localStorage.getItem('mypet_transfers')); return Array.isArray(list) ? list.find((t) => t && t.pet === pet.id) : null; } catch (e) { return null; }
  }
  function paintHead() {
    const photo = $('#pp-photo');
    photo.style.background = pet.bg;
    photo.textContent = firstChar(pet.name);
    $('#pp-name').textContent = pet.name;
    $('#pp-kind').textContent = [pet.speciesLabel, pet.breed, pet.age].join(' · ');
    const last = rec.log[0];
    const lastDay = last ? isoLocal(new Date(last.at)) : '';
    const tr = pendingTransfer();
    $('#pp-badges').innerHTML =
      (pet.petId ? '<span class="tag tag--mint">✓ PetID đã kích hoạt</span>' : '<span class="tag tag--orange">Chưa có PetID</span>') +
      `<span class="tag tag--grey">${last ? `Cập nhật ${lastDay === today() ? 'hôm nay' : vnDate(lastDay)}` : 'Cập nhật [X] ngày trước'}</span>` +
      (tr ? `<span class="tag tag--orange">Đang chờ chủ mới xác nhận · ${esc(String(tr.code))}</span>` : '');
    $('#pp-id').innerHTML = pet.petId
      ? `<span>Mã PetID</span><span class="pp-code">${esc(pet.petId)}</span><span class="tag tag--sample">Mã mẫu</span><button type="button" class="btn-link" data-copy-id>Sao chép</button>`
      : '<span>Chưa đăng ký PetID</span><a href="add-pet.html">Đăng ký PetID</a>';
    $('#pp-transfer').href = `pet-transfer.html?pet=${pet.id}`;
    $('#pp-adopt').href = `adopt-post.html?pet=${pet.id}`;
    $('#pp-card-open').hidden = !pet.petId;   // chưa có PetID: không có thẻ / mã QR (dòng mã đã có link "Đăng ký PetID")
    $('#pp-cost-link').href = `pet-expenses.html?pet=${pet.id}`;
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
  function ownVacView(v) {   // mũi chủ nuôi tự ghi → cùng dạng với mũi mẫu
    let status = 'done';
    let next = '—';
    if (v.next) {
      const days = Math.round((new Date(v.next) - new Date(today())) / 864e5);
      next = `${vnDate(v.next)} · ${days >= 0 ? `còn ${days} ngày` : 'đã quá hạn'}`;
      status = days < 0 ? 'late' : days <= 30 ? 'soon' : 'ok';
    }
    return { id: v.id, name: v.name, date: vnDate(v.date), iso: v.date, next, place: v.place || 'Chủ nuôi tự ghi', status, own: true };
  }
  // Mũi tự ghi (mới nhất) lên đầu. Đã ghi mũi cùng loại thì mũi mẫu đang "Sắp đến hạn / Quá hạn" tính là đã xong.
  const vacList = () => {
    const done = new Set(rec.vaccines.map((v) => v.name.trim().toLowerCase()));
    const old = sample().vaccines.map((v) => (done.has(v.name.toLowerCase()) && (v.status === 'soon' || v.status === 'late') ? Object.assign({}, v, { status: 'done' }) : v));
    return rec.vaccines.map(ownVacView).concat(old);
  };
  const todoList = () => TODOS.filter((t) => t.pet === pet.id)
    .map((t) => Object.assign({}, t, { done: typeof rec.done[t.id] === 'boolean' ? rec.done[t.id] : !!t.done }));

  // Nhắc nhở chủ nuôi tự tạo: hạn tính theo giờ máy → nhãn hạn + mức gấp (cùng màu với Việc sắp tới)
  function remindDue(at) {
    const ms = new Date(at) - new Date();
    const day = at.slice(0, 10);
    const tmr = new Date(); tmr.setDate(tmr.getDate() + 1);
    if (ms < 0) return ['Quá hạn', 'urgent'];
    if (day === today()) return [`Hôm nay ${at.slice(11, 16)}`, 'urgent'];
    if (day === isoLocal(tmr)) return [`Ngày mai ${at.slice(11, 16)}`, 'soon'];
    const days = Math.round((new Date(day) - new Date(today())) / 864e5);
    return [`Còn ${days} ngày`, days <= 7 ? 'soon' : 'ok'];
  }
  const remindersSorted = () => care.reminders.slice().sort((a, b) => (a.done - b.done) || a.at.localeCompare(b.at));
  function remindHTML(r) {
    const [due, level] = r.done ? ['Đã xong', 'later'] : remindDue(r.at);
    const [kBg, kColor] = KIND.NHẮC;
    const [dBg, dColor] = DUE[level];
    return `
    <li class="todo-item ${r.done ? 'is-done' : ''}">
      <input type="checkbox" data-rid="${esc(r.id)}" ${r.done ? 'checked' : ''} aria-label="Đánh dấu xong: ${esc(r.title)}">
      <span class="todo-item__kind" style="background:${kBg};color:${kColor}">NHẮC</span>
      <span class="todo-item__text"><strong>${esc(r.title)}</strong>${careStamp(r.at)}${r.note ? ` · ${esc(r.note)}` : ''}</span>
      <span class="todo-item__due" style="background:${dBg};color:${dColor}">${due}</span>
      <button type="button" class="todo-item__act" data-remind-edit="${esc(r.id)}">Sửa</button>
    </li>`;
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
      <p class="pp-cost__total"><strong>${vnd(total)}</strong><span>${diffText}</span></p>
      <div class="seg-bar" aria-hidden="true">${cats.map((c) => `<i style="flex-grow:${c.total};background:var(--cat-${catSlot(c.cat)})"></i>`).join('')}</div>
      <ul class="cost-legend">${cats.map((c) => `
        <li><i style="background:var(--cat-${catSlot(c.cat)})" aria-hidden="true"></i><span>${esc(expenseCat(c.cat).label)}</span><strong>${vnd(c.total)}</strong></li>`).join('')}</ul>`;
  }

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
      row('Ngày sinh', `${pet.birth ? vnDate(pet.birth) : '[ngày/tháng/năm]'} · ${esc(pet.age)}`) +
      row('Cân nặng', esc(pet.weight)) +
      row('Màu lông', pet.color ? esc(pet.color) : NONE) +
      row('Đặc điểm nhận dạng', pet.marks ? esc(pet.marks) : NONE) +
      row('Dị ứng, bệnh nền, thuốc', pet.health ? esc(pet.health).replace(/\n/g, '<br>') : NONE);
    const items = todoList();
    const reminders = remindersSorted();
    $('#todo-list').innerHTML = items.length || reminders.length
      ? reminders.map(remindHTML).join('') + items.map(todoHTML).join('')
      : '<li class="pp-empty">Chưa có việc nào sắp tới. Bấm <strong>+ Tạo nhắc nhở</strong> để thêm.</li>';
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
      [due.style.background, due.style.color] = DUE[level];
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
  // Mọi bản ghi về cùng 1 dạng: { type, title, date (hiển thị), iso (để xếp, '' = mẫu), lines[], status?, verified?, del? }
  const medOn = (h) => !h.end || h.end >= today();
  function healthItems() {
    const vac = vacList().map((v) => ({
      type: 'tiem', title: v.name, date: v.date, iso: v.iso || '', verified: v.verified,
      lines: [v.place, v.next !== '—' ? `Nhắc lại: ${v.next}` : ''], status: VAC_STATUS[v.status],
      del: v.own ? `data-del-vac="${esc(v.id)}"` : ''
    }));
    const visits = sample().visits.map((v) => ({ type: 'kham', title: v.title, date: v.date, iso: '', lines: [v.place, v.note], file: v.file }));
    const others = care.health.concat(careSample(pet.id).health).map((h) => ({
      type: h.type, title: h.title, iso: h.id.startsWith('s-') ? '' : h.date,
      date: h.type === 'thuoc' ? `${vnDate(h.date)} → ${h.end ? vnDate(h.end) : 'chưa đặt ngày kết thúc'}` : vnDate(h.date),
      lines: h.type === 'thuoc' ? [h.dose, h.note] : [h.place, h.type === 'xet-nghiem' && h.note ? `Kết quả: ${h.note}` : h.note],
      status: h.type === 'thuoc' ? (medOn(h) ? ['Đang dùng', 'tag--mint'] : ['Đã xong', 'tag--grey']) : null,
      del: h.id.startsWith('s-') ? '' : `data-del-hb="${esc(h.id)}"`
    }));
    // Tự ghi (có ngày thật) mới nhất lên đầu, sau đó tới dữ liệu mẫu
    return vac.concat(visits, others).sort((a, b) => (b.iso || '').localeCompare(a.iso || ''));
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
          ${x.file ? `<a href="#" data-demo="Tệp đính kèm cần backend lưu trữ.">${x.file}</a>` : ''}
          ${x.del ? `<button type="button" class="btn-link pp-del" ${x.del} aria-label="Xóa ${esc(x.title)} ngày ${x.date}">Xóa</button>` : ''}
        </div>
      </li>`;
    }).join('') : `<li class="pp-empty">${hbFilter === 'all' ? 'Sổ sức khỏe còn trống.' : `Chưa có bản ghi ${HEALTH_TYPES[hbFilter].label.toLowerCase()}.`} Bấm <strong>+ Thêm bản ghi</strong> để ghi lại.</li>`;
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
      return { kind: 'NHẮC', title: r.title, when: careStamp(r.at), due, level, act: `<button type="button" class="todo-item__act" data-remind-edit="${esc(r.id)}">Sửa</button>` };
    }).concat(vacList().filter((v) => v.status === 'late' || v.status === 'soon').map((v) => ({
      kind: 'TIÊM', title: v.name, when: `Hạn ${v.next}`, due: VAC_STATUS[v.status][0], level: v.status === 'late' ? 'urgent' : 'soon',
      act: `<a class="todo-item__act" href="vet-booking.html?pet=${pet.id}">Đặt lịch</a>`
    })), care.health.concat(careSample(pet.id).health).filter((h) => h.type === 'thuoc' && medOn(h)).map((h) => ({
      kind: 'THUỐC', title: h.title, when: [h.dose, h.end ? `đến ${vnDate(h.end)}` : ''].filter(Boolean).join(' · ') || 'Đang dùng', due: 'Đang dùng', level: 'ok', act: ''
    })));
    $('#hb-next').innerHTML = rows.length ? rows.map((t) => {
      const [kBg, kColor] = KIND[t.kind];
      const [dBg, dColor] = DUE[t.level];
      return `
      <li class="todo-item">
        <span class="todo-item__kind" style="background:${kBg};color:${kColor}" aria-hidden="true">${t.kind}</span>
        <span class="todo-item__text"><strong>${esc(t.title)}</strong>${esc(t.when)}</span>
        <span class="todo-item__due" style="background:${dBg};color:${dColor}">${esc(t.due)}</span>
        ${t.act}
      </li>`;
    }).join('') : '<li class="pp-empty">Chưa có lịch nhắc sắp tới.</li>';
  }
  $('#hb-next').addEventListener('click', (e) => {
    const r = e.target.closest('[data-remind-edit]');
    if (r) openRemind(r.dataset.remindEdit);
  });
  function paintWeights() {
    const ws = sample().weights.concat(rec.weights).slice(-6);
    const max = Math.max(...ws.map((w) => w[1]), 0.1) * 1.15;
    $('#weight-bars').innerHTML = ws.map(([m, kg], i) => `
      <div class="bar ${i === ws.length - 1 ? 'is-last' : ''}" title="${esc(m)}: ${vnNum(kg)} kg">
        <b>${vnNum(kg)}</b><i style="height:${Math.round((kg / max) * 85)}%"></i></div>`).join('');
    $('#weight-labels').innerHTML = ws.map(([m]) => `<span>${esc(m)}</span>`).join('');
  }
  function paintHealth() { paintUpcoming(); paintHealthBook(); paintWeights(); }

  $('#weight-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#weight-input');
    const msg = $('#weight-msg');
    const kg = parseKg(input.value);
    if (!kg) {
      msg.textContent = 'Nhập cân nặng hợp lệ (kg), VD: 28,2';
      msg.classList.add('is-error');
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    const old = pet.weight;
    rec.weights.push([vnDate(today()).slice(0, 5), kg]);   // nhãn cột: dd/mm
    rec.weights = rec.weights.slice(-12);
    addLog(`Ghi cân nặng: ${old} → ${vnNum(kg)} kg`);
    saveRec();
    applyPetEdit(pet, { weightKg: kg });
    savePetEdit(pet.id, { weightKg: kg });
    paintWeights(); paintOverview(); paintHead(); paintLog();
    msg.classList.remove('is-error');
    input.removeAttribute('aria-invalid');
    msg.textContent = `Đã lưu ${vnNum(kg)} kg cho ${pet.name}.`;
    e.target.reset();
  });

  // 4f. Tab Hồ sơ & giấy tờ: định danh, nhắc lịch, giấy tờ
  function paintDocs() {
    $('#pp-ident').innerHTML =
      row('Mã PetID', pet.petId ? `<span class="pp-code">${esc(pet.petId)}</span> <span class="tag tag--sample">Mã mẫu</span>` : 'Chưa có · <a href="add-pet.html">Đăng ký PetID</a>') +
      row('Số microchip', pet.microchip ? `<span class="pp-code">${esc(pet.microchip)}</span>` : NONE) +
      row('Màu lông', pet.color ? esc(pet.color) : NONE) +
      row('Đặc điểm nhận dạng', pet.marks ? esc(pet.marks) : NONE);
    $('[data-card-open]').hidden = !pet.petId;
    const remind = rec.remind || sample().remind;
    $$('[data-remind]').forEach((cb) => { cb.checked = !!remind[cb.dataset.remind]; });
    $$('#doc-grid .doc').forEach((d) => d.remove());
    $('#doc-grid').insertAdjacentHTML('afterbegin', sample().docs.map((d) => `
      <a class="doc" href="#" data-demo="Xem giấy tờ cần backend lưu trữ."><span class="doc__thumb" style="background:${d.bg}">${d.type}</span>
      <span class="doc__body"><strong>${esc(d.name)}</strong><span>${esc(d.meta)}</span></span></a>`).join('') +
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
    const old = sample().log.map(([at, text]) => `<li><time>${at}</time><span>${esc(text)} <span class="tag tag--sample">Mẫu</span></span></li>`);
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
  const EDIT = dialogForm($('#pp-edit-form'), 'pe', {
    name: () => (EF.name.value.trim() ? '' : 'Nhập tên bé.'),
    breed: () => (EF.breed.value.trim() ? '' : 'Nhập giống. Không rõ thì ghi "Lai" hoặc "Chưa rõ".'),
    birth: () => {
      const v = EF.birth.value;
      if (!v) return '';
      if (v > today()) return 'Ngày sinh không được sau hôm nay.';
      if (v < '1990-01-01') return 'Ngày sinh chưa đúng, bạn kiểm tra lại năm.';
      return '';
    },
    weightKg: () => (parseKg(EF.weightKg.value) ? '' : 'Nhập cân nặng hợp lệ (kg), VD: 28,2'),
    microchip: () => (/^(\d{15})?$/.test(EF.microchip.value.replace(/\s/g, '')) ? '' : 'Số microchip gồm đúng 15 chữ số.')
  });
  const FIELD_LABEL = { breed: 'giống', sex: 'giới tính', birth: 'ngày sinh', color: 'màu lông', microchip: 'số microchip', marks: 'đặc điểm nhận dạng', health: 'dị ứng / bệnh nền / thuốc' };
  $('#pp-edit-open').addEventListener('click', () => {
    if (!editDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp sửa nhanh.'); return; }
    $('#pp-edit-title').textContent = `Sửa hồ sơ ${pet.name}`;
    EF.name.value = pet.name;
    EF.breed.value = pet.breed;
    EF.sex.value = pet.sex;
    EF.birth.value = pet.birth || '';
    EF.birth.max = today();
    EF.weightKg.value = vnNum(pet.weightKg);
    EF.color.value = pet.color || '';
    EF.microchip.value = pet.microchip || '';
    EF.marks.value = pet.marks || '';
    EF.health.value = pet.health || '';
    EDIT.clear();
    editDlg.showModal();
    EF.name.focus();
  });
  $('#pp-edit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!EDIT.ok()) return;
    const next = {
      name: EF.name.value.trim(), breed: EF.breed.value.trim(), sex: EF.sex.value, birth: EF.birth.value,
      weightKg: parseKg(EF.weightKg.value), color: EF.color.value.trim(), microchip: EF.microchip.value.replace(/\s/g, ''),
      marks: EF.marks.value.trim(), health: EF.health.value.trim()
    };
    const changed = PET_EDIT_FIELDS.filter((k) => String(next[k]) !== String(pet[k] == null ? '' : pet[k]));
    editDlg.close();
    $('#pp-edit-open').focus();
    if (!changed.length) { showToast('Chưa có thay đổi nào.'); return; }
    const words = changed.filter((k) => FIELD_LABEL[k]).map((k) => FIELD_LABEL[k]);
    const parts = [];
    if (changed.includes('name')) parts.push(`Đổi tên: ${pet.name} → ${next.name}`);
    if (changed.includes('weightKg')) parts.push(`Cân nặng: ${pet.weight} → ${vnNum(next.weightKg)} kg`);
    if (words.length) parts.push(`Sửa ${words.join(', ')}`);
    addLog(parts.join(' · '));
    saveRec();
    const fields = {};
    changed.forEach((k) => { fields[k] = next[k]; });
    savePetEdit(pet.id, fields);
    applyPetEdit(pet, next);
    paintList();
    paintPet();
    showToast(`Đã lưu hồ sơ ${pet.name}.`);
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
    if (bv) {
      const v = rec.vaccines.find((x) => x.id === bv.dataset.delVac);
      if (!v || !confirm(`Xóa "${v.name}" ngày ${vnDate(v.date)}?`)) return;
      rec.vaccines = rec.vaccines.filter((x) => x !== v);
      addLog(`Xóa mũi: ${v.name} (${vnDate(v.date)})`);
    } else if (bh) {
      const h = care.health.find((x) => x.id === bh.dataset.delHb);
      if (!h || !confirm(`Xóa "${h.title}" ngày ${vnDate(h.date)}?`)) return;
      care.health = care.health.filter((x) => x !== h);
      saveCare();
      addLog(`Xóa khỏi sổ sức khỏe: ${h.title} (${vnDate(h.date)})`);
    } else return;
    saveRec();
    paintHealth(); paintOverview(); paintHead(); paintLog();
    $('#hb-add').focus();
    showToast('Đã xóa.');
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
  function openRemind(id = null) {
    if (!remDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp tạo nhắc nhở.'); return; }
    remEditing = id ? care.reminders.find((r) => r.id === id) || null : null;
    $('#pp-remind-form').reset();
    $('#pp-remind-title').textContent = remEditing ? 'Sửa nhắc nhở' : `Tạo nhắc nhở cho ${pet.name}`;
    $('#pm-submit').textContent = remEditing ? 'Lưu thay đổi' : 'Tạo nhắc nhở';
    $('#pm-delete').hidden = !remEditing;
    const soon = new Date(Date.now() + 36e5);   // mặc định: 1 giờ nữa, tròn phút
    MF.at.value = remEditing ? remEditing.at : careNow(soon);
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
    if (!remEditing || !confirm(`Xóa nhắc nhở "${remEditing.title}"?`)) return;
    care.reminders = care.reminders.filter((r) => r !== remEditing);
    saveCare();
    addLog(`Xóa nhắc nhở: ${remEditing.title}`);
    saveRec();
    remDlg.close();
    paintOverview(); paintUpcoming(); paintLog();
    showToast('Đã xóa nhắc nhở.');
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
            ${d.own ? `<button type="button" class="btn-link" data-diary-edit="${esc(d.id)}" aria-label="Sửa bài: ${esc(d.title)}">Sửa</button>` : '<span class="tag tag--sample">Mẫu</span>'}
          </div>
          <h3>${esc(d.title)}</h3>
          ${d.body ? `<p>${esc(d.body)}</p>` : ''}
        </div>
      </li>`).join('') : `<li class="pp-empty">Chưa có bài nhật ký nào. Bấm <strong>+ Viết nhật ký</strong> để ghi lại khoảnh khắc đầu tiên của ${esc(pet.name)}.</li>`;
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
  // Ảnh: cắt phần giữa thành hình vuông, thu về 520 × 520, nén JPEG (≈ 40–80 KB) để vừa bộ nhớ trình duyệt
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
    if (!diaryEditing || !confirm(`Xóa bài "${diaryEditing.title}"?`)) return;
    care.diary = care.diary.filter((d) => d !== diaryEditing);
    saveCare();
    addLog(`Xóa nhật ký: ${diaryEditing.title}`);
    saveRec();
    diaryDlg.close();
    paintDiary(); paintLog();
    $('#diary-add').focus();
    showToast('Đã xóa bài nhật ký.');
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
    btn.textContent = back ? 'Xem mặt trước' : 'Xem mặt sau (mã QR)';
  }
  function openCard() {
    if (!pet.petId) return;
    if (!cardDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp xem thẻ.'); return; }
    const born = pet.birth ? vnDate(pet.birth) : `${esc(pet.age)} (ước tính)`;
    $('#pp-petcard-title').textContent = `Thẻ PetID · ${pet.name}`;
    $('#petcard-front').innerHTML = `
      <div class="petcard__top"><span class="petcard__brand"><svg class="icon icon--sm" aria-hidden="true"><use href="#i-paw"/></svg>MyPet</span><span class="petcard__kind">Thẻ định danh</span></div>
      <div class="petcard__main">
        <span class="petcard__photo" style="background:${pet.bg}" aria-hidden="true">${esc(firstChar(pet.name))}</span>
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
  $('#share-toggle').addEventListener('click', () => setShare($('#share-box').hidden));
  $('#share-copy').addEventListener('click', () => {
    // BACKEND: POST /api/pets/{id}/share → link có hạn 24 giờ
    copyText(`${location.origin}${location.pathname}?share=[mã-chia-sẻ]`, `Đã sao chép link xem hồ sơ của ${pet.name} (24 giờ).`);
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
    if (open) $('a', moreMenu).focus();
  });
  document.addEventListener('click', (e) => { if (!moreMenu.hidden && !e.target.closest('.pp-more')) setMenu(false); });
  moreMenu.addEventListener('focusout', (e) => { if (!e.relatedTarget || !e.relatedTarget.closest('.pp-more')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !moreMenu.hidden) { setMenu(false); moreBtn.focus(); }
  });

  paintList();
  paintPet();
}

/* ---------- 5. TRANG TẠO HỒ SƠ (3 bước: Thông tin → Sức khỏe → PetID) ---------- */
if ($('[data-profile="add"]')) {
  const form = $('#pet-form');
  const steps = $$('.rstep', form);
  let current = 0;

  // Chủ nuôi = tài khoản đang đăng nhập (Account trong layout.js), không hỏi lại trong form.
  // Chưa đăng nhập → khối mời đăng nhập (login.html?next=add-pet.html quay lại đây).
  // Bản thật: GET /api/me; hồ sơ bé gắn với tài khoản khi POST /api/pets.
  if (!Account.loggedIn()) {
    $('#pet-layout').hidden = true;
    $('#pet-gate').hidden = false;
  }
  const me = Account.get();
  $('#owner-line').innerHTML = `<span>Chủ nuôi: <strong>${esc(me.ownerName || 'Chưa có tên')}</strong> · ${esc(me.ownerPhone || 'Chưa có số điện thoại')}</span><a href="account.html">Sửa trong Tài khoản</a>`;

  function showStep(i) {
    current = i;
    steps.forEach((s, n) => { s.hidden = n !== i; });
    $$('#stepper li').forEach((li, n) => {
      li.classList.toggle('is-done', n < i);
      if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('#btn-back').hidden = i === 0;
    $('#btn-next').hidden = i === steps.length - 1;
    $('#btn-submit').hidden = i !== steps.length - 1;
    $('#btn-skip').hidden = !steps[i].hasAttribute('data-skippable');   // bước có data-skippable (Sức khỏe) bỏ qua được
    window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
    paint();
  }
  function stepValid() {
    // Kiểm tra mọi ô trong bước: ô bắt buộc chưa điền, SĐT/email sai định dạng
    const bad = $$('input, select, textarea', steps[current]).find((f) => !f.checkValidity());
    if (bad) { bad.reportValidity(); return false; }
    return true;
  }
  $('#btn-next').addEventListener('click', () => {
    if (!stepValid()) return;
    showStep(current + 1);
  });
  $('#btn-skip').addEventListener('click', () => showStep(current + 1));
  $('#btn-back').addEventListener('click', () => showStep(current - 1));

  // Ảnh đại diện: xem trước trong vòng tròn + ô xem trước bên phải
  let avatarUrl = '';
  $('#avatar-input').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (avatarUrl) URL.revokeObjectURL(avatarUrl);
    avatarUrl = f ? URL.createObjectURL(f) : '';
    $('#avatar-up').style.backgroundImage = avatarUrl ? `url("${avatarUrl}")` : '';
    $('#avatar-up').classList.toggle('has-img', !!avatarUrl);
    paint();
  });

  // Nhật ký tiêm: tick mục thì hiện ô ngày
  $$('[data-vac]').forEach((cb) => cb.addEventListener('change', () => {
    const date = cb.closest('.vac-row').querySelector('input[type="date"]');
    date.hidden = !cb.checked;
    if (cb.checked) date.focus();
  }));

  // Cập nhật giao diện theo lựa chọn + ô xem trước
  function paint() {
    const sp = $('input[name="species"]:checked');
    const wild = ['bosat', 'khac'].includes(sp.value);
    $('#wild-box').hidden = !wild;
    $('#breed-field').hidden = wild;
    $('#breed-input').placeholder = sp.dataset.hint || '';
    const now = form.petid.value === 'now';
    $('#tag-box').hidden = !now;
    $('#btn-submit').disabled = !form.agree.checked;

    const name = form.petName.value.trim();
    const label = sp.closest('label').textContent.replace(sp.closest('label').querySelector('.sp-card__dot').textContent, '').trim();
    $('#pv-name').textContent = name || '[Tên bé]';
    $('#pv-info').textContent = `${label} · ${form.gender.value || 'Chưa chọn giới tính'}`;
    $('#pv-img').style.backgroundColor = sp.dataset.bg;
    $('#pv-img').style.backgroundImage = avatarUrl ? `url("${avatarUrl}")` : '';
    $('#pv-img').textContent = avatarUrl ? '' : 'Ảnh';
    $('#pv-id').textContent = now ? 'Mã được cấp khi hoàn tất' : 'Chưa đăng ký';
    const filled = [true, !!name, $$('[data-vac]:checked').length > 0 || !!form.allergy.value.trim(), current === steps.length - 1 && now].filter(Boolean).length;
    const pct = Math.round((filled / 4) * 100);
    $('#pv-progress').textContent = `${pct}%`;
    $('#pv-bar').style.width = `${pct}%`;
  }
  form.addEventListener('input', paint);
  form.addEventListener('change', paint);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!stepValid()) return;
    // BACKEND: POST /api/pets (multipart: ảnh + thông tin) → nhận mã PetID
    const now = form.petid.value === 'now';
    if (now && form.tag.checked) Cart.add(1);   // thẻ QR vào giỏ Petshop (demo)
    $('#done-name').textContent = form.petName.value.trim() || '[Tên bé]';
    $('#done-text').textContent = now
      ? `Mã PetID và thẻ QR đã sẵn sàng trong hồ sơ.${form.tag.checked ? ' Thẻ đeo QR đã được thêm vào giỏ hàng Petshop.' : ''} Bạn có thể bổ sung sổ tiêm và giấy tờ bất cứ lúc nào.`
      : 'Hồ sơ đã lưu. Khi cần, đăng ký PetID ngay trong trang hồ sơ của bé.';
    form.hidden = true;
    $('#report-aside').hidden = true;
    $('#report-done').hidden = false;
    $('#report-done h1').focus();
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
    $('a', $('#tr-gate')).href = `login.html?next=${encodeURIComponent('pet-transfer.html' + location.search)}`;   // đăng nhập xong quay lại đúng bé
  }

  const loadTransfers = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const saveTransfers = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* trình duyệt chặn lưu: bỏ qua */ } };
  // Ngày theo giờ máy người dùng (toISOString() là giờ UTC: trước 7h sáng ở VN sẽ ra ngày hôm qua)
  const isoLocal = (d) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const today = isoLocal(new Date());
  const maxDay = isoLocal(new Date(Date.now() + 365 * 864e5));   // bàn giao trong vòng 1 năm
  const vnDate = (iso) => (iso ? iso.split('-').reverse().join('/') : '');
  const digits = (v) => String(v || '').replace(/[\s.-]/g, '').replace(/^\+84/, '0');
  const prettyPhone = (v) => digits(v).replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  // 6a. Thẻ chọn bé. Bé đang có yêu cầu chờ xác nhận thì ghi chú rõ.
  const waiting = {};
  loadTransfers().forEach((t) => { waiting[t.pet] = t; });
  $('#tr-pets').innerHTML = ACCOUNT_PETS.map((p) => `
    <label class="choice choice--text tr-pet">
      <input type="radio" name="pet" value="${p.id}">
      <span class="tr-pet__img" style="background:${p.bg}" aria-hidden="true">${esc(p.name[0])}</span>
      <span><strong>${esc(p.name)}</strong><em>${esc(p.speciesLabel)} · ${esc(p.breed)}</em>
        <em>${p.petId ? 'Đã có PetID' : 'Chưa có PetID'}</em>
        ${waiting[p.id] ? `<em class="tr-pet__wait">Đang chờ chủ mới xác nhận (${esc(waiting[p.id].code)}). Gửi lại sẽ thay yêu cầu cũ.</em>` : ''}</span>
    </label>`).join('');
  const want = accountPet(new URLSearchParams(location.search).get('pet'));
  if (want) $(`#tr-pets input[value="${want.id}"]`).checked = true;

  F.date.min = today;
  F.date.max = maxDay;
  if (!F.date.value) F.date.value = today;

  // 6b. Kiểm tra từng ô: trả về câu báo lỗi, '' = hợp lệ
  const RULES = {
    pet: () => (F.pet.value ? '' : 'Chọn bé cần chuyển.'),
    name: () => (F.name.value.trim().length >= 2 ? '' : 'Nhập họ và tên chủ mới.'),
    phone: () => {
      const v = digits(F.phone.value);
      if (!v) return 'Nhập số điện thoại của chủ mới.';
      if (!/^0\d{9}$/.test(v)) return 'Số điện thoại gồm 10 số, bắt đầu bằng 0. VD: 0987 654 321';
      if (me.ownerPhone && v === digits(me.ownerPhone)) return 'Đây là số của bạn. Nhập số điện thoại của chủ mới.';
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
    steps.forEach((s, n) => { s.hidden = n !== i; });
    $$('#tr-stepper li').forEach((li, n) => {
      li.classList.toggle('is-done', n < i);
      if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('#tr-back').hidden = i === 0;
    $('#tr-next').hidden = i === steps.length - 1;
    $('#tr-submit').hidden = i !== steps.length - 1;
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
    return {
      pet,
      name: F.name.value.trim(),
      phone: digits(F.phone.value),
      email: F.email.value.trim(),
      hasAccount: F.account.value === 'co',
      date: F.date.value,
      note: F.note.value.trim()
    };
  };
  const row = (k, v) => `<dt>${k}</dt><dd>${v}</dd>`;
  function paint() {
    const d = data();
    const img = $('#tr-pv-img');
    img.style.backgroundColor = d.pet ? d.pet.bg : '';
    img.textContent = d.pet ? d.pet.name[0] : 'Ảnh';
    img.classList.toggle('has-pet', !!d.pet);
    $('#tr-pv-name').textContent = d.pet ? d.pet.name : '[Chọn bé]';
    $('#tr-pv-info').textContent = d.pet ? `${d.pet.speciesLabel} · ${d.pet.breed}` : 'Chưa chọn bé';
    $('#tr-pv-list').innerHTML =
      row('Chủ mới', d.name ? esc(d.name) : '—') +
      row('Liên hệ', /^0\d{9}$/.test(d.phone) ? prettyPhone(d.phone) : '—') +
      row('Gửi qua', d.hasAccount ? 'Tài khoản MyPet' : 'Tin nhắn mời tạo tài khoản') +
      row('Bàn giao', d.date ? vnDate(d.date) : '—');
  }
  function paintSummary() {
    const d = data();
    if (!d.pet) return;
    $('#tr-summary').innerHTML =
      row('Bé', `<strong>${esc(d.pet.name)}</strong> · ${esc(d.pet.speciesLabel)} · ${esc(d.pet.breed)}`) +
      row('Mã PetID', d.pet.petId ? `${esc(d.pet.petId)} <span class="tag tag--sample">Mã mẫu</span>` : 'Chưa có') +
      row('Chủ mới', esc(d.name)) +
      row('Số điện thoại', prettyPhone(d.phone)) +
      (d.email ? row('Email', esc(d.email)) : '') +
      row('Gửi qua', d.hasAccount ? 'Tài khoản MyPet của chủ mới' : 'Tin nhắn mời tạo tài khoản MyPet') +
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
      (d.hasAccount ? `MyPet gửi yêu cầu vào tài khoản của ${d.name}. ` : `MyPet nhắn lời mời tạo tài khoản tới số ${prettyPhone(d.phone)}. `) +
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
    if (!confirm('Hủy yêu cầu chuyển này? Bé vẫn ở trong hồ sơ của bạn.')) return;
    saveTransfers(loadTransfers().filter((t) => t.code !== sentCode));
    $('#tr-done-title').textContent = 'Đã hủy yêu cầu chuyển';
    $('#tr-done-text').textContent = `Yêu cầu ${sentCode} đã hủy. Hồ sơ của bé vẫn thuộc tài khoản của bạn.`;
    $('#tr-cancel').hidden = true;
    $('#tr-copy').hidden = true;
    $('#tr-done').focus();
  });

  paint();
  showStep(0, false);
}
