/* Sample lost, stray and "my posts" data for lost.html, lost-detail, stray-detail, lost-report, found-report and account.html?section=lost-posts.
   1 Lost posts · 2 Stray notices · 3 My posts (LostMine) · 4 Shared rendering
   Locations are approximate (ward / district) to protect owners. Times count back from page load.
   BACKEND: docs/api.md#lost-and-found */
import { readObj, writeJSON, foldText, html, isoDay } from '../core/util.js';
import { Account, icon, showToast, askConfirm, postImg } from '../core/layout.js';

/* 1. Lost posts */
const lostHoursAgo = (h) => new Date(Date.now() - h * 3600e3).toISOString();
export const lostAt = (date, time) => new Date(`${date}T${time || '12:00'}`).toISOString();   // form date + time → ISO (report forms and "Sửa tin")

// Relative time; after 30 days a date
export function lostAgo(iso) {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60e3));
  if (min < 2) return 'Vừa xong';
  if (min < 60) return `${min} phút trước`;
  if (min < 24 * 60) return `${Math.floor(min / 60)} giờ trước`;
  const d = Math.floor(min / 1440);
  return d <= 30 ? `${d} ngày trước` : new Date(iso).toLocaleDateString('vi-VN');
}

// status: 'lost' | 'found' | 'home' (reunited). at = when
// lost / found. x, y: % position on the illustrative map.
export const LOST_POSTS = [
  { id: 1, status: 'lost', species: 'dog', name: 'Bơ', desc: 'Chó Poodle nâu, vòng cổ đỏ', area: 'Dịch Vọng Hậu, Cầu Giấy', at: lostHoursAgo(5), petid: true, bg: '#F4E9D8', img: 'assets/images/posts/poodle-brown.webp', x: 30, y: 40,
    breed: 'Poodle tiny', color: 'Nâu đỏ', marks: 'Lông xoăn cắt kiểu gấu, đuôi cụt, nghe gọi "Bơ" sẽ quay lại', wear: 'Vòng cổ đỏ, thẻ PetID',
    sightings: [
      { at: lostHoursAgo(2), where: 'Gần cổng Công viên Cầu Giấy, đường Duy Tân', note: 'Thấy bé chạy về hướng hồ, có vẻ sợ xe máy.' },
      { at: lostHoursAgo(4), where: 'Ngõ 165 Cầu Giấy', note: 'Bé đứng gần cửa hàng tiện lợi, không cho lại gần.' }
    ] },
  { id: 2, status: 'found', species: 'cat', name: 'Mèo chưa rõ tên', desc: 'Mèo mướp xám, rất dạn người', area: 'Láng Hạ, Đống Đa', at: lostHoursAgo(9), petid: false, bg: '#E6EEF8', img: 'assets/images/posts/cat-grey-tabby.webp', x: 55, y: 55,
    breed: 'Mèo ta', color: 'Mướp xám', marks: 'Mèo đực, khoảng 1 tuổi, đã triệt sản, mắt vàng', wear: 'Không đeo gì', sightings: [] },
  { id: 3, status: 'lost', species: 'cat', name: 'Su', desc: 'Mèo Anh lông ngắn xám xanh', area: 'Kim Mã, Ba Đình', at: lostHoursAgo(30), petid: true, bg: '#EEF3E6', img: 'assets/images/posts/cat-british-shorthair.webp', x: 42, y: 30,
    breed: 'Anh lông ngắn', color: 'Xám xanh', marks: 'Mắt cam, má bầu, rất nhát người lạ', wear: 'Vòng cổ xanh có chuông',
    sightings: [{ at: lostHoursAgo(20), where: 'Bãi xe chung cư 25 Vạn Phúc', note: 'Một con mèo xám nấp dưới gầm xe, chạy mất khi lại gần.' }] },
  { id: 4, status: 'home', species: 'dog', name: 'Ki', desc: 'Chó Corgi, đã về nhà sau 3 ngày', area: 'Quảng An, Tây Hồ', at: lostHoursAgo(24 * 6), petid: true, bg: '#DFF2E8', img: 'assets/images/posts/corgi.webp', x: 38, y: 18,
    breed: 'Corgi', color: 'Vàng trắng', marks: 'Chân ngắn, không có đuôi', wear: 'Thẻ PetID', sightings: [] },
  { id: 5, status: 'lost', species: 'dog', name: 'Bông', desc: 'Chó Phốc sóc trắng, nhút nhát', area: 'Nhân Chính, Thanh Xuân', at: lostHoursAgo(50), petid: false, bg: '#FBE7E1', img: 'assets/images/posts/pomeranian-white.webp', x: 48, y: 72,
    breed: 'Phốc sóc', color: 'Trắng kem', marks: 'Lông dày, tai nhỏ dựng, sủa nhiều khi sợ', wear: 'Áo len hồng', sightings: [] },
  { id: 6, status: 'found', species: 'dog', name: 'Chó chưa rõ tên', desc: 'Chó ta vàng, có vòng cổ xanh', area: 'Định Công, Hoàng Mai', at: lostHoursAgo(72), petid: false, bg: '#F6EFD9', img: 'assets/images/posts/dog-tan-lying.webp', x: 66, y: 80,
    breed: 'Chó ta', color: 'Vàng', marks: 'Chó cái, khoảng 3 tuổi, hiền, biết ngồi khi ra lệnh', wear: 'Vòng cổ xanh, không có thẻ', sightings: [] },
  { id: 7, status: 'lost', species: 'other', name: 'Kiwi', desc: 'Vẹt xanh lá, biết nói vài từ', area: 'Bạch Đằng, Hai Bà Trưng', at: lostHoursAgo(96), petid: false, bg: '#EAF5E4', img: 'assets/images/posts/parrot-pink-face.webp', x: 62, y: 60,
    breed: 'Vẹt ngực hồng', color: 'Xanh lá, ngực hồng', marks: 'Biết nói "xin chào", "Kiwi ăn"; cánh chưa cắt', wear: 'Vòng chân nhôm', sightings: [] },
  { id: 8, status: 'home', species: 'cat', name: 'Mun', desc: 'Mèo tam thể, đã về nhà nhờ quét PetID', area: 'Bồ Đề, Long Biên', at: lostHoursAgo(24 * 9), petid: true, bg: '#EDE6F5', img: 'assets/images/posts/cat-calico.webp', x: 78, y: 35,
    breed: 'Mèo ta', color: 'Tam thể', marks: 'Đuôi ngắn gấp khúc', wear: 'Thẻ PetID', sightings: [] }
];

export const LOST_STATUS = {
  lost: { label: 'Bé bị mất', cls: 'st--lost' },
  found: { label: 'Được tìm thấy', cls: 'st--found' },
  home: { label: 'Đã đoàn tụ', cls: 'st--home' }
};
export const LOST_SPECIES = { dog: 'Chó', cat: 'Mèo', other: 'Khác' };


/* 2. Stray notices. Strays picked up in public by the ward / commune are held for a limited time and listed so owners can claim them. SAMPLE DATA: authority names say "(đơn vị mẫu)"; real fees and steps depend on the locality.
   caught = pick-up time · keepDays = holding period · claimed = returned to the owner */
export const STRAY_NOTICES = [
  { id: 'tb-1', code: 'TB-0412', species: 'dog', title: 'Chó ta vàng, đực, khoảng 2 tuổi', marks: 'Lông ngắn vàng, tai dựng, vết sẹo nhỏ ở mũi. Hiền, ăn uống bình thường.',
    wear: 'Vòng cổ da nâu, không có thẻ', chip: 'Đã quét: không có microchip', place: 'Vườn hoa Nghĩa Đô', ward: 'Nghĩa Đô', district: 'Cầu Giấy',
    caught: lostHoursAgo(26), keepDays: 7, bg: '#F6EFD9', img: 'assets/images/posts/dog-tan-street.webp', x: 26, y: 34 },
  { id: 'tb-2', code: 'TB-0409', species: 'cat', title: 'Mèo ta trắng đen, cái, trưởng thành', marks: 'Lông trắng đốm đen ở lưng và đuôi, mắt xanh lá. Có dấu cắt tai trái (đã triệt sản).',
    wear: 'Không đeo gì', chip: 'Chưa quét microchip', place: 'Chợ Thành Công', ward: 'Thành Công', district: 'Ba Đình',
    caught: lostHoursAgo(60), keepDays: 7, bg: '#EDEFF3', img: 'assets/images/posts/cat-black-white.webp', x: 40, y: 46 },
  { id: 'tb-3', code: 'TB-0405', species: 'dog', title: 'Chó Husky xám trắng, đực, khoảng 3 tuổi', marks: 'Mắt hai màu (xanh – nâu), to khỏe, kéo dây mạnh, thân thiện với người.',
    wear: 'Vòng cổ đỏ có thẻ PetID, mã bị mờ', chip: 'Đã quét: có microchip, đang đối chiếu chủ', place: 'Bờ hồ Linh Đàm', ward: 'Hoàng Liệt', district: 'Hoàng Mai',
    caught: lostHoursAgo(24 * 4), keepDays: 7, petid: true, bg: '#E6EEF8', img: 'assets/images/posts/husky.webp', x: 58, y: 84 },
  { id: 'tb-4', code: 'TB-0398', species: 'dog', title: 'Chó Phốc hươu đen, cái, nhỏ', marks: 'Khoảng 2 kg, chân thon, run khi lạnh. Đang được giữ ấm.',
    wear: 'Áo len đỏ', chip: 'Đã quét: không có microchip', place: 'Phố Trần Duy Hưng', ward: 'Trung Hòa', district: 'Cầu Giấy',
    caught: lostHoursAgo(24 * 5), keepDays: 7, claimed: true, bg: '#FBE7E1', img: 'assets/images/posts/miniature-pinscher.webp', x: 34, y: 58 },
  { id: 'tb-5', code: 'TB-0381', species: 'dog', title: 'Chó ta đen, đực, khoảng 5 tuổi', marks: 'Lông đen tuyền, ngực có mảng trắng, hơi gầy.',
    wear: 'Không đeo gì', chip: 'Đã quét: không có microchip', place: 'Bãi đất trống ven đê Long Biên', ward: 'Ngọc Thụy', district: 'Long Biên',
    caught: lostHoursAgo(24 * 11), keepDays: 7, bg: '#ECE7DF', img: 'assets/images/posts/dog-black.webp', x: 76, y: 26 }
];
const STRAY_STATUS = {
  'awaiting-owner': { label: 'Đang chờ chủ nhận', cls: 'sst--wait' },
  'collected': { label: 'Chủ đã nhận lại', cls: 'sst--done' },
  'expired': { label: 'Hết hạn nhận lại', cls: 'sst--over' }
};
export const STRAY_UNIT = (n) => `UBND phường ${n.ward} (đơn vị mẫu)`;
export const strayNotice = (id) => STRAY_NOTICES.find((n) => n.id === id);
export const strayDeadline = (n) => new Date(new Date(n.caught).getTime() + n.keepDays * 864e5);
const strayDaysLeft = (n) => Math.ceil((strayDeadline(n) - Date.now()) / 864e5);
export function strayStatus(n) {
  if (n.claimed || LostMine.read().claims.some((c) => c.noticeId === n.id && c.status === 'collected')) return 'collected';
  return strayDaysLeft(n) < 0 ? 'expired' : 'awaiting-owner';
}
export const lostDmy = (d) => new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

// Proof of ownership; the real list is set by the authority
export const CLAIM_PROOFS = [
  ['petid', 'Thẻ PetID / mã microchip của bé'],
  ['vaccine', 'Sổ tiêm phòng có tên bé'],
  ['photo', 'Ảnh chụp chung với bé'],
  ['paper', 'Giấy mua bán / nhận nuôi']
];
// next = what the claimant should do next
export const CLAIM_STEPS = [
  { id: 'under-review', label: 'Chờ xác minh', next: 'Đơn vị tiếp nhận đối chiếu giấy tờ và ảnh bạn gửi với bé đang được giữ, rồi gọi lại cho bạn.' },
  { id: 'pickup-set', label: 'Đã hẹn nhận', next: 'Mang CCCD và giấy tờ bản gốc đến điểm lưu giữ đúng giờ hẹn. Phí lưu giữ (nếu có) theo quy định địa phương.' },
  { id: 'collected', label: 'Đã nhận lại bé', next: 'Bé đã về nhà. Gắn thẻ PetID để lần sau bé được tìm lại nhanh hơn.' }
];
const CLAIM_CLOSED = { id: 'closed', label: 'Đã đóng' };   // withdrawn or documents did not match

/* 3. My posts, stored in localStorage 'mypet_lost_mine'.
   posts: lost / found posts by the user, LOST_POSTS shape plus mine: true and a string id 'm-…'. Lost posts for a profiled pet carry fromPet so the pet cannot be deleted while the post is open.
   claims: stray claims { id, noticeId, petName, proofs, files, phone, pickupDate, pickupTime, note, status, createdAt }
   Same pattern as PetData (pet-data.js): reads return a Promise, writes are still synchronous in the demo and
   return false (or null) when the browser refuses to store or the item no longer allows the change.
     LostMine.list()                → Promise<{ posts, claims }>
     LostMine.activeClaim(noticeId) → Promise<claim | undefined>   an open one blocks a second claim
     LostMine.addPost(p) · addClaim(c)            → bool
     LostMine.editPost(id, patch) · markHome(id)  → bool   open posts only
     LostMine.removePost(id) · withdrawClaim(id)  → bool
     LostMine.advanceClaimDemo(id)  → claim | null   demo only: plays the authority moving the claim on
   The lost list (allLostPosts, own posts first) and a notice's status (strayStatus, from collected claims) still
   read synchronously through read(), like ACCOUNT_PETS: they move with the other boot data.
   BACKEND: docs/api.md#lost-and-found */
export const LostMine = {
  KEY: 'mypet_lost_mine',
  // id, colour and pin coordinates go into HTML attributes
  // unescaped, so only accept the shapes lost.js creates
  ID: /^[a-z]+-[a-z0-9]+$/i,   // post 'm-…', claim 'DN-1234'
  okPos: (n) => Number.isFinite(n) && n >= 0 && n <= 100,
  read() {
    try {
      const v = readObj(this.KEY);
      return { posts: Array.isArray(v.posts) ? v.posts.filter((p) => p && this.ID.test(p.id) && LOST_STATUS[p.status]
          && /^#[0-9a-f]{6}$/i.test(p.bg) && this.okPos(p.x) && this.okPos(p.y)) : [],
        claims: Array.isArray(v.claims) ? v.claims.filter((c) => c && this.ID.test(c.id) && strayNotice(c.noticeId)
          && (CLAIM_STEPS.some((s) => s.id === c.status) || c.status === CLAIM_CLOSED.id)) : [] };
    } catch (e) { return { posts: [], claims: [] }; }
  },
  list() { return Promise.resolve().then(() => this.read()); },
  activeClaim(noticeId) { return this.list().then(({ claims }) => claims.find((c) => c.noticeId === noticeId && c.status !== CLAIM_CLOSED.id)); },
  addPost(p) { const d = this.read(); d.posts.unshift(p); return writeJSON(this.KEY, d); },
  editPost(id, patch) { return !!this.change('posts', id, (p) => (p.status === 'home' ? null : patch)); },
  markHome(id) { return !!this.change('posts', id, (p) => (p.status === 'home' ? null : { status: 'home' })); },
  removePost(id) { const d = this.read(); d.posts = d.posts.filter((p) => p.id !== id); return writeJSON(this.KEY, d); },
  addClaim(c) { const d = this.read(); d.claims.unshift(c); return writeJSON(this.KEY, d); },
  withdrawClaim(id) {
    return !!this.change('claims', id, (c) => (c.status === CLAIM_CLOSED.id || c.status === 'collected' ? null
      : { status: CLAIM_CLOSED.id, closedReason: 'Bạn đã rút đơn.' }));
  },
  advanceClaimDemo(id) {
    return this.change('claims', id, (c) => {
      const i = CLAIM_STEPS.findIndex((s) => s.id === c.status);
      return i < 0 || i >= CLAIM_STEPS.length - 1 ? null : { status: CLAIM_STEPS[i + 1].id };
    });
  },
  // patch(item) → fields to merge into posts / claims, or null when it does not allow the change
  change(part, id, patch) {
    const d = this.read();
    const i = d[part].findIndex((x) => x.id === id);
    const p = i < 0 ? null : patch(d[part][i]);
    if (!p) return null;
    d[part][i] = { ...d[part][i], ...p };
    return writeJSON(this.KEY, d) ? d[part][i] : null;
  },
  newId: (prefix) => `${prefix}-${Date.now().toString(36)}`
};
// The user's posts come first. Sample ids are numbers, the user's are strings, so compare with String(id).
export const allLostPosts = () => [...LostMine.read().posts.map((p) => ({ ...p, mine: true })), ...LOST_POSTS];
export const lostPost = (id) => allLostPosts().find((p) => String(p.id) === String(id));

// Open posts (lost or found) near the owner, for the logged-in home: LostNear.list({ limit }) →
// Promise<Post[]>. Posts in the owner's ward first, newest first within each group. An owner without a
// province gets the newest open posts anywhere (near is ignored).
// Demo stand-in: every sample post counts as the owner's province; a post is in the ward when its area
// contains the ward name without "Phường " / "Xã " / "Thị trấn ".
// BACKEND: docs/api.md#lost-and-found (GET /lost-posts?status=open&near=me&limit=3)
export const LostNear = {
  list({ limit = 3 } = {}) {
    return Promise.resolve().then(() => {
      const me = Account.get();
      const ward = !me.ownerProvince ? '' : foldText((me.ownerWard || '').replace(/^\s*(phường|xã|thị trấn)\s+/i, '')).trim();
      const inWard = (p) => (ward && foldText(p.area || '').includes(ward) ? 0 : 1);
      return allLostPosts()
        .filter((p) => p.status === 'lost' || p.status === 'found')
        .sort((a, b) => inWard(a) - inWard(b) || new Date(b.at) - new Date(a.at))
        .slice(0, limit);
    });
  }
};

/* 4. Shared rendering */
export const statusBadge = (s) => html`<span class="st ${LOST_STATUS[s].cls}">${LOST_STATUS[s].label}</span>`;
export function lostCard(p) {
  return html`
    <a class="lcard" href="lost-detail.html?id=${encodeURIComponent(p.id)}">
      <span class="lcard__img ph" style="background:${p.bg}">${postImg(p) || 'Ảnh bé'} ${statusBadge(p.status)}</span>
      <span class="lcard__body">
        <span class="lcard__name">${p.name} ${p.petid && html`<span class="ptag ptag--mint">Có PetID</span>`}${p.mine && html` <span class="ptag ptag--orange">Tin của bạn</span>`}</span>
        <span class="lcard__desc">${p.desc}</span>
        <span class="lcard__meta">${icon('i-pin', 'icon icon--xs')} ${p.area} · ${lostAgo(p.at)}</span>
      </span>
    </a>`;
}

const govTag = () => html`<span class="gov-tag">${icon('i-shield', 'icon icon--xs')} Thông báo chính quyền</span>`;
export const strayBadge = (n) => { const s = STRAY_STATUS[strayStatus(n)]; return html`<span class="sst ${s.cls}">${s.label}</span>`; };
// label = false when "Hạn nhận lại" is already shown before it
export function strayWhen(n, label = true) {
  const st = strayStatus(n);
  if (st === 'collected') return 'Bé đã về với chủ';
  if (st === 'expired') return `Hết hạn ngày ${lostDmy(strayDeadline(n))}`;
  const left = strayDaysLeft(n);
  const day = lostDmy(strayDeadline(n));
  const pre = label ? 'Hạn nhận lại: ' : '';
  const shown = label ? day.slice(0, 5) : day;   // card: 27/12 · detail: 27/12/2026
  return left <= 1 ? html`${pre}<b class="sst-due">${shown} · sắp hết hạn</b>` : html`${pre}<b>${shown}</b> · còn ${left} ngày`;
}
export function strayCard(n) {
  return html`
    <a class="lcard lcard--stray" href="stray-detail.html?id=${n.id}">
      <span class="lcard__img ph" style="background:${n.bg}">${postImg(n) || 'Ảnh bé'} ${strayBadge(n)}</span>
      <span class="lcard__body">
        ${govTag()}
        <span class="lcard__name">${n.title}</span>
        <span class="lcard__desc">${STRAY_UNIT(n)} · Mã ${n.code}</span>
        <span class="lcard__meta">${icon('i-pin', 'icon icon--xs')} ${n.place}, ${n.district}</span>
        <span class="lcard__meta">${icon('i-clock', 'icon icon--xs')} ${strayWhen(n)}</span>
      </span>
    </a>`;
}

// "Tin của tôi": the user's posts and claims, used on lost.html and account.html?section=lost-posts
const CLAIM_IDS = CLAIM_STEPS.map((s) => s.id);
function myPostRow(p) {
  const kind = (p.kind || p.status) === 'found' ? 'Tin nhặt được' : 'Tin báo mất';   // kind keeps the original type after "reunited"
  const open = p.status !== 'home';
  return html`
    <article class="mlc" aria-labelledby="mlp-${p.id}">
      <span class="mlc__img ph" style="background:${p.bg}" aria-hidden="true">${postImg(p) || 'Ảnh'}</span>
      <div class="mlc__body">
        <div class="mlc__top"><span class="mlc-badge mlc-badge--${p.status}">${LOST_STATUS[p.status].label}</span><span class="muted">${kind} · Đăng ${lostAgo(p.createdAt || p.at).toLowerCase()}</span></div>
        <h3 id="mlp-${p.id}"><a href="lost-detail.html?id=${encodeURIComponent(p.id)}">${p.name}</a></h3>
        <p class="muted">${p.desc} · ${p.area}</p>
        <div class="mlc__btns">
          <a class="btn btn--outline btn--sm" href="lost-detail.html?id=${encodeURIComponent(p.id)}">Xem tin</a>
          ${open && html`<button type="button" class="btn btn--outline btn--sm" data-ml-edit="${p.id}">Sửa tin</button>`}
          ${open && html`<button type="button" class="btn btn--primary btn--sm" data-ml-home="${p.id}">${p.status === 'found' ? 'Đã trả bé cho chủ' : 'Đã tìm thấy bé'}</button>`}
          <button type="button" class="mlc__link" data-ml-remove="${p.id}">Gỡ tin</button>
        </div>
      </div>
    </article>`;
}
function myClaimRow(c) {
  const n = strayNotice(c.noticeId);
  const closed = c.status === CLAIM_CLOSED.id;
  const at = CLAIM_IDS.indexOf(c.status);
  const canAct = !closed && c.status !== 'collected';
  return html`
    <article class="mlc${closed ? ' is-closed' : ''}" aria-labelledby="mlc-${c.id}">
      <span class="mlc__img ph" style="background:${n.bg}" aria-hidden="true">${postImg(n) || 'Ảnh'}</span>
      <div class="mlc__body">
        <div class="mlc__top"><span class="mlc-badge mlc-badge--${closed ? 'closed' : c.status}">${closed ? CLAIM_CLOSED.label : CLAIM_STEPS[at].label}</span><span class="muted">Đơn nhận lại · Mã đơn ${c.id}</span></div>
        <h3 id="mlc-${c.id}"><a href="stray-detail.html?id=${n.id}">${c.petName}</a> <span class="muted">· ${n.title}</span></h3>
        <p class="muted">Gửi ${STRAY_UNIT(n)} · Hẹn nhận ${lostDmy(c.pickupDate)}${c.pickupTime ? `, ${c.pickupTime}` : ''}</p>
        ${closed ? html`<p class="mlc__next">${c.closedReason || 'Đơn đã đóng.'}</p>` : html`
        <ol class="mlc-track" aria-label="Tiến trình đơn">
          ${CLAIM_STEPS.map((s, i) => html`<li class="${i < at ? 'is-done' : ''}"${i === at && html` aria-current="step"`}><span>${i + 1}</span>${s.label}</li>`)}
        </ol>
        <p class="mlc__next"><strong>Tiếp theo:</strong> ${CLAIM_STEPS[at].next}</p>`}
        <div class="mlc__btns">
          <a class="btn btn--outline btn--sm" href="stray-detail.html?id=${n.id}">Xem thông báo</a>
          ${canAct && html`<button type="button" class="mlc__link" data-ml-withdraw="${c.id}">Rút đơn</button>`}
          ${canAct && html`<button type="button" class="mlc__link mlc__link--demo" data-ml-next="${c.id}">Demo: sang bước tiếp</button>`}
        </div>
      </div>
    </article>`;
}
// data = LostMine.list() result
function myLostHTML({ posts, claims }) {
  if (!posts.length && !claims.length) {
    return html`
      <div class="empty-state">
        <strong>Bạn chưa có tin hay đơn nào</strong>
        <p class="muted">Tin báo mất, tin nhặt được và đơn nhận lại bé bị thả rông của bạn sẽ hiện ở đây để theo dõi.</p>
        <div class="btn-row">
          <a class="btn btn--danger btn--sm" href="lost-report.html">Báo mất thú cưng</a>
          <a class="btn btn--outline btn--sm" href="found-report.html">Tôi nhặt được thú cưng</a>
          <a class="btn btn--outline btn--sm" href="lost.html?tab=stray">Xem thông báo thả rông</a>
        </div>
      </div>`;
  }
  // open items first
  const sortedClaims = [...claims].sort((x, y) => (x.status === CLAIM_CLOSED.id) - (y.status === CLAIM_CLOSED.id));
  const sortedPosts = [...posts].sort((x, y) => (x.status === 'home') - (y.status === 'home'));
  return html`
    ${claims.length > 0 && html`<section class="ml-group" aria-labelledby="ml-claims"><h2 id="ml-claims" tabindex="-1">Đơn nhận lại vật nuôi <span class="muted">(${claims.length})</span></h2>${sortedClaims.map(myClaimRow)}</section>`}
    ${posts.length > 0 && html`<section class="ml-group" aria-labelledby="ml-posts"><h2 id="ml-posts" tabindex="-1">Tin tôi đã đăng <span class="muted">(${posts.length})</span></h2>${sortedPosts.map(myPostRow)}</section>`}`;
}
// Loads "Tin của tôi" into box. A newer call for the same box wins. Resolves the data, or null when it failed.
const myLostSeq = new WeakMap();
export function loadMyLost(box) {
  const seq = (myLostSeq.get(box) || 0) + 1;
  myLostSeq.set(box, seq);
  box.setAttribute('aria-busy', 'true');
  return LostMine.list().then((data) => {
    if (myLostSeq.get(box) !== seq) return null;
    box.innerHTML = myLostHTML(data);
    return data;
  }, () => { if (myLostSeq.get(box) === seq) showToast('Chưa tải được tin của bạn. Tải lại trang để thử lại.'); return null; })
    .finally(() => { if (myLostSeq.get(box) === seq) box.removeAttribute('aria-busy'); });
}
/* "Sửa tin": a dialog for an open post of the user's (lost.html Tin của tôi, account.html, lost-detail.html).
   Edits what changes while searching: short description, area, time, marks, what the pet wears; breed and colour
   (and the name of a lost pet) only when the post is not tied to a profile pet, whose details come from the profile.
   Reunited posts are not edited. Resolves true when saved. BACKEND: docs/api.md#lost-and-found */
const LOST_EDIT_MAX = { name: 40, desc: 80, area: 120, breed: 40, color: 40, marks: 500, wear: 120 };
export function editLostPost(id) {
  return LostMine.list().then(({ posts }) => editLostDialog(posts.find((p) => p.id === id)), () => {
    showToast('Chưa tải được tin. Tải lại trang để thử lại.');
    return false;
  });
}
function editLostDialog(post) {
  if (!post || post.status === 'home') return Promise.resolve(false);
  const found = (post.kind || post.status) === 'found';
  // Filler written when a field was left empty: show it as an empty field, write it back if still empty
  const blank = { breed: 'Chưa rõ', color: 'Chưa rõ', marks: found ? 'Người nhặt chưa nhập thêm' : 'Chủ nuôi chưa nhập thêm' };
  const val = (k) => (post[k] && post[k] !== blank[k] ? post[k] : '');
  const free = !post.fromPet;   // not a profile pet: breed / colour (and a lost pet's name) can change
  const at = new Date(post.at);
  const field = (k, label, required = false) => html`<label class="field">${label}<input name="${k}" maxlength="${LOST_EDIT_MAX[k]}" value="${val(k)}"${required && html` required`}></label>`;

  let dlg = document.getElementById('lost-edit-dlg');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'lost-edit-dlg';
    dlg.className = 'ask-dlg lost-edit';
    dlg.setAttribute('aria-labelledby', 'lost-edit-title');
    document.body.append(dlg);
  }
  if (!dlg.showModal) { showToast('Trình duyệt này chưa hỗ trợ sửa tin.'); return Promise.resolve(false); }
  dlg.innerHTML = html`
    <form method="dialog" class="lost-edit__form" novalidate>
      <h2 class="lost-edit__title" id="lost-edit-title">Sửa tin: ${post.name}</h2>
      ${free && !found && field('name', 'Tên bé', true)}
      ${field('desc', 'Mô tả ngắn (hiện trên thẻ tin)', true)}
      ${field('area', found ? 'Nơi nhặt được' : 'Nơi thấy bé lần cuối', true)}
      <div class="lost-edit__row">
        <label class="field">Ngày<input type="date" name="date" required max="${isoDay()}" value="${isoDay(at)}"></label>
        <label class="field">Giờ (gần đúng)<input type="time" name="time" value="${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}"></label>
      </div>
      ${free && html`<div class="lost-edit__row">${field('breed', 'Giống')}${field('color', 'Màu lông')}</div>`}
      <label class="field">Đặc điểm nhận dạng<textarea name="marks" rows="3" maxlength="${LOST_EDIT_MAX.marks}">${val('marks')}</textarea></label>
      ${field('wear', found ? 'Đồ bé đang đeo' : 'Lúc mất đang đeo')}
      ${!free && html`<p class="muted">Tên, giống và màu lông lấy từ hồ sơ của bé. Sửa ở trang hồ sơ.</p>`}
      <div class="ask-dlg__acts">
        <button type="button" class="btn btn--outline btn--sm" data-edit="cancel">Hủy</button>
        <button type="submit" class="btn btn--primary btn--sm">Lưu thay đổi</button>
      </div>
    </form>`;
  const form = dlg.querySelector('form');
  return new Promise((resolve) => {
    let saved = false;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = [...form.elements].find((f) => f.willValidate && !f.checkValidity());
      if (bad) { bad.reportValidity(); return; }
      const v = (k) => (form.elements[k] ? form.elements[k].value.trim() : undefined);
      const patch = { desc: v('desc'), area: v('area'), at: lostAt(v('date'), v('time')), marks: v('marks') || blank.marks,
        wear: v('wear') || 'Không đeo gì', updatedAt: new Date().toISOString() };
      if (free) { patch.breed = v('breed') || blank.breed; patch.color = v('color') || blank.color; }
      if (free && !found) patch.name = v('name');
      if (!LostMine.editPost(post.id, patch)) { showToast('Chưa lưu được tin.'); return; }   // BACKEND: docs/api.md#lost-and-found
      saved = true;
      dlg.close();
    });
    form.querySelector('[data-edit="cancel"]').addEventListener('click', () => dlg.close());
    dlg.addEventListener('close', () => resolve(saved), { once: true });   // Esc closes too; no backdrop close (typed edits would be lost)
    dlg.showModal();
    form.querySelector('input').focus();
  });
}

// afterChange(focusSel) reloads the list (a Promise) and puts focus back somewhere sensible; the toast follows.
// BACKEND: docs/api.md#lost-and-found
export function bindMyLost(box, afterChange) {
  const done = (sel, msg) => Promise.resolve(afterChange(sel)).then(() => showToast(msg));
  const failed = () => { showToast('Không lưu được.'); return afterChange(); };
  box.addEventListener('click', (e) => {
    const edit = e.target.closest('[data-ml-edit]');
    if (edit) {
      const id = edit.dataset.mlEdit;
      editLostPost(id).then((saved) => {
        if (!saved) { edit.focus(); return; }
        done(`#mlp-${id} a`, 'Đã cập nhật tin.');
      });
    }
    const home = e.target.closest('[data-ml-home]');
    const remove = e.target.closest('[data-ml-remove]');
    const withdraw = e.target.closest('[data-ml-withdraw]');
    const next = e.target.closest('[data-ml-next]');
    if (home) {
      if (!LostMine.markHome(home.dataset.mlHome)) { failed(); return; }
      done(`#mlp-${home.dataset.mlHome} a`, 'Chúc mừng bé đã về nhà! Tin chuyển sang "Đã đoàn tụ".');
    }
    if (remove) {
      askConfirm('Gỡ tin này? Tin sẽ không hiện trên MyPet nữa.', { ok: 'Gỡ tin', danger: true }).then((ok) => {
        if (!ok) return;
        if (!LostMine.removePost(remove.dataset.mlRemove)) { failed(); return; }
        done('#ml-posts', 'Đã gỡ tin.');
      });
    }
    if (withdraw) {
      askConfirm('Rút đơn nhận lại này? Đơn vị tiếp nhận sẽ được báo. Bạn vẫn nộp lại được nếu bé chưa hết hạn nhận.', { ok: 'Rút đơn', danger: true }).then((ok) => {
        if (!ok) return;
        if (!LostMine.withdrawClaim(withdraw.dataset.mlWithdraw)) { failed(); return; }
        done(`#mlc-${withdraw.dataset.mlWithdraw} a`, 'Đã rút đơn.');
      });
    }
    if (next) {   // demo only: plays the authority moving the claim on
      const id = next.dataset.mlNext;
      const c = LostMine.advanceClaimDemo(id);
      if (!c) { failed(); return; }
      done(`#mlc-${id} a`, `Demo: đơn chuyển sang "${CLAIM_STEPS[CLAIM_IDS.indexOf(c.status)].label}".`);
    }
  });
}
