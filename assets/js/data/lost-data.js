/* =========================================================
   DỮ LIỆU MẪU – THẤT LẠC, THẢ RÔNG & TIN CỦA TÔI
   Dùng cho lost.html (3 tab), lost-detail.html, stray-detail.html, lost-report.html, found-report.html
   và account.html?muc=tin-that-lac. Cần nạp sau layout.js (esc, icon) và pet-data.js (PetDemoData).
   1. Tin thất lạc mẫu        3. Tin của tôi (LostMine, lưu trong trình duyệt)
   2. Thông báo thả rông      4. Hiển thị dùng chung (thẻ tin, thẻ thông báo, danh sách "Tin của tôi")
   Vị trí chỉ hiện gần đúng (phường/quận) để bảo vệ chủ nuôi. Thời gian tính lùi từ lúc mở trang.
   BACKEND: LOST_POSTS → GET /api/lost-posts?status=&species=&area=&radius=
            STRAY_NOTICES → GET /api/stray-notices (do đơn vị tiếp nhận đăng)
            LostMine → API tin + đơn của tài khoản (xem mục 3)
   ========================================================= */

/* ---------- 1. TIN THẤT LẠC MẪU ---------- */
const lostHoursAgo = (h) => new Date(Date.now() - h * 3600e3).toISOString();

// "Vừa xong" · "35 phút trước" · "5 giờ trước" · "3 ngày trước" · quá 30 ngày → ngày cụ thể
function lostAgo(iso) {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60e3));
  if (min < 2) return 'Vừa xong';
  if (min < 60) return `${min} phút trước`;
  if (min < 24 * 60) return `${Math.floor(min / 60)} giờ trước`;
  const d = Math.floor(min / 1440);
  return d <= 30 ? `${d} ngày trước` : new Date(iso).toLocaleDateString('vi-VN');
}

// status: 'lost' (bé bị mất) | 'found' (được tìm thấy) | 'home' (đã đoàn tụ)
// at = lúc mất / lúc nhặt được · breed, color, marks, wear: trang chi tiết · x, y: vị trí ghim trên bản đồ minh họa (%)
const LOST_POSTS = [
  { id: 1, status: 'lost', species: 'cho', name: 'Bơ', desc: 'Chó Poodle nâu, vòng cổ đỏ', area: 'Dịch Vọng Hậu, Cầu Giấy', at: lostHoursAgo(5), petid: true, bg: '#F4E9D8', x: 30, y: 40,
    breed: 'Poodle tiny', color: 'Nâu đỏ', marks: 'Lông xoăn cắt kiểu gấu, đuôi cụt, nghe gọi "Bơ" sẽ quay lại', wear: 'Vòng cổ đỏ, thẻ PetID',
    sightings: [
      { at: lostHoursAgo(2), where: 'Gần cổng Công viên Cầu Giấy, đường Duy Tân', note: 'Thấy bé chạy về hướng hồ, có vẻ sợ xe máy.' },
      { at: lostHoursAgo(4), where: 'Ngõ 165 Cầu Giấy', note: 'Bé đứng gần cửa hàng tiện lợi, không cho lại gần.' }
    ] },
  { id: 2, status: 'found', species: 'meo', name: 'Mèo chưa rõ tên', desc: 'Mèo mướp xám, rất dạn người', area: 'Láng Hạ, Đống Đa', at: lostHoursAgo(9), petid: false, bg: '#E6EEF8', x: 55, y: 55,
    breed: 'Mèo ta', color: 'Mướp xám', marks: 'Mèo đực, khoảng 1 tuổi, đã triệt sản, mắt vàng', wear: 'Không đeo gì', sightings: [] },
  { id: 3, status: 'lost', species: 'meo', name: 'Su', desc: 'Mèo Anh lông ngắn xám xanh', area: 'Kim Mã, Ba Đình', at: lostHoursAgo(30), petid: true, bg: '#EEF3E6', x: 42, y: 30,
    breed: 'Anh lông ngắn', color: 'Xám xanh', marks: 'Mắt cam, má bầu, rất nhát người lạ', wear: 'Vòng cổ xanh có chuông',
    sightings: [{ at: lostHoursAgo(20), where: 'Bãi xe chung cư 25 Vạn Phúc', note: 'Một con mèo xám nấp dưới gầm xe, chạy mất khi lại gần.' }] },
  { id: 4, status: 'home', species: 'cho', name: 'Ki', desc: 'Chó Corgi, đã về nhà sau 3 ngày', area: 'Quảng An, Tây Hồ', at: lostHoursAgo(24 * 6), petid: true, bg: '#DFF2E8', x: 38, y: 18,
    breed: 'Corgi', color: 'Vàng trắng', marks: 'Chân ngắn, không có đuôi', wear: 'Thẻ PetID', sightings: [] },
  { id: 5, status: 'lost', species: 'cho', name: 'Bông', desc: 'Chó Phốc sóc trắng, nhút nhát', area: 'Nhân Chính, Thanh Xuân', at: lostHoursAgo(50), petid: false, bg: '#FBE7E1', x: 48, y: 72,
    breed: 'Phốc sóc', color: 'Trắng kem', marks: 'Lông dày, tai nhỏ dựng, sủa nhiều khi sợ', wear: 'Áo len hồng', sightings: [] },
  { id: 6, status: 'found', species: 'cho', name: 'Chó chưa rõ tên', desc: 'Chó ta vàng, có vòng cổ xanh', area: 'Định Công, Hoàng Mai', at: lostHoursAgo(72), petid: false, bg: '#F6EFD9', x: 66, y: 80,
    breed: 'Chó ta', color: 'Vàng', marks: 'Chó cái, khoảng 3 tuổi, hiền, biết ngồi khi ra lệnh', wear: 'Vòng cổ xanh, không có thẻ', sightings: [] },
  { id: 7, status: 'lost', species: 'khac', name: 'Kiwi', desc: 'Vẹt xanh lá, biết nói vài từ', area: 'Bạch Đằng, Hai Bà Trưng', at: lostHoursAgo(96), petid: false, bg: '#EAF5E4', x: 62, y: 60,
    breed: 'Vẹt ngực hồng', color: 'Xanh lá, ngực hồng', marks: 'Biết nói "xin chào", "Kiwi ăn"; cánh chưa cắt', wear: 'Vòng chân nhôm', sightings: [] },
  { id: 8, status: 'home', species: 'meo', name: 'Mun', desc: 'Mèo tam thể, đã về nhà nhờ quét PetID', area: 'Bồ Đề, Long Biên', at: lostHoursAgo(24 * 9), petid: true, bg: '#EDE6F5', x: 78, y: 35,
    breed: 'Mèo ta', color: 'Tam thể', marks: 'Đuôi ngắn gấp khúc', wear: 'Thẻ PetID', sightings: [] }
];

const LOST_STATUS = {
  lost: { label: 'Bé bị mất', cls: 'st--lost' },
  found: { label: 'Được tìm thấy', cls: 'st--found' },
  home: { label: 'Đã đoàn tụ', cls: 'st--home' }
};
const LOST_SPECIES = { cho: 'Chó', meo: 'Mèo', khac: 'Khác' };

// Hồ sơ thú cưng của người dùng (để điền sẵn khi báo mất). Bản thật lấy từ tài khoản.
const MY_PETS = PetDemoData.all().slice(0, 1).map((pet) => ({
  id: pet.id,
  name: pet.name,
  species: { dog: 'cho', cat: 'meo' }[pet.species] || 'khac',   // mã loài của hồ sơ → mã loài của tin (cho | meo | khac)
  breed: pet.breed,
  color: pet.coatColor,
  info: `${PET_SPECIES_LABELS[pet.species]} · ${pet.breed} · ${petAgeAt(pet.birthDate)} · PetID ${pet.petId}`,
  short: `${PET_SPECIES_LABELS[pet.species]} · ${pet.breed} · ${petAgeAt(pet.birthDate)}`,
  traits: [
    PET_SPECIES_LABELS[pet.species],
    pet.breed,
    pet.coatColor,
    `${String(pet.weightKg).replace('.', ',')} kg`,
    'Đã gắn thẻ PetID'
  ]
}));

/* ---------- 2. THÔNG BÁO THẢ RÔNG ----------
   Thú nuôi bị thả rông nơi công cộng được đơn vị tiếp nhận (UBND phường/xã) bắt giữ, lưu giữ có thời hạn
   và đăng thông báo để chủ nuôi làm đơn nhận lại. Đây là DỮ LIỆU MẪU: tên đơn vị có chữ "(đơn vị mẫu)",
   không phải thông báo thật của cơ quan nhà nước; phí và thủ tục thật theo quy định của từng địa phương.
   caught = lúc bắt giữ · keepDays = số ngày lưu giữ trước khi hết hạn nhận lại · claimed = chủ đã nhận lại */
const STRAY_NOTICES = [
  { id: 'tb-1', code: 'TB-0412', species: 'cho', title: 'Chó ta vàng, đực, khoảng 2 tuổi', marks: 'Lông ngắn vàng, tai dựng, vết sẹo nhỏ ở mũi. Hiền, ăn uống bình thường.',
    wear: 'Vòng cổ da nâu, không có thẻ', chip: 'Đã quét: không có microchip', place: 'Vườn hoa Nghĩa Đô', ward: 'Nghĩa Đô', district: 'Cầu Giấy',
    caught: lostHoursAgo(26), keepDays: 7, bg: '#F6EFD9', x: 26, y: 34 },
  { id: 'tb-2', code: 'TB-0409', species: 'meo', title: 'Mèo ta trắng đen, cái, trưởng thành', marks: 'Lông trắng đốm đen ở lưng và đuôi, mắt xanh lá. Có dấu cắt tai trái (đã triệt sản).',
    wear: 'Không đeo gì', chip: 'Chưa quét microchip', place: 'Chợ Thành Công', ward: 'Thành Công', district: 'Ba Đình',
    caught: lostHoursAgo(60), keepDays: 7, bg: '#EDEFF3', x: 40, y: 46 },
  { id: 'tb-3', code: 'TB-0405', species: 'cho', title: 'Chó Husky xám trắng, đực, khoảng 3 tuổi', marks: 'Mắt hai màu (xanh – nâu), to khỏe, kéo dây mạnh, thân thiện với người.',
    wear: 'Vòng cổ đỏ có thẻ PetID, mã bị mờ', chip: 'Đã quét: có microchip, đang đối chiếu chủ', place: 'Bờ hồ Linh Đàm', ward: 'Hoàng Liệt', district: 'Hoàng Mai',
    caught: lostHoursAgo(24 * 4), keepDays: 7, petid: true, bg: '#E6EEF8', x: 58, y: 84 },
  { id: 'tb-4', code: 'TB-0398', species: 'cho', title: 'Chó Phốc hươu đen, cái, nhỏ', marks: 'Khoảng 2 kg, chân thon, run khi lạnh. Đang được giữ ấm.',
    wear: 'Áo len đỏ', chip: 'Đã quét: không có microchip', place: 'Phố Trần Duy Hưng', ward: 'Trung Hòa', district: 'Cầu Giấy',
    caught: lostHoursAgo(24 * 5), keepDays: 7, claimed: true, bg: '#FBE7E1', x: 34, y: 58 },
  { id: 'tb-5', code: 'TB-0381', species: 'cho', title: 'Chó ta đen, đực, khoảng 5 tuổi', marks: 'Lông đen tuyền, ngực có mảng trắng, hơi gầy.',
    wear: 'Không đeo gì', chip: 'Đã quét: không có microchip', place: 'Bãi đất trống ven đê Long Biên', ward: 'Ngọc Thụy', district: 'Long Biên',
    caught: lostHoursAgo(24 * 11), keepDays: 7, bg: '#ECE7DF', x: 76, y: 26 }
];
const STRAY_STATUS = {
  'cho-nhan': { label: 'Đang chờ chủ nhận', cls: 'sst--wait' },
  'da-nhan': { label: 'Chủ đã nhận lại', cls: 'sst--done' },
  'het-han': { label: 'Hết hạn nhận lại', cls: 'sst--over' }
};
const STRAY_UNIT = (n) => `UBND phường ${n.ward} (đơn vị mẫu)`;
const strayNotice = (id) => STRAY_NOTICES.find((n) => n.id === id);
const strayDeadline = (n) => new Date(new Date(n.caught).getTime() + n.keepDays * 864e5);
const strayDaysLeft = (n) => Math.ceil((strayDeadline(n) - Date.now()) / 864e5);
function strayStatus(n) {
  if (n.claimed || LostMine.claims().some((c) => c.noticeId === n.id && c.status === 'da-nhan')) return 'da-nhan';
  return strayDaysLeft(n) < 0 ? 'het-han' : 'cho-nhan';
}
const lostDmy = (d) => new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

// Giấy tờ chứng minh là chủ nuôi (đơn nhận lại). Bản thật: đơn vị tiếp nhận quy định danh sách cụ thể.
const CLAIM_PROOFS = [
  ['petid', 'Thẻ PetID / mã microchip của bé'],
  ['vaccine', 'Sổ tiêm phòng có tên bé'],
  ['photo', 'Ảnh chụp chung với bé'],
  ['paper', 'Giấy mua bán / nhận nuôi']
];
// Các bước của 1 đơn nhận lại. next = việc tiếp theo hiện cho người làm đơn.
const CLAIM_STEPS = [
  { id: 'cho-duyet', label: 'Chờ xác minh', next: 'Đơn vị tiếp nhận đối chiếu giấy tờ và ảnh bạn gửi với bé đang được giữ, rồi gọi lại cho bạn.' },
  { id: 'hen-nhan', label: 'Đã hẹn nhận', next: 'Mang CCCD và giấy tờ bản gốc đến điểm lưu giữ đúng giờ hẹn. Phí lưu giữ (nếu có) theo quy định địa phương.' },
  { id: 'da-nhan', label: 'Đã nhận lại bé', next: 'Bé đã về nhà. Gắn thẻ PetID để lần sau bé được tìm lại nhanh hơn.' }
];
const CLAIM_CLOSED = { id: 'da-dong', label: 'Đã đóng' };   // bạn rút đơn hoặc giấy tờ không khớp

/* ---------- 3. TIN CỦA TÔI (LostMine) ----------
   Bản demo lưu trong trình duyệt (localStorage 'mypet_lost_mine'):
     posts  – tin báo mất / nhặt được do bạn đăng (lost-report.html, found-report.html); cùng dạng 1 tin LOST_POSTS,
              thêm mine: true, id dạng 'm-…' (chuỗi) để không trùng id số của tin mẫu.
     claims – đơn nhận lại vật nuôi (stray-detail.html): { id, noticeId, petName, proofs, files, phone, pickupDate, pickupTime, note, status, createdAt }
   BACKEND: GET/POST/PATCH /api/me/lost-posts · /api/me/stray-claims */
const LostMine = {
  KEY: 'mypet_lost_mine',
  // id, màu nền, toạ độ ghim được in thẳng vào thuộc tính HTML (không qua esc) → chỉ nhận đúng dạng newId() / lost.js tạo ra
  ID: /^[a-z]+-[a-z0-9]+$/i,   // tin: 'm-…' (newId), đơn: 'DN-1234'
  okPos: (n) => Number.isFinite(n) && n >= 0 && n <= 100,
  read() {
    try {
      const v = JSON.parse(localStorage.getItem(this.KEY)) || {};
      return { posts: Array.isArray(v.posts) ? v.posts.filter((p) => p && this.ID.test(p.id) && LOST_STATUS[p.status]
          && /^#[0-9a-f]{6}$/i.test(p.bg) && this.okPos(p.x) && this.okPos(p.y)) : [],
        claims: Array.isArray(v.claims) ? v.claims.filter((c) => c && this.ID.test(c.id) && strayNotice(c.noticeId)
          && (CLAIM_STEPS.some((s) => s.id === c.status) || c.status === CLAIM_CLOSED.id)) : [] };
    } catch (e) { return { posts: [], claims: [] }; }
  },
  write(data) { try { localStorage.setItem(this.KEY, JSON.stringify(data)); } catch (e) { /* trình duyệt chặn lưu: bỏ qua */ } },
  posts() { return this.read().posts; },
  claims() { return this.read().claims; },
  addPost(p) { const d = this.read(); d.posts.unshift(p); this.write(d); },
  updatePost(id, patch) { const d = this.read(); d.posts = d.posts.map((p) => (p.id === id ? { ...p, ...patch } : p)); this.write(d); },
  removePost(id) { const d = this.read(); d.posts = d.posts.filter((p) => p.id !== id); this.write(d); },
  addClaim(c) { const d = this.read(); d.claims.unshift(c); this.write(d); },
  updateClaim(id, patch) { const d = this.read(); d.claims = d.claims.map((c) => (c.id === id ? { ...c, ...patch } : c)); this.write(d); },
  // Đơn còn hiệu lực cho 1 thông báo → không cho nộp trùng
  activeClaim(noticeId) { return this.claims().find((c) => c.noticeId === noticeId && c.status !== CLAIM_CLOSED.id); },
  newId: (prefix) => `${prefix}-${Date.now().toString(36)}`
};
// Tin của bạn lên đầu danh sách Thất lạc. Tin mẫu có id số, tin của bạn id chuỗi → so sánh bằng String(id).
const allLostPosts = () => [...LostMine.posts().map((p) => ({ ...p, mine: true })), ...LOST_POSTS];
const lostPost = (id) => allLostPosts().find((p) => String(p.id) === String(id));

/* ---------- 4. HIỂN THỊ DÙNG CHUNG ---------- */
const statusBadge = (s) => `<span class="st ${LOST_STATUS[s].cls}">${LOST_STATUS[s].label}</span>`;
function lostCard(p) {
  return `
    <a class="lcard" href="lost-detail.html?id=${encodeURIComponent(p.id)}">
      <span class="lcard__img ph" style="background:${p.bg}">Ảnh bé ${statusBadge(p.status)}</span>
      <span class="lcard__body">
        <span class="lcard__name">${esc(p.name)} ${p.petid ? '<span class="ptag ptag--mint">Có PetID</span>' : ''}${p.mine ? ' <span class="ptag ptag--orange">Tin của bạn</span>' : ''}</span>
        <span class="lcard__desc">${esc(p.desc)}</span>
        <span class="lcard__meta">${icon('i-pin', 'icon icon--xs')} ${esc(p.area)} · ${lostAgo(p.at)}</span>
      </span>
    </a>`;
}

const govTag = () => `<span class="gov-tag">${icon('i-shield', 'icon icon--xs')} Thông báo chính quyền</span>`;
const strayBadge = (n) => { const s = STRAY_STATUS[strayStatus(n)]; return `<span class="sst ${s.cls}">${s.label}</span>`; };
// Dòng hạn nhận lại (HTML). label = false khi đã có nhãn "Hạn nhận lại" đứng trước (trang chi tiết)
function strayWhen(n, label = true) {
  const st = strayStatus(n);
  if (st === 'da-nhan') return 'Bé đã về với chủ';
  if (st === 'het-han') return `Hết hạn ngày ${lostDmy(strayDeadline(n))}`;
  const left = strayDaysLeft(n);
  const day = lostDmy(strayDeadline(n));
  const pre = label ? 'Hạn nhận lại: ' : '';
  const shown = label ? day.slice(0, 5) : day;   // thẻ: 27/12 · chi tiết: 27/12/2026
  return left <= 1 ? `${pre}<b class="sst-due">${shown} · sắp hết hạn</b>` : `${pre}<b>${shown}</b> · còn ${left} ngày`;
}
function strayCard(n) {
  return `
    <a class="lcard lcard--stray" href="stray-detail.html?id=${n.id}">
      <span class="lcard__img ph" style="background:${n.bg}">Ảnh bé ${strayBadge(n)}</span>
      <span class="lcard__body">
        ${govTag()}
        <span class="lcard__name">${esc(n.title)}</span>
        <span class="lcard__desc">${esc(STRAY_UNIT(n))} · Mã ${esc(n.code)}</span>
        <span class="lcard__meta">${icon('i-pin', 'icon icon--xs')} ${esc(n.place)}, ${esc(n.district)}</span>
        <span class="lcard__meta">${icon('i-clock', 'icon icon--xs')} ${strayWhen(n)}</span>
      </span>
    </a>`;
}

// "Tin của tôi": tin bạn đăng + đơn nhận lại. Dùng ở lost.html (tab) và account.html?muc=tin-that-lac.
const CLAIM_IDS = CLAIM_STEPS.map((s) => s.id);
function myPostRow(p) {
  const kind = (p.kind || p.status) === 'found' ? 'Tin nhặt được' : 'Tin báo mất';   // kind giữ loại tin gốc khi đã chuyển "Đã đoàn tụ"
  const open = p.status !== 'home';
  return `
    <article class="mlc" aria-labelledby="mlp-${p.id}">
      <span class="mlc__img ph" style="background:${p.bg}" aria-hidden="true">Ảnh</span>
      <div class="mlc__body">
        <div class="mlc__top"><span class="mlc-badge mlc-badge--${p.status}">${LOST_STATUS[p.status].label}</span><span class="muted">${kind} · Đăng ${lostAgo(p.createdAt || p.at).toLowerCase()}</span></div>
        <h3 id="mlp-${p.id}"><a href="lost-detail.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a></h3>
        <p class="muted">${esc(p.desc)} · ${esc(p.area)}</p>
        <div class="mlc__btns">
          <a class="btn btn--outline btn--sm" href="lost-detail.html?id=${encodeURIComponent(p.id)}">Xem tin</a>
          ${open ? `<button type="button" class="btn btn--primary btn--sm" data-ml-home="${p.id}">${p.status === 'found' ? 'Đã trả bé cho chủ' : 'Đã tìm thấy bé'}</button>` : ''}
          <button type="button" class="mlc__link" data-ml-remove="${p.id}">Gỡ tin</button>
        </div>
      </div>
    </article>`;
}
function myClaimRow(c) {
  const n = strayNotice(c.noticeId);
  const closed = c.status === CLAIM_CLOSED.id;
  const at = CLAIM_IDS.indexOf(c.status);
  const canAct = !closed && c.status !== 'da-nhan';
  return `
    <article class="mlc${closed ? ' is-closed' : ''}" aria-labelledby="mlc-${c.id}">
      <span class="mlc__img ph" style="background:${n.bg}" aria-hidden="true">Ảnh</span>
      <div class="mlc__body">
        <div class="mlc__top"><span class="mlc-badge mlc-badge--${closed ? 'closed' : c.status}">${closed ? CLAIM_CLOSED.label : CLAIM_STEPS[at].label}</span><span class="muted">Đơn nhận lại · Mã đơn ${esc(c.id)}</span></div>
        <h3 id="mlc-${c.id}"><a href="stray-detail.html?id=${n.id}">${esc(c.petName)}</a> <span class="muted">· ${esc(n.title)}</span></h3>
        <p class="muted">Gửi ${esc(STRAY_UNIT(n))} · Hẹn nhận ${lostDmy(c.pickupDate)}${c.pickupTime ? `, ${esc(c.pickupTime)}` : ''}</p>
        ${closed ? `<p class="mlc__next">${esc(c.closedReason || 'Đơn đã đóng.')}</p>` : `
        <ol class="mlc-track" aria-label="Tiến trình đơn">
          ${CLAIM_STEPS.map((s, i) => `<li class="${i < at ? 'is-done' : ''}"${i === at ? ' aria-current="step"' : ''}><span>${i + 1}</span>${s.label}</li>`).join('')}
        </ol>
        <p class="mlc__next"><strong>Tiếp theo:</strong> ${CLAIM_STEPS[at].next}</p>`}
        <div class="mlc__btns">
          <a class="btn btn--outline btn--sm" href="stray-detail.html?id=${n.id}">Xem thông báo</a>
          ${canAct ? `<button type="button" class="mlc__link" data-ml-withdraw="${c.id}">Rút đơn</button>` : ''}
          ${canAct ? `<button type="button" class="mlc__link mlc__link--demo" data-ml-next="${c.id}">Demo: sang bước tiếp</button>` : ''}
        </div>
      </div>
    </article>`;
}
function myLostHTML() {
  const { posts, claims } = LostMine.read();
  if (!posts.length && !claims.length) {
    return `
      <div class="empty-state">
        <strong>Bạn chưa có tin hay đơn nào</strong>
        <p class="muted">Tin báo mất, tin nhặt được và đơn nhận lại bé bị thả rông của bạn sẽ hiện ở đây để theo dõi.</p>
        <div class="btn-row">
          <a class="btn btn--danger btn--sm" href="lost-report.html">Báo mất thú cưng</a>
          <a class="btn btn--outline btn--sm" href="found-report.html">Tôi nhặt được thú cưng</a>
          <a class="btn btn--outline btn--sm" href="lost.html?tab=tha-rong">Xem thông báo thả rông</a>
        </div>
      </div>`;
  }
  // Đơn/tin còn mở lên trước, đã xong/đã đóng xuống cuối
  const sortedClaims = [...claims].sort((x, y) => (x.status === CLAIM_CLOSED.id) - (y.status === CLAIM_CLOSED.id));
  const sortedPosts = [...posts].sort((x, y) => (x.status === 'home') - (y.status === 'home'));
  return `
    ${claims.length ? `<section class="ml-group" aria-labelledby="ml-claims"><h2 id="ml-claims" tabindex="-1">Đơn nhận lại vật nuôi <span class="muted">(${claims.length})</span></h2>${sortedClaims.map(myClaimRow).join('')}</section>` : ''}
    ${posts.length ? `<section class="ml-group" aria-labelledby="ml-posts"><h2 id="ml-posts" tabindex="-1">Tin tôi đã đăng <span class="muted">(${posts.length})</span></h2>${sortedPosts.map(myPostRow).join('')}</section>` : ''}`;
}
// Gắn nút trong danh sách "Tin của tôi". afterChange(focusSel) vẽ lại rồi đưa con trỏ về chỗ hợp lý.
function bindMyLost(box, afterChange) {
  box.addEventListener('click', (e) => {
    const home = e.target.closest('[data-ml-home]');
    const remove = e.target.closest('[data-ml-remove]');
    const withdraw = e.target.closest('[data-ml-withdraw]');
    const next = e.target.closest('[data-ml-next]');
    if (home) {
      LostMine.updatePost(home.dataset.mlHome, { status: 'home' });   // BACKEND: PATCH /api/me/lost-posts/{id}
      afterChange(`#mlp-${home.dataset.mlHome} a`);
      showToast('Chúc mừng bé đã về nhà! Tin chuyển sang "Đã đoàn tụ".');
    }
    if (remove) {
      if (!confirm('Gỡ tin này? Tin sẽ không hiện trên MyPet nữa.')) return;
      LostMine.removePost(remove.dataset.mlRemove);   // BACKEND: DELETE /api/me/lost-posts/{id}
      afterChange('#ml-posts');
      showToast('Đã gỡ tin.');
    }
    if (withdraw) {
      if (!confirm('Rút đơn nhận lại này? Đơn vị tiếp nhận sẽ được báo. Bạn vẫn nộp lại được nếu bé chưa hết hạn nhận.')) return;
      LostMine.updateClaim(withdraw.dataset.mlWithdraw, { status: CLAIM_CLOSED.id, closedReason: 'Bạn đã rút đơn.' });
      afterChange(`#mlc-${withdraw.dataset.mlWithdraw} a`);
      showToast('Đã rút đơn.');
    }
    if (next) {   // chỉ có ở bản demo: giả làm đơn vị tiếp nhận chuyển đơn sang bước sau
      const id = next.dataset.mlNext;
      const i = CLAIM_IDS.indexOf(LostMine.claims().find((c) => c.id === id).status);
      LostMine.updateClaim(id, { status: CLAIM_IDS[i + 1] });
      afterChange(`#mlc-${id} a`);
      showToast(`Demo: đơn chuyển sang "${CLAIM_STEPS[i + 1].label}".`);
    }
  });
}
