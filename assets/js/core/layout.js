/* Shared by every page: header, footer, icons and utilities.
   Each page needs <body data-page="…">, #site-header and #site-footer, and a module script that imports this file.
   1 Utilities, account · 1b Notifications · 2 Header/footer · 3 Nav + mega menu · 4 Dropdowns, Esc · 5 Cart · 6 Search, newsletter, demo links */
import {
  html, readObj, writeJSON, isoDayIn, readJSON, phoneDigits, readList, foldText, shortPetId, isEmail
} from './util.js';
import { SITE_CONTACT, NAV_ITEMS, MEGA_MENUS } from '../data/site-data.js';
import { petPhotoOk } from '../data/pet-rules.js';
import { accountPet, ACCOUNT_PETS } from '../data/account-pets.js';

/* 1. Utilities */
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const icon = (id, cls = 'icon') => html`<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
// Pet photo for any page: the chosen photo (or the one of the same id in ACCOUNT_PETS),
// else a coloured circle with the first letter. cls sizes the frame per page.
export function petPic(p, cls, fallback) {
  const own = accountPet(p.id);
  const photo = [p.photo, own && own.photo].find((v) => petPhotoOk(v));
  const text = fallback !== undefined ? fallback : Array.from(String(p.name || '?'))[0];
  return html`<span class="${cls} pet-pic${photo ? ' has-photo' : ''}" style="background:${p.bg || p.backgroundColor || ''}" aria-hidden="true">${photo ? html`<img src="${photo}" alt="" decoding="async">` : text}</span>`;
}
// Photo filling a .ph frame of an adoption, lost or stray post; '' without one, so the caller can print its fallback
// text. A post made from a profile (fromPet) shows that pet's photo. img is for the sample posts only: anything
// but a file of ours is ignored, because posts also come from localStorage.
export function postImg(p, alt = '') {
  const own = p.fromPet && accountPet(p.fromPet);
  const src = own ? own.photo : p.img;
  const ok = own ? petPhotoOk(src) : /^assets\/images\/posts\/[a-z-]+\.webp$/.test(src || '');
  return ok ? html`<img class="ph-img" src="${src}" alt="${alt}" loading="lazy" decoding="async">` : '';
}
// auth.js only accepts next values like "page.html?…"
export const loginUrl = (next) => `login.html?next=${encodeURIComponent(next)}`;
const PAGE = document.body.dataset.page || 'home';

let toastTimer;
// With undo: adds a "Hoàn tác" button (also Ctrl/⌘ + Z) and pauses on hover /
// focus. Used when deleting the user's own entries: delete at once, no confirm.
export function showToast(message, { undo } = {}) {
  const toast = $('#toast');
  const ms = undo ? 7000 : 3200;
  const hide = () => { toast.hidden = true; toast.replaceChildren(); };
  const arm = () => { clearTimeout(toastTimer); toastTimer = setTimeout(hide, ms); };
  toast.replaceChildren(message);
  if (undo) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'toast__undo';
    b.textContent = 'Hoàn tác';
    b.setAttribute('aria-keyshortcuts', 'Control+Z');
    b.addEventListener('click', () => { clearTimeout(toastTimer); hide(); undo(); }, { once: true });
    toast.append(' ', b);
  }
  toast.onmouseenter = toast.onfocusin = () => clearTimeout(toastTimer);
  toast.onmouseleave = toast.onfocusout = arm;
  toast.hidden = false;
  arm();
}
// Multi-step forms: shows step i, updates the stepper and the Back / Next /
// Submit buttons. Each form handles focus, summaries and validation itself.
export function paintSteps(i, { steps, stepper, back, next, submit }) {
  const last = i === steps.length - 1;
  steps.forEach((s, n) => { s.hidden = n !== i; });
  $$(`${stepper} li`).forEach((li, n) => {
    li.classList.toggle('is-done', n < i);
    if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  });
  // The stepper sits on the title row: "Bước 2/3 · <current step>", with a
  // thin bar under the row (.report__head, lost.css) filled to the same share.
  const ol = $(stepper);
  ol.dataset.step = `Bước ${i + 1}/${steps.length}`;
  const head = ol.closest('.report__head');
  if (head) head.style.setProperty('--step-pct', `${((i + 1) / steps.length) * 100}%`);
  $(back).hidden = i === 0;
  $(next).hidden = last;
  $(submit).hidden = !last;
}

// Empty-state buttons click the page's own button: <button
// data-proxy="#hb-add">. Selectors only come from page markup.
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-proxy]');
  if (b) document.querySelector(b.dataset.proxy)?.click();
});
document.addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'z') return;
  const b = document.querySelector('#toast:not([hidden]) .toast__undo');
  const t = e.target;
  if (!b || t.closest?.('input, textarea, select, [contenteditable="true"]') || document.querySelector('dialog[open]')) return;
  e.preventDefault();
  b.click();
});

// Replaces window.confirm for actions that affect others. Resolves true only on the confirm
// button. Cancel is focused so a stray Enter is safe. cancel: null shows a single-button notice.
export function askConfirm(message, { ok = 'Đồng ý', cancel = 'Hủy', danger = false } = {}) {
  let dlg = document.getElementById('ask-dlg');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'ask-dlg';
    dlg.className = 'ask-dlg';
    dlg.setAttribute('aria-describedby', 'ask-msg');
    dlg.innerHTML = '<p class="ask-dlg__msg" id="ask-msg"></p><div class="ask-dlg__acts"><button type="button" class="btn btn--outline btn--sm" data-ask="no"></button><button type="button" class="btn btn--sm" data-ask="yes"></button></div>';
    document.body.append(dlg);
  }
  if (!dlg.showModal) { if (cancel === null) { window.alert(message); return Promise.resolve(true); } return Promise.resolve(window.confirm(message)); }
  const yes = dlg.querySelector('[data-ask="yes"]');
  const no = dlg.querySelector('[data-ask="no"]');
  dlg.querySelector('#ask-msg').textContent = message;
  dlg.setAttribute('aria-label', cancel === null ? 'Thông báo' : 'Xác nhận');
  yes.textContent = ok;
  no.textContent = cancel;
  yes.className = `btn btn--sm ${danger ? 'btn--danger' : 'btn--primary'}`;
  return new Promise((resolve) => {
    const done = (v) => {
      dlg.removeEventListener('click', onClick);
      dlg.removeEventListener('close', onClose);
      if (dlg.open) dlg.close();
      resolve(v);
    };
    const onClick = (e) => {
      const b = e.target.closest('[data-ask]');
      if (b) { done(b.dataset.ask === 'yes'); return; }
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();   // clicks on the dialog padding also target the dialog, so check the box
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) done(false);
    };
    // A close event from the previous dialog can arrive after a new one opened
    const onClose = () => { if (!dlg.open) done(false); };
    dlg.addEventListener('click', onClick);
    dlg.addEventListener('close', onClose);
    dlg.showModal();
    no.hidden = cancel === null;
    (cancel === null ? yes : no).focus();
  });
}

// canNativeShare should be checked before rendering a data-share="native" button
export const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
export function copyLink(url = location.href, okMsg = 'Đã sao chép link.') {
  return (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject())
    .then(() => showToast(okMsg))
    .catch(() => showToast('Không sao chép được, hãy copy link trên thanh địa chỉ.'));
}
export function shareLink({ title = document.title, text = '', url = location.href } = {}) {
  if (!canNativeShare) return copyLink(url);
  return navigator.share({ title, text, url }).catch((e) => { if (e && e.name !== 'AbortError') copyLink(url); });
}

// Shortcuts outside inputs and dialogs: "/" focuses the page search (data-shortcut="search")
// or the header search, "N" clicks data-shortcut="new". Set aria-keyshortcuts on them.
const isShown = (el) => !!(el && el.getClientRects().length);
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
  if (document.querySelector('dialog[open]')) return;
  if (e.key === '/') {
    const box = [...document.querySelectorAll('[data-shortcut="search"]')].find(isShown) || document.getElementById('search-input');
    if (isShown(box)) { e.preventDefault(); box.focus(); if (box.select) box.select(); }
  } else if (e.key === 'n' || e.key === 'N') {
    const b = [...document.querySelectorAll('[data-shortcut="new"]')].find(isShown);
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
  }
});

// Horizontal rail of round images (.circles in style.css). items: [{ href, label, bg, img
// }]; img null shows the bg colour. Arrows appear only when items are hidden on that side.
export function circleRail(box, items, { labelledby = '' } = {}) {
  box.innerHTML = html`
    <button type="button" class="circles__nav circles__nav--prev" aria-label="Xem phía trước" hidden>${icon('i-chev')}</button>
    <ul class="circles__track" role="list"${labelledby ? html` aria-labelledby="${labelledby}"` : ''}>${items.map((c) => html`
      <li class="circles__item">
        <a class="circle-card" href="${c.href}">
          <span class="circle-card__img ph" style="background:${c.bg}">${c.img ? html`<img src="${c.img}" alt="" loading="lazy">` : `Ảnh ${c.label.toLowerCase()}`}</span>
          <span class="circle-card__name">${c.label}</span>
        </a>
      </li>`)}
    </ul>
    <button type="button" class="circles__nav circles__nav--next" aria-label="Xem thêm" hidden>${icon('i-chev')}</button>`;
  const track = $('.circles__track', box);
  const prev = $('.circles__nav--prev', box);
  const next = $('.circles__nav--next', box);
  function update() {
    const max = track.scrollWidth - track.clientWidth;
    const focused = document.activeElement;
    prev.hidden = track.scrollLeft <= 2;
    next.hidden = track.scrollLeft >= max - 2;
    // keeps keyboard focus when the focused arrow hides
    if (focused === next && next.hidden && !prev.hidden) prev.focus();
    if (focused === prev && prev.hidden && !next.hidden) next.focus();
  }
  const slide = (dir) => track.scrollBy({
    left: dir * Math.max(track.clientWidth * 0.8, 200),
    behavior: UIPrefs.scroll()
  });
  prev.addEventListener('click', () => slide(-1));
  next.addEventListener('click', () => slide(1));
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

// Grid / list toggle for list pages. The choice is saved per page (UIPrefs.views). List view adds .is-rows
// to the grid. Returns paint(listShown); pages with a map call paint(false) while the map is shown.
export function layoutToggle(seg, grid, key) {
  function paint(listShown = true) {
    const v = UIPrefs.view(key);
    grid.classList.toggle('is-rows', v === 'list');
    $$('[data-layout]', seg).forEach((b) => b.setAttribute('aria-pressed', String(listShown && b.dataset.layout === v)));
  }
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('[data-layout]');
    if (!b) return;
    UIPrefs.setView(key, b.dataset.layout);
    paint();
  });
  paint();
  return paint;
}

// Demo account stored in localStorage (no server yet). mypet_session = '1' means
// logged in (login.html, or ?login=1 / 0 on any link). mypet_owner holds the
// owner details shared by account.html, add-pet, the ambassador form and booking.
// BACKEND: docs/api.md#account-and-login
export const Account = {
  SESSION: 'mypet_session',
  OWNER: 'mypet_owner',
  loggedIn() {
    try { return localStorage.getItem(this.SESSION) === '1'; } catch (e) { return false; }
  },
  login() { try { localStorage.setItem(this.SESSION, '1'); } catch (e) { /* storage blocked: ignore */ } },
  logout() { try { localStorage.removeItem(this.SESSION); } catch (e) { } },
  get() {
    return readObj(this.OWNER);
  },
  save(patch) {
    const data = { ...this.get(), ...patch };
    writeJSON(this.OWNER, data);
    return data;
  },
  // Set by MyPet when it approves the ambassador application: a group id of AMB_ROLES (ambassador-data.js).
  // Demo: an account that never had the field counts as an ambassador
  isAmbassador() { return this.loggedIn() && ['community', 'expert', 'travel', 'creator'].includes(this.get().ambassador ?? 'community'); },
  // "Nguyễn Văn An" → "An"
  firstName: (name) => (name || '').trim().split(/\s+/).pop() || '',
  initial(name) { return (this.firstName(name)[0] || '').toUpperCase(); },
  // How MyPet sends care reminders, one setting for every pet (Tài khoản › Cài đặt chung, account.js;
  // read by the reminder dialog in pet-profile/reminders.js). Owner fields; defaults: SMS on, email off, app on.
  REMIND_DEFAULT: { remindSms: true, remindEmail: false, remindApp: true },
  remindChannels() {
    const d = this.get();
    return Object.fromEntries(Object.entries(this.REMIND_DEFAULT).map(([k, def]) => [k, typeof d[k] === 'boolean' ? d[k] : def]));
  }
};
const LOGIN_QS = new URLSearchParams(location.search).get('login');
if (LOGIN_QS === '1') Account.login();
if (LOGIN_QS === '0') Account.logout();
// ?ambassador=community | expert | travel | creator stands in for MyPet's approval, ?ambassador=0 undoes it
const AMB_QS = new URLSearchParams(location.search).get('ambassador');
if (AMB_QS !== null) Account.save({ ambassador: AMB_QS === '0' ? '' : AMB_QS });

export function avatarHTML(owner, cls = 'avatar-me') {
  if (owner.ownerAvatar) return html`<span class="${cls}"><img src="${owner.ownerAvatar}" alt=""></span>`;
  const letter = Account.initial(owner.ownerName);
  return html`<span class="${cls}" aria-hidden="true">${letter || icon('i-user', 'icon icon--sm')}</span>`;
}

const accountWhoHTML = (me) => html`${avatarHTML(me, 'avatar-me avatar-me--lg')}
  <span><strong>${me.ownerName || 'Chưa có tên'}</strong><span>${me.ownerPhone || 'Chưa có số điện thoại'}</span></span>`;

// Called by the account page after saving
export function paintAccountHeader() {
  const btn = $('#btn-account');
  if (!btn) return;
  const me = Account.get();
  const short = Account.firstName(me.ownerName) || 'Tài khoản';
  $('.avatar-me', btn).outerHTML = avatarHTML(me);
  $('.account-text__action', btn).textContent = short;
  btn.setAttribute('aria-label', `Xin chào ${short} – menu tài khoản`);
  $('#account-menu .account-who').innerHTML = accountWhoHTML(me);
}

// Used twice: the account dropdown and the phone menu
const accountLinksHTML = () => html`
          <a href="account.html">Hồ sơ của tôi</a>
          <a href="account.html?section=pets">Thú cưng của tôi</a>
          <a href="account.html?section=appointments">Lịch hẹn thú y</a>
          <a href="account.html?section=orders">Đơn hàng Petshop</a>
          <a href="account.html?section=settings">Cài đặt chung</a>
          <hr>
          <button type="button" class="dropdown__item" data-logout>Đăng xuất</button>`;

function accountHeaderHTML() {
  if (!Account.loggedIn()) return html`
      <a class="header-link header-link--account" href="login.html" aria-label="Xin chào, đăng nhập">
        <svg class="icon icon--lg" aria-hidden="true"><use href="#i-user"/></svg>
        <span class="account-text">
          <span class="account-text__hello">Xin chào</span>
          <span class="account-text__action">Đăng nhập</span>
        </span>
      </a>`;
  const me = Account.get();
  const shortName = Account.firstName(me.ownerName);
  return html`
      <div class="dropdown dropdown--account">
        <button type="button" class="header-link header-link--account" id="btn-account" aria-expanded="false" aria-controls="account-menu" aria-label="Xin chào ${shortName || 'Tài khoản'} – menu tài khoản">
          ${avatarHTML(me)}
          <span class="account-text">
            <span class="account-text__hello">Xin chào</span>
            <span class="account-text__action">${shortName || 'Tài khoản'}</span>
          </span>
          <svg class="icon icon--xs" aria-hidden="true"><use href="#i-chev"/></svg>
        </button>
        <div class="dropdown__menu" id="account-menu" hidden>
          <div class="account-who">${accountWhoHTML(me)}</div>
          <hr>${accountLinksHTML()}
        </div>
      </div>`;
}

/* 1b. Notifications (logged in only). Sample list with dates relative to today. The 3 care items match TODOS in data/pet-tasks-data.js; change both together. Read ids are saved in mypet_notif_read.
   BACKEND: docs/api.md#notifications */
const NOTIF_KEY = 'mypet_notif_read';
const notifDue = (n) => `hạn ${isoDayIn(n).slice(8, 10)}/${isoDayIn(n).slice(5, 7)} · còn ${n} ngày`;
// group: 'care' | 'update'. pet: pet id when it is about one pet. ago: days ago (0 = today).
function notifList() {
  return [
    { id: 'c-milo-rabies', pet: 'milo', group: 'care', icon: 'i-calendar', title: 'Tiêm nhắc lại vắc xin dại', sub: `Milo · ${notifDue(6)}`, ago: 0, at: '08:00', href: `pet-calendar.html?day=${isoDayIn(6)}&pet=milo` },
    { id: 'c-mochi-deworm', pet: 'mochi', group: 'care', icon: 'i-calendar', title: 'Tẩy giun định kỳ', sub: `Mochi · ${notifDue(12)}`, ago: 0, at: '08:00', href: `pet-calendar.html?day=${isoDayIn(12)}&pet=mochi` },
    { id: 'c-bong-checkup', pet: 'bong', group: 'care', icon: 'i-calendar', title: 'Khám sức khỏe lần đầu', sub: `Bông · ${notifDue(14)}`, ago: 1, at: '08:00', href: `pet-calendar.html?day=${isoDayIn(14)}&pet=bong` },
    { id: 'u-member', group: 'update', icon: 'i-user', title: 'Đã chấp nhận lời mời cùng chăm', sub: 'Lê Hoàng Nam giờ xem được hồ sơ Milo và Mochi', ago: 2, at: '19:42', href: 'account.html?section=members' },
    { id: 'u-lost', group: 'update', icon: 'i-alert', title: 'Có bé thất lạc gần bạn', sub: 'Chó Poodle nâu, vòng cổ đỏ · Cầu Giấy', ago: 3, at: '07:15', href: 'lost.html' },
    { id: 'u-health', pet: 'milo', group: 'update', icon: 'i-check', title: 'Đơn thuốc đã vào sổ sức khỏe', sub: 'Milo · khám da tại Phòng khám Thú y An Bình (mẫu)', ago: 20, at: '16:30', href: 'pet-profile.html?pet=milo' },
    { id: 'u-petid', pet: 'milo', group: 'update', icon: 'i-shield', title: 'PetID của Milo đã được kích hoạt', sub: 'Người nhặt được bé quét mã QR là liên hệ được bạn', ago: 400, at: '10:05', href: 'pet-profile.html?pet=milo' }
  ].filter((n) => !n.pet || accountPet(n.pet));   // drop notifications for deleted pets
}
const NOTIF_READ_SEED = ['u-health', 'u-petid'];   // first visit: the 2 old items count as read
function notifRead() {
  const v = readJSON(NOTIF_KEY);   // null = never saved, or corrupt
  if (v === null) return new Set(NOTIF_READ_SEED);
  return new Set(Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
}
function saveNotifRead(set) { writeJSON(NOTIF_KEY, [...set]); }
const notifWhen = (n) => (n.ago === 0 ? `Hôm nay ${n.at}` : n.ago === 1 ? `Hôm qua ${n.at}` : n.ago < 30 ? `${n.ago} ngày trước`
  : isoDayIn(-n.ago).split('-').reverse().join('/'));

function notifHeaderHTML() {
  if (!Account.loggedIn()) return '';
  return html`
      <div class="dropdown dropdown--notif">
        <button type="button" class="header-link header-link--icon" id="btn-notif" aria-expanded="false" aria-controls="notif-menu" aria-label="Thông báo">
          <svg class="icon icon--lg" aria-hidden="true"><use href="#i-bell"/></svg>
          <span class="notif-badge" id="notif-count" aria-hidden="true" hidden></span>
        </button>
        <div class="dropdown__menu notif-menu" id="notif-menu" hidden>
          <div class="notif-head"><h2>Thông báo</h2><button type="button" class="notif-head__all" data-notif-all>Đánh dấu đã đọc hết</button></div>
          <div class="notif-body" id="notif-list"></div>
          <a class="notif-foot" href="pet-calendar.html">Xem lịch chăm sóc của các bé</a>
        </div>
      </div>`;
}
function paintNotifs() {
  const list = $('#notif-list');
  if (!list) return;
  const read = notifRead();
  const all = notifList();
  const unread = all.filter((n) => !read.has(n.id)).length;
  const item = (n) => html`
    <a class="notif-item${read.has(n.id) ? '' : ' is-unread'}" href="${n.href}" data-notif="${n.id}">
      <span class="notif-item__icon">${icon(n.icon)}</span>
      <span class="notif-item__text"><strong>${n.title}</strong><span>${n.sub}</span><time>${notifWhen(n)}</time></span>
      ${!read.has(n.id) && html`<span class="notif-item__dot"><span class="visually-hidden">Chưa đọc</span></span>`}
    </a>`;
  list.innerHTML = html`${[['care', 'Lịch chăm sóc sắp tới'], ['update', 'Cập nhật MyPet']].map(([g, label]) => html`
    <section class="notif-group" aria-label="${label}"><h3>${label}</h3>${all.filter((n) => n.group === g).map(item)}</section>`)}`;
  const badge = $('#notif-count');
  badge.hidden = !unread;
  badge.textContent = unread > 9 ? '9+' : unread;
  $('#btn-notif').setAttribute('aria-label', unread ? `Thông báo, ${unread} chưa đọc` : 'Thông báo');
  $('[data-notif-all]').disabled = !unread;
}

/* 2. Header and footer */
const SPRITE_HTML = html`
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-paw" viewBox="0 0 24 24"><g fill="currentColor"><circle cx="6" cy="9" r="2.1"/><circle cx="10" cy="5.5" r="2.1"/><circle cx="14" cy="5.5" r="2.1"/><circle cx="18" cy="9" r="2.1"/><path d="M12 10.5c-3 0-6 3.6-6 6.3 0 1.9 1.5 2.7 3 2.7 1.3 0 2-.7 3-.7s1.7.7 3 .7c1.5 0 3-.8 3-2.7 0-2.7-3-6.3-6-6.3z"/></g></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></g></symbol>
  <symbol id="i-pin" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></g></symbol>
  <symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 5h16v10H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="i-chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-user" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></g></symbol>
  <symbol id="i-qr" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v.01M14 21h7v-4"/></g></symbol>
  <symbol id="i-steth" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M10 13v3a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="12" r="2"/></g></symbol>
  <symbol id="i-alert" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/></g></symbol>
  <symbol id="i-bell" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-calendar" viewBox="0 0 24 24"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-bag" viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-book" viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-filter" viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></g></symbol>
  <symbol id="i-clock" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></g></symbol>
  <symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></symbol>
  <symbol id="i-flag" viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-cart" viewBox="0 0 24 24"><path d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h9.4a1 1 0 0 0 1-.8L20 8H6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="19" r="1.5" fill="currentColor"/><circle cx="17" cy="19" r="1.5" fill="currentColor"/></symbol>
  <symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-sms" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 10h.01M12 10h.01M16 10h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="m3 7 9 6 9-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-truck" viewBox="0 0 24 24"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-return" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-card" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 10h18M7 15h3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="m9 12 2 2 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <!-- i-heart is an outline; set CSS --icon-fill: currentColor to fill it (for example "Đã lưu" in adopt.css) -->
  <symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" style="fill: var(--icon-fill, none)"/></symbol>
  <!-- Theme: light / dark / system (settings page) -->
  <symbol id="i-sun" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></g></symbol>
  <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="i-monitor" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></g></symbol>
  <!-- Grid / list view; "Tùy chỉnh trang chủ" (sliders); drag handle (6 dots) -->
  <symbol id="i-grip" viewBox="0 0 24 24"><g fill="currentColor"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></g></symbol>
  <symbol id="i-grid" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></g></symbol>
  <symbol id="i-rows" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="5" height="5" rx="1"/><rect x="3.5" y="14.5" width="5" height="5" rx="1"/><path d="M12 6h8.5M12 8.5h5M12 16h8.5M12 18.5h5"/></g></symbol>
  <symbol id="i-sliders" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></g></symbol>
  <!-- Service tiles in the search panel: Spa, Pet Hotel, rescue, community, Pet Cafe -->
  <symbol id="i-spa" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="15" r="5"/><circle cx="17" cy="7" r="3"/><circle cx="18.5" cy="16" r="1.5"/><path d="M6 3v3M4.5 4.5h3"/></g></symbol>
  <symbol id="i-home" viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v9H4zM10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-shield-heart" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6z"/><path d="M12 15.5s-3-1.8-3-4a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2.2-3 4-3 4z"/></g></symbol>
  <symbol id="i-users" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.8-3.5 3.2-5.5 6-5.5s5.2 2 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.5c2.3.2 3.9 1.9 4.5 4.5"/></g></symbol>
  <symbol id="i-cup" viewBox="0 0 24 24"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></symbol>
</svg>
`;

// Used twice: the help dropdown and the phone menu
const helpLinksHTML = () => html`
          ${SITE_CONTACT.zalo && html`<a href="${SITE_CONTACT.zalo}" target="_blank" rel="noopener">Chat qua Zalo</a>`}
          ${SITE_CONTACT.hotline && html`<a href="tel:${phoneDigits(SITE_CONTACT.hotline)}">Hotline: ${SITE_CONTACT.hotline}</a>`}
          ${(SITE_CONTACT.zalo || SITE_CONTACT.hotline) && html`<hr>`}
          <a href="help.html">Trung tâm trợ giúp</a>
          <a href="account.html?section=appointments">Tra cứu lịch hẹn</a>
          ${SITE_CONTACT.app && html`<a href="${SITE_CONTACT.app}" target="_blank" rel="noopener">Tải app MyPet</a>`}`;
const PROFILE_HREF = Account.loggedIn() ? 'pet-profile.html' : loginUrl('pet-profile.html');

// Menu for 900px and below, where the nav row, the PetID button, help and account leave the header.
// Built from the same NAV_ITEMS / MEGA_MENUS; a group is a <details>.
const menuGroup = (label, links, nav) => html`
      <details class="menu-group"><summary class="menu-row" ${nav && html`data-nav="${nav}"`}>${label}${icon('i-chev', 'icon icon--sm')}</summary>
        <div class="menu-group__links">${links}</div></details>`;
const MENU_HTML = html`
<dialog class="filter-sheet menu-sheet" id="menu-dialog" aria-labelledby="menu-title">
  <div class="filter-sheet__head"><h2 id="menu-title">Menu</h2>
    <button type="button" class="filter-sheet__close" id="menu-close" aria-label="Đóng menu">${icon('i-x')}</button></div>
  <div class="filter-sheet__body">
    <a class="btn btn--primary" href="add-pet.html">${icon('i-qr', 'icon icon--sm')} Đăng ký PetID</a>
    <nav aria-label="Danh mục chính">
      <a class="menu-row" href="${PROFILE_HREF}" data-nav="profile">Hồ sơ thú cưng</a>
      ${NAV_ITEMS.map((item) => (item.href
        ? html`<a class="menu-row" href="${item.href}" data-nav="${item.id}">${item.label}</a>`
        : menuGroup(item.label, MEGA_MENUS[item.id].cards.map((c) => html`<a href="${c.href}">${c.title}</a>`), item.id)))}
      <a class="menu-row" href="petshop.html" data-nav="petshop">Petshop</a>
    </nav>
    <div class="menu-sheet__more">
      ${Account.loggedIn() ? menuGroup('Tài khoản', accountLinksHTML()) : html`<a class="menu-row" href="login.html">Đăng nhập</a>`}
      ${menuGroup('Hỗ trợ 24/7', helpLinksHTML())}
    </div>
  </div>
</dialog>`;

const HEADER_HTML = html`
<a class="skip-link" href="#main">Bỏ qua menu, đến nội dung chính</a>
<header class="site-header" id="site-header">
  <!-- Row 1: logo, search, account -->
  <div class="container header-top">
    <a class="logo" href="index.html">
      <svg class="logo__icon" aria-hidden="true"><use href="#i-paw"/></svg>
      <span class="logo__text">
        <span class="logo__name">MyPet</span>
        <span class="logo__tagline">Vì thú cưng hạnh phúc hơn</span>
      </span>
      <span class="visually-hidden">, trang chủ</span>
    </a>

    <form class="search" id="search-form" role="search" aria-label="Tìm trên MyPet">
      <label for="search-input" class="visually-hidden">Tìm kiếm</label>
      <input id="search-input" type="search" placeholder="Tên thú cưng, PetID, cơ sở thú y, dịch vụ…" autocomplete="off"
        role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="search-panel" aria-keyshortcuts="/">
      <button type="submit" class="search__submit" aria-label="Tìm">
        <svg class="icon" aria-hidden="true"><use href="#i-search"/></svg>
      </button>
    </form>
    <!-- Search suggestions (section 6): outside the form, whose rounded box has overflow hidden; JS places it under the input -->
    <div class="ssearch" id="search-panel" role="listbox" aria-label="Gợi ý tìm kiếm" hidden></div>

    <div class="header-actions">
      <div class="dropdown dropdown--help">
        <button type="button" class="header-link" id="btn-help" aria-expanded="false" aria-controls="help-menu" aria-label="Hỗ trợ 24/7">
          <svg class="icon icon--brand" aria-hidden="true"><use href="#i-chat"/></svg>
          <span>Hỗ trợ 24/7</span>
          <svg class="icon icon--xs" aria-hidden="true"><use href="#i-chev"/></svg>
        </button>
        <div class="dropdown__menu" id="help-menu" hidden>
          <p class="dropdown__note">Đội ngũ MyPet hỗ trợ mọi lúc</p>${helpLinksHTML()}
        </div>
      </div>
      <a class="btn btn--primary btn--sm header-cta" href="add-pet.html">
        <svg class="icon icon--sm" aria-hidden="true"><use href="#i-qr"/></svg>
        Đăng ký PetID
      </a>
      <a class="pill pill--orange header-lost" href="lost.html" data-nav="lost" aria-label="Báo mất thú cưng">${icon('i-alert', 'icon icon--sm')}Báo mất</a>
      ${notifHeaderHTML()}
      <!-- Cart: only on shop pages (body data-page="petshop"); icon with a corner count, styled like the bell -->
      <a class="header-link header-link--icon" href="cart.html" id="cart-link" title="Giỏ hàng" aria-label="Giỏ hàng" hidden>
        <svg class="icon" aria-hidden="true"><use href="#i-cart"/></svg>
        <span class="notif-badge" id="cart-count" aria-hidden="true" hidden></span>
      </a>
      ${accountHeaderHTML()}
      <button type="button" class="header-link header-link--icon" id="btn-menu" aria-haspopup="dialog" aria-label="Menu">${icon('i-menu', 'icon icon--lg')}</button>
    </div>
  </div>

  <!-- Row 2, wider than 900px: main menu (JS builds the buttons from NAV_ITEMS in site-data.js) -->
  <nav class="main-nav" aria-label="Danh mục chính">
    <div class="container main-nav__inner">
      <div class="main-nav__list" id="nav-list"></div>
      <div class="main-nav__quick">
        <a class="pill pill--green" href="${PROFILE_HREF}" data-nav="profile">
          <svg class="icon icon--sm" aria-hidden="true"><use href="#i-paw"/></svg>
          Hồ sơ thú cưng
        </a>
        <a class="pill pill--orange" href="lost.html" data-nav="lost">
          <svg class="icon icon--sm" aria-hidden="true"><use href="#i-alert"/></svg>
          Báo mất thú cưng
        </a>
      </div>
    </div>
  </nav>

  <!-- Mega menu (JS fills it for the open item) -->
  <div class="mega" id="mega" hidden></div>
</header>
<div class="backdrop" id="backdrop" hidden></div>${MENU_HTML}`;

// Only contact rows that have a value in SITE_CONTACT
function footerContactHTML() {
  const c = SITE_CONTACT;
  const lines = [c.company, c.address, c.hotline && `Hotline: ${c.hotline}`, c.email && `Email: ${c.email}`].filter(Boolean);
  const socials = Object.entries(c.socials).filter(([, url]) => url)
    .map(([name, url]) => html`<a href="${url}" target="_blank" rel="noopener">${name}</a>`);
  return html`${lines.length > 0 && html`<address>${html.join(lines, html`<br>`)}</address>`}${socials.length > 0 && html`<div class="socials">${socials}</div>`}`;
}
const FOOTER_HTML = html`
<footer class="site-footer">
  <div class="container footer-grid">
    <div class="footer-brand">
      <div class="footer-brand__name">MyPet</div>
      <p>Đồng hành trọn đời cùng thú cưng</p>
      ${footerContactHTML()}
    </div>
    <nav class="footer-col" aria-label="Về MyPet">
      <h3>Về MyPet</h3>
      <a href="about.html">Giới thiệu</a><a href="knowledge.html">Blog</a><a href="lost.html">Cộng đồng</a><a href="register-partner.html">Trở thành đối tác</a>
    </nav>
    <nav class="footer-col" aria-label="Dịch vụ">
      <h3>Dịch vụ</h3>
      <a href="vets.html?type=clinic">Phòng khám thú y</a><a href="vets.html?type=hospital">Bệnh viện thú y</a><a href="vets.html?service=vaccination">Tiêm phòng</a><a href="vets.html?service=lab-test">Xét nghiệm</a><a href="vets.html?stay=1">Pet hotel</a>
    </nav>
    <nav class="footer-col" aria-label="Hỗ trợ">
      <h3>Hỗ trợ</h3>
      <a href="knowledge.html">Kiến thức chăm sóc</a><a href="pet-declaration-guide.html">Hướng dẫn khai báo</a><a href="account.html">Tài khoản MyPet</a><a href="help.html">Câu hỏi thường gặp</a>
    </nav>
    <form class="newsletter" id="newsletter" novalidate>
      <label for="nl-email" class="newsletter__title">Nhận kiến thức qua email</label>
      <div class="newsletter__row">
        <input id="nl-email" type="email" placeholder="Email của bạn" autocomplete="email">
        <button type="submit" class="btn btn--primary btn--sm">Đăng ký</button>
      </div>
      <label class="check check--light"><input type="checkbox" id="nl-consent"><span>Tôi đồng ý nhận tin từ MyPet và đã đọc <a href="policies.html#privacy" target="_blank" rel="noopener">Chính sách bảo mật</a>.</span></label>
      <p class="newsletter__error" id="nl-error" role="alert"></p>
    </form>
  </div>
  <div class="container footer-bottom">
    <span>© 2026 MyPet · Một sản phẩm trong hệ sinh thái TG Corp</span>
    <span class="footer-bottom__links"><a href="policies.html#privacy">Chính sách bảo mật</a><a href="policies.html#terms">Điều khoản sử dụng</a></span>
  </div>
</footer>
<div class="toast" id="toast" role="status" aria-live="polite" hidden></div>`;

document.body.insertAdjacentHTML('afterbegin', SPRITE_HTML);
$('#site-header').outerHTML = HEADER_HTML;
$('#site-footer').outerHTML = FOOTER_HTML;
if (DemoMode.on()) {
  document.body.insertAdjacentHTML('beforeend', '<div class="demo-badge" id="demo-badge" role="status">Chế độ trình diễn<button type="button" id="demo-off">Tắt</button></div>');
  $('#demo-off').addEventListener('click', () => { DemoMode.off(); $('#demo-badge').remove(); });
}
// <span data-contact="hotline"> reads SITE_CONTACT. A missing value hides
// its [data-contact-row]; an empty [data-contact-card] is hidden too.
$$('[data-contact]').forEach((el) => {
  const v = SITE_CONTACT[el.dataset.contact];
  if (v) el.textContent = v; else (el.closest('[data-contact-row]') || el).hidden = true;
});
$$('[data-contact-card]').forEach((card) => { card.hidden = !$$('[data-contact-row]', card).some((r) => !r.hidden); });

// Header height → --header-h, used by the home banner and sticky columns
const siteHeader = $('#site-header');
function updateHeaderHeight() {
  document.documentElement.style.setProperty('--header-h', siteHeader.offsetHeight + 'px');
}
// The observer also reports once on start, before the first paint; measuring here as well would force an extra layout
new ResizeObserver(updateHeaderHeight).observe(siteHeader);

/* 3. Nav + mega menu */
const navList = $('#nav-list');
const mega = $('#mega');
const backdrop = $('#backdrop');
let openMenuId = null;

// Items with href are links; the rest open a mega menu
navList.innerHTML = html`${NAV_ITEMS.map((item) => html`
  ${item.sepBefore && html`<span class="nav-sep" aria-hidden="true"></span>`}
  ${item.href
    ? html`<a class="nav-btn nav-link ${item.main ? 'nav-btn--main' : ''}" href="${item.href}" data-nav="${item.id}">${item.icon && icon(item.icon, 'icon icon--sm')}${item.label}</a>`
    : html`<button type="button" class="nav-btn ${item.main ? 'nav-btn--main' : ''}" data-menu="${item.id}" data-nav="${item.id}" aria-expanded="false" aria-controls="mega">
    ${item.icon && icon(item.icon, 'icon icon--sm')}${item.label}${icon('i-chev', 'icon icon--xs')}
  </button>`}`)}
  <a class="nav-btn nav-link" href="petshop.html" data-nav="petshop">${icon('i-bag', 'icon icon--sm')}Petshop</a>`;

// Marks the current section from the page's data-page. Links get aria-current="page", menu buttons "true".
$$('[data-nav]').forEach((el) => {
  if (el.dataset.nav !== PAGE) return;
  el.classList.add('is-active');
  el.setAttribute('aria-current', el.tagName === 'A' ? 'page' : 'true');
  if (el.tagName === 'SUMMARY') el.parentElement.open = true;   // phone menu: the current section starts open
});
// Large text can make the nav wider than its row: it scrolls sideways, fades on the right
// until the end, and scrolls the current item into view on load
const navFade = () => navList.classList.toggle('is-end', navList.scrollLeft + navList.clientWidth >= navList.scrollWidth - 2);
const navActive = $('.nav-btn.is-active', navList);
navList.addEventListener('scroll', navFade, { passive: true });
// Measured inside the observer (it also reports once on start), when the layout is already done
let navPlaced = false;
new ResizeObserver(() => {
  if (navActive && !navPlaced) {
    const r = navActive.getBoundingClientRect(), box = navList.getBoundingClientRect();
    if (r.right > box.right) navList.scrollLeft += r.right - box.right + 24;
  }
  navPlaced = true;
  navFade();
}).observe(navList);

// { label, href }, or { label, soon: true } for pages that do not exist yet
const megaLink = (l) => (l.soon
  ? html`<a href="#" class="is-soon" data-demo="${l.label} sắp ra mắt.">${l.label} <span class="soon">Sắp có</span></a>`
  : html`<a href="${l.href}">${l.label}</a>`);

function renderMega(menu) {
  if (menu.type === 'cols') {
    const cols = menu.cols.map((col) => html`
      <div class="mega__col">
        <a class="mega__col-title" href="${col.href || '#'}">${col.title} ›</a>
        ${col.links.map(megaLink)}
      </div>`);
    return html`
      <div class="container mega__cols">
        ${cols}
        <div class="mega__promo">
          <h3>${menu.promo.title}</h3>
          <p>${menu.promo.desc}</p>
          <a class="btn btn--primary btn--sm" href="${menu.promo.href || '#'}">${menu.promo.cta}</a>
        </div>
      </div>`;
  }
  const cards = menu.cards.map((c) => html`
    <a class="mega-card" href="${c.href || '#'}">
      <span class="mega-card__icon">${icon('i-paw')}</span>
      <span class="mega-card__body">
        <span class="mega-card__title">${c.title}</span>
        <span class="mega-card__desc">${c.desc}</span>
        <span class="mega-card__cta">${c.cta} →</span>
      </span>
    </a>`);
  return html`
    <div class="container mega__cards-wrap">
      <div class="mega__cards">${cards}</div>
    </div>`;
}

function openMenu(id) {
  closeDropdowns();
  closeSearch();
  openMenuId = id;
  mega.innerHTML = renderMega(MEGA_MENUS[id]);
  mega.hidden = false;
  backdrop.hidden = false;
  $$('.nav-btn[data-menu]').forEach((btn) => btn.setAttribute('aria-expanded', String(btn.dataset.menu === id)));
}
function closeMenu() {
  openMenuId = null;
  mega.hidden = true;
  backdrop.hidden = true;
  $$('.nav-btn[data-menu]').forEach((btn) => btn.setAttribute('aria-expanded', 'false'));
}
navList.addEventListener('click', (e) => {
  const btn = e.target.closest('.nav-btn[data-menu]');
  if (!btn) return;
  const id = btn.dataset.menu;
  openMenuId === id ? closeMenu() : openMenu(id);
});
backdrop.addEventListener('click', closeMenu);

// Phone menu. Following a link closes it too, so it is not still open after the browser's Back.
const menuDlg = $('#menu-dialog');
$('#btn-menu').addEventListener('click', () => { closeDropdowns(); closeSearch(); menuDlg.showModal(); });
menuDlg.addEventListener('click', (e) => {
  if (e.target === menuDlg || e.target.closest('a, #menu-close')) menuDlg.close();
});
// Crossing the breakpoint hides whichever menu is open, so close both
matchMedia('(max-width: 900px)').addEventListener('change', () => { closeMenu(); closeDropdowns(); menuDlg.close(); });

/* 4. Dropdowns, Esc */
// Only one open at a time; opening one closes the others and the mega menu
const dropdowns = [['#btn-help', '#help-menu'], ['#btn-notif', '#notif-menu'], ['#btn-account', '#account-menu']]
  .map(([b, m]) => ({ btn: $(b), menu: $(m) }))
  .filter((d) => d.btn);   // no account menu or bell when logged out
paintNotifs();
$('#btn-notif')?.addEventListener('click', (e) => {
  $('#notif-menu').style.setProperty('--notif-top', `${Math.round(e.currentTarget.getBoundingClientRect().bottom + 6)}px`);
});
$('#notif-menu')?.addEventListener('click', (e) => {
  const read = notifRead();
  const a = e.target.closest('[data-notif]');
  if (a) { read.add(a.dataset.notif); saveNotifRead(read); return; }
  if (e.target.closest('[data-notif-all]')) {
    notifList().forEach((n) => read.add(n.id));
    saveNotifRead(read);
    paintNotifs();
    $('#notif-menu .notif-head h2').setAttribute('tabindex', '-1');
    $('#notif-menu .notif-head h2').focus();   // the clicked button gets disabled, so keep focus inside the menu
    showToast('Đã đánh dấu đã đọc tất cả thông báo.');
  }
});
function closeDropdowns() {
  dropdowns.forEach(({ btn, menu }) => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); });
}
dropdowns.forEach(({ btn, menu }) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = menu.hidden;
    closeMenu();
    closeDropdowns();
    closeSearch();
    menu.hidden = !willOpen;
    btn.setAttribute('aria-expanded', String(willOpen));
  });
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('.dropdown')) closeDropdowns();
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (openMenuId) { const btn = $(`.nav-btn[data-menu="${openMenuId}"]`); closeMenu(); btn.focus(); }
  const open = dropdowns.find((d) => !d.menu.hidden);
  if (open) { closeDropdowns(); open.btn.focus(); }
});

// Account sidebar, shared by account.html and pet-profile.html (logged in only): owner card + the account
// sections. Drawn into <aside data-account-nav="…"> here, before the logout buttons below are wired.
// markAccountNav(section) highlights a link by its ?section= value ('' = Thông tin cá nhân); the aside's
// own value is the starting one (pet profiles: "pets"). paintAccountMe() redraws the owner card after a save.
// At 900px and below the list becomes a row of swipeable tabs (style.css "Account shell").
const ACCOUNT_NAV = [
  { section: '', label: 'Thông tin cá nhân' },
  { label: 'Sổ địa chỉ', soon: 'Sổ địa chỉ (nhiều địa chỉ nhận hàng): mục này sẽ làm sau.' },
  { section: 'pets', label: 'Thú cưng của tôi' },
  { section: 'members', label: 'Thành viên & quyền' },
  { section: 'adoptions', label: 'Đơn nhận nuôi' },
  { section: 'appointments', label: 'Lịch hẹn thú y' },
  { section: 'orders', label: 'Đơn hàng Petshop' },
  { section: 'lost-posts', label: 'Tin thất lạc của tôi' },
  { label: 'Bảo mật', soon: 'Bảo mật (đổi mật khẩu, thiết bị đăng nhập): mục này sẽ làm sau.' },
  { label: 'Thông báo', href: 'account.html?section=settings#remind-channels' },
  { section: 'settings', label: 'Cài đặt chung' }
];
export function paintAccountMe() {
  const box = $('#acc-me');
  if (!box) return;
  const me = Account.get();
  box.innerHTML = html`${avatarHTML(me, 'avatar-me avatar-me--xl')}
    <span class="acc-me__text"><strong>${me.ownerName || 'Chưa có tên'}</strong>
    <span>${me.ownerPhone || 'Chưa có số điện thoại'}</span></span>`;
}
export function markAccountNav(section) {
  $$('[data-section-link]').forEach((a) => {
    if (a.dataset.sectionLink !== section) { a.removeAttribute('aria-current'); return; }
    a.setAttribute('aria-current', 'page');
    const nav = a.parentElement;
    requestAnimationFrame(() => { nav.scrollLeft = a.offsetLeft - nav.offsetLeft - 16; });   // phones: scroll the open tab into view
  });
}
const accountNavBox = $('[data-account-nav]');
if (accountNavBox && Account.loggedIn()) {
  accountNavBox.innerHTML = html`<div class="acc-me" id="acc-me"></div>
    <nav class="acc-nav" aria-label="Mục trong tài khoản">${ACCOUNT_NAV.map((l) => (l.soon
      ? html`<a href="#" data-demo="${l.soon}">${l.label} <span class="soon">Sắp có</span></a>`
      : l.href ? html`<a href="${l.href}">${l.label}</a>`
        : html`<a href="account.html${l.section ? `?section=${l.section}` : ''}" data-section-link="${l.section}">${l.label}</a>`))}
      <hr><button type="button" data-logout>Đăng xuất</button></nav>`;
  paintAccountMe();
  markAccountNav(accountNavBox.dataset.accountNav || '');
}

// Demo logout: clears the session but keeps the owner details for prefill. On pages with the account
// sidebar (account, pet profile) go home; elsewhere reload (dropping ?login=1, which would log in again).
$$('[data-logout]').forEach((btn) => btn.addEventListener('click', () => {
  Account.logout();   // BACKEND: docs/api.md#account-and-login
  const url = new URL(location.href);
  url.searchParams.delete('login');
  if (PAGE === 'account' || accountNavBox) location.assign('index.html');
  else if (url.href !== location.href) location.replace(url.href);
  else location.reload();
}));

/* 5. Cart. mypet_cart = [{ id, qty, opts }]. Only ids and quantities are stored; prices are always read
   again from shop-data.js because the browser copy cannot be trusted. shop-data.js is not imported here
   (most pages do not need it), so this only checks the shape; cart.js drops items no longer sold. Same product + same options = one line. */
export const Cart = {
  KEY: 'mypet_cart',
  MAX: 99,
  ok(it) {
    return !!it && Number.isInteger(it.id) && it.id > 0 && it.id < 1e6 && Number.isInteger(it.qty) && it.qty >= 1 && it.qty <= this.MAX
      && !!it.opts && typeof it.opts === 'object' && !Array.isArray(it.opts)
      && Object.entries(it.opts).every(([k, v]) => typeof v === 'string' && k.length <= 40 && v.length <= 60);
  },
  // "id|Group=value;…", groups sorted
  line: (it) => `${it.id}|${Object.keys(it.opts).sort().map((k) => `${k}=${it.opts[k]}`).join(';')}`,
  items() {
    return readList(this.KEY).filter((it) => this.ok(it));
  },
  save(list) {
    if (!writeJSON(this.KEY, list)) return false;
    this.render();
    return true;
  },
  count() { return this.items().reduce((s, it) => s + it.qty, 0); },
  // Adds up to MAX per line. Returns the new line quantity, or 0 if saving failed.
  add(id, qty = 1, opts = {}) {
    const item = { id, qty, opts };
    if (!this.ok(item)) return 0;
    const list = this.items();
    const old = list.find((it) => this.line(it) === this.line(item));
    if (old) old.qty = Math.min(this.MAX, old.qty + qty); else list.push(item);
    return this.save(list) ? (old || item).qty : 0;
  },
  setQty(key, qty) {
    const list = this.items();
    const it = list.find((x) => this.line(x) === key);
    if (!it || !Number.isInteger(qty) || qty < 1) return false;
    it.qty = Math.min(this.MAX, qty);
    return this.save(list);
  },
  // Returns { item, at } so undo can put it back in place
  remove(key) {
    const list = this.items();
    const at = list.findIndex((x) => this.line(x) === key);
    if (at < 0) return null;
    const [item] = list.splice(at, 1);
    return this.save(list) ? { item, at } : null;
  },
  put({ item, at }) {
    const list = this.items();
    if (list.some((x) => this.line(x) === this.line(item))) return this.add(item.id, item.qty, item.opts) > 0;
    list.splice(Math.min(at, list.length), 0, item);
    return this.save(list);
  },
  clear() { return this.save([]); },
  render() {
    const n = this.count();
    const badge = $('#cart-count');
    if (!badge) return;
    badge.textContent = n > this.MAX ? `${this.MAX}+` : n;
    badge.hidden = !n;
    $('#cart-link').setAttribute('aria-label', n ? `Giỏ hàng, ${n} sản phẩm` : 'Giỏ hàng, chưa có sản phẩm');
  }
};
try { localStorage.removeItem('mypet_cart_count'); } catch (e) { /* old format stored only a count */ }
if (PAGE === 'petshop') { $('#cart-link').hidden = false; Cart.render(); }
window.addEventListener('storage', (e) => { if (e.key === Cart.KEY) Cart.render(); });

/* 6. Search, newsletter, demo links */
// Pages that handle Enter in the header search set this (e.g. vets.js filters the list)
export const SiteSearch = { onSearch: null };

/* Search panel, matching the app's search screen. Empty: my pets, recent, 8 service tiles. Typing: code lookup (PetID / 15-digit chip), pets, clinics, tiles. Accent-insensitive. ↑↓ Enter Esc. Uses account-pets.js and clinic-data.js only;
   clinic-data.js (131 clinics, the biggest data file) is fetched when the search box first gets focus, so pages that never search skip it.
   Enter with nothing selected: SiteSearch.onSearch if the page set it, else the first row. */
// Same order as the app. Missing pages point to the closest one; Pet Cafe is "Sắp có".
const SEARCH_TILES = [
  { label: 'Thú y', icon: 'i-steth', href: 'vets.html', keys: 'phong kham benh vien bac si cap cuu tiem phong xet nghiem' },
  { label: 'Spa', icon: 'i-spa', href: 'vets.html?service=spa', keys: 'grooming tam cat tia long lam dep' },
  { label: 'Pet Hotel', icon: 'i-home', href: 'vets.html?stay=1', keys: 'khach san luu tru gui trong' },
  { label: 'TT Cứu hộ', icon: 'i-shield-heart', href: 'adopt.html', keys: 'trung tam cuu ho nhan nuoi' },
  { label: 'Cộng đồng', icon: 'i-users', href: 'lost.html', keys: 'that lac mat tim thay tha rong' },
  { label: 'Kiến thức', icon: 'i-book', href: 'knowledge.html', keys: 'blog bai viet cam nang' },
  { label: 'Pet Shop', icon: 'i-bag', href: 'petshop.html', keys: 'petshop cua hang mua thuc an hat pate do choi phu kien' },
  { label: 'Pet Cafe', icon: 'i-cup', soon: true, keys: 'cafe ca phe' }
];
const SEARCH_RECENT_KEY = 'mypet_search_recent';   // up to 5, newest first
function searchRecent() {
  return readList(SEARCH_RECENT_KEY).filter((s) => typeof s === 'string' && s.trim() && s.length <= 60).slice(0, 5);
}
function rememberSearch(q) {
  q = q.trim().slice(0, 60);
  if (!q) return;
  const list = [q, ...searchRecent().filter((s) => foldText(s) !== foldText(q))].slice(0, 5);
  writeJSON(SEARCH_RECENT_KEY, list);
}
// PetID or 15-digit chip (spaces, dashes, dots removed) → petid-lookup.html?code=
function searchCode(q) {
  const c = q.replace(/\s+/g, '').toUpperCase();
  if (/^MP-[0-9A-F]{32}$/.test(c)) return { code: c, label: 'Tra cứu mã PetID' };
  const d = c.replace(/[.\-:/*_]/g, '');
  if (/^\d{15}$/.test(d)) return { code: d, label: 'Tra cứu số microchip' };
  return null;
}

// null until loadClinics() has the list; a failed fetch leaves it null and the next focus tries again
let CLINICS = null;
let clinicsLoading = null;
function loadClinics() {
  if (CLINICS || clinicsLoading) return;
  clinicsLoading = import('../data/clinic-data.js').then((m) => {
    CLINICS = m.CLINICS;
    // the list came in after the user started typing; keep a row they already picked with the arrow keys
    if (!sPanel.hidden && sActive < 0 && sWords(sInput.value).length) renderSearch();
  }, () => {}).finally(() => { clinicsLoading = null; });
}

const sForm = $('#search-form');
const sInput = $('#search-input');
const sPanel = $('#search-panel');
let sActive = -1;   // -1 = nothing selected
const sItems = () => $$('[data-sr]', sPanel);
const sGroup = (title, body, extra = '') =>
  html`<div class="ssearch__group" role="group" aria-label="${title}"><div class="ssearch__head"><span>${title}</span>${extra}</div>${body}</div>`;
const sRow = (href, iconHtml, title, sub = '') => html`
  <a class="ssearch__row" role="option" data-sr href="${href}">${iconHtml}
    <span class="ssearch__text"><b>${title}</b>${sub && html`<small>${sub}</small>`}</span>${icon('i-chev', 'icon icon--xs ssearch__go')}</a>`;
const sBadge = (id) => html`<span class="ssearch__ico">${icon(id)}</span>`;
const sTile = (t) => t.soon
  ? html`<button type="button" class="ssearch__tile" role="option" data-sr data-soon="${t.label}">${icon(t.icon)}<span>${t.label}</span><em>Sắp có</em></button>`
  : html`<a class="ssearch__tile" role="option" data-sr href="${t.href}">${icon(t.icon)}<span>${t.label}</span></a>`;
const sWords = (q) => foldText(q).split(/\s+/).filter(Boolean);
const sHit = (words, ...fields) => { const hay = foldText(fields.join(' ')); return words.every((w) => hay.includes(w)); };
// each typed word must start a keyword ("mi" does not match "grooming")
const sHitStart = (words, ...fields) => { const list = foldText(fields.join(' ')).split(/\s+/); return words.every((w) => list.some((k) => k.startsWith(w))); };

function renderSearch() {
  const q = sInput.value.trim();
  const words = sWords(q);
  const pets = Account.loggedIn() ? ACCOUNT_PETS : [];
  const petRow = (p) => sRow(`pet-profile.html?pet=${encodeURIComponent(p.id)}`, petPic(p, 'ssearch__pet'), p.name, shortPetId(p.petId));
  const out = [];   // groups in order
  if (!words.length) {
    if (pets.length) {
      const more = pets.length > 4 && html`<a class="ssearch__link" href="account.html?section=pets">Xem tất cả ${pets.length} bé</a>`;
      out.push(sGroup('Bé của tôi', pets.slice(0, 4).map(petRow), more));
    } else if (!Account.loggedIn()) {
      out.push(sGroup('Bé của tôi', sRow(loginUrl(location.pathname.split('/').pop() + location.search), sBadge('i-paw'), 'Đăng nhập để xem nhanh hồ sơ các bé')));
    }
    const recent = searchRecent();
    if (recent.length) {
      out.push(sGroup('Tìm gần đây', html`<div class="ssearch__chips">${recent.map((s) =>
        html`<button type="button" class="ssearch__chip" role="option" data-sr data-recent="${s}">${icon('i-clock', 'icon icon--xs')}${s}</button>`)}</div>`,
      html`<button type="button" class="ssearch__link" data-recent-clear>Xóa</button>`));
    }
    out.push(sGroup('Dịch vụ', html`<div class="ssearch__tiles">${SEARCH_TILES.map(sTile)}</div>`));
  } else {
    const code = searchCode(q);
    if (code) out.push(sGroup('Tra cứu', sRow(`petid-lookup.html?code=${encodeURIComponent(code.code)}`, sBadge('i-qr'), code.label, code.code)));
    const myPets = pets.filter((p) => sHit(words, p.name, p.petId, p.breed || '', p.speciesLabel || ''));
    if (myPets.length) out.push(sGroup('Bé của tôi', myPets.slice(0, 5).map(petRow)));
    // Name / district always count; address / province only from
    // 3 characters, so "mi" does not list every "Hồ Chí Minh"
    const byName = (c) => sHit(words, c.name, c.district || '');
    const wide = words.join('').length >= 3;
    const clinics = (CLINICS || []).filter((c) => byName(c) || (wide && sHit(words, c.name, c.address || '', c.district || '', c.province || '')))
      .sort((a, b) => byName(b) - byName(a));
    if (clinics.length) {
      // vets.html filters one province: "Xem tất cả" opens the one with the most matches
      const count = {};
      clinics.forEach((c) => { count[c.province] = (count[c.province] || 0) + 1; });
      const [prov, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
      const all = html`<a class="ssearch__link" href="vets.html?q=${encodeURIComponent(q)}&province=${encodeURIComponent(prov)}">Xem ${n} cơ sở${Object.keys(count).length > 1 ? ` ở ${prov}` : ''}</a>`;
      out.push(sGroup('Cơ sở thú y', clinics.slice(0, 4).map((c) => sRow(`vet-detail.html?id=${encodeURIComponent(c.id)}`, sBadge('i-steth'), c.name, c.address || c.province)), all));
    }
    const tiles = SEARCH_TILES.filter((t) => sHitStart(words, t.label, t.keys));
    if (tiles.length) out.push(sGroup('Dịch vụ', html`<div class="ssearch__tiles">${tiles.map(sTile)}</div>`));
    if (!out.length) out.push(html`<p class="ssearch__empty">Chưa thấy kết quả cho “${q}”. Thử tên bé, mã PetID, tên hoặc quận của cơ sở thú y.</p>`);
  }
  sPanel.innerHTML = html`${out}`;
  sItems().forEach((el, i) => { el.id = `ss-${i}`; });
  sActive = -1;
  sInput.removeAttribute('aria-activedescendant');
}
function placeSearch() {
  const r = sForm.getBoundingClientRect();
  const narrow = innerWidth <= 600;
  const left = narrow ? 12 : r.left;
  const width = narrow ? innerWidth - 24 : Math.min(Math.max(r.width, 440), innerWidth - left - 12);
  const top = Math.round(r.bottom + 8);
  Object.assign(sPanel.style, { top: `${top}px`, left: `${Math.round(left)}px`, width: `${Math.round(width)}px`, maxHeight: `${innerHeight - top - 12}px` });
}
function openSearch() {
  loadClinics();
  if (sPanel.hidden) { closeMenu(); closeDropdowns(); renderSearch(); }
  sPanel.hidden = false;
  sInput.setAttribute('aria-expanded', 'true');
  placeSearch();
}
function closeSearch() {
  if (!sPanel || sPanel.hidden) return;
  sPanel.hidden = true;
  sInput.setAttribute('aria-expanded', 'false');
  sInput.removeAttribute('aria-activedescendant');
  sActive = -1;
}
function moveSearch(step) {
  const items = sItems();
  if (!items.length) return;
  items[sActive]?.classList.remove('is-active');
  sActive = ((sActive + 1 + step + items.length + 1) % (items.length + 1)) - 1;   // wraps through -1
  if (sActive < 0) { sInput.removeAttribute('aria-activedescendant'); return; }
  items[sActive].classList.add('is-active');
  items[sActive].scrollIntoView({ block: 'nearest' });
  sInput.setAttribute('aria-activedescendant', items[sActive].id);
}

sInput.addEventListener('focus', openSearch);
sInput.addEventListener('click', openSearch);   // reopen after Esc while the input still has focus
sInput.addEventListener('input', () => { renderSearch(); openSearch(); });
sInput.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (sPanel.hidden) openSearch();
    moveSearch(e.key === 'ArrowDown' ? 1 : -1);
  } else if (e.key === 'Escape' && !sPanel.hidden) {
    e.preventDefault();   // close but keep the text; a second Esc clears it
    closeSearch();
  }
});
sPanel.addEventListener('mousedown', (e) => { if (e.target.closest('[data-sr], button, a')) e.preventDefault(); });   // keep focus in the input
sPanel.addEventListener('click', (e) => {
  const clear = e.target.closest('[data-recent-clear]');
  if (clear) { try { localStorage.removeItem(SEARCH_RECENT_KEY); } catch (err) { } renderSearch(); sInput.focus(); return; }
  const recent = e.target.closest('[data-recent]');
  if (recent) { sInput.value = recent.dataset.recent; renderSearch(); sInput.focus(); return; }
  const soon = e.target.closest('[data-soon]');
  if (soon) { showToast(`${soon.dataset.soon}: tính năng đang phát triển.`); return; }
  if (e.target.closest('a[href]')) { rememberSearch(sInput.value); closeSearch(); }
});
sForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const items = sItems();
  if (!sPanel.hidden && items[sActive]) { items[sActive].click(); return; }
  const q = sInput.value.trim();
  if (!q) { sInput.focus(); openSearch(); return; }
  rememberSearch(q);
  const code = searchCode(q);
  if (code) { location.assign(`petid-lookup.html?code=${encodeURIComponent(code.code)}`); return; }
  if (SiteSearch.onSearch) { closeSearch(); SiteSearch.onSearch(q); return; }
  renderSearch();
  openSearch();
  const first = sItems().find((el) => el.matches('a[href]'));
  if (first) location.assign(first.href);
});
document.addEventListener('click', (e) => { if (!e.target.closest('#search-panel, #search-form')) closeSearch(); });
sForm.addEventListener('focusout', (e) => { if (e.relatedTarget && !e.relatedTarget.closest('#search-panel, #search-form')) closeSearch(); });
sPanel.addEventListener('focusout', (e) => { if (e.relatedTarget && !e.relatedTarget.closest('#search-panel, #search-form')) closeSearch(); });
window.addEventListener('resize', () => { if (!sPanel.hidden) placeSearch(); });
window.addEventListener('scroll', () => { if (!sPanel.hidden) placeSearch(); }, { passive: true });

$('#newsletter').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = $('#nl-email').value.trim();
  const error = $('#nl-error');
  if (!isEmail(email)) { error.textContent = 'Vui lòng nhập email hợp lệ.'; $('#nl-email').focus(); return; }
  if (!$('#nl-consent').checked) { error.textContent = 'Vui lòng đồng ý với Chính sách bảo mật.'; $('#nl-consent').focus(); return; }
  error.textContent = '';
  e.target.reset();
  showToast('Đăng ký thành công. MyPet sẽ gửi kiến thức chăm sóc thú cưng qua email của bạn.');
});

// href="#" links (pages not built yet) show a toast instead of jumping to the top
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href="#"]');
  if (!link) return;
  e.preventDefault();
  const name = link.textContent.replace(/\s+/g, ' ').replace('→', '').trim();
  showToast(link.dataset.demo || `"${name}" sắp ra mắt.`);
});

// Next-page prefetch (Chrome, Edge): a same-site link the pointer rests on, or a finger presses, is fetched before
// the click lands, so the page opens at once. Only the HTML is fetched, and our pages are static, so a link that is
// never clicked costs one small download. Browsers without speculation rules skip this.
if (HTMLScriptElement.supports?.('speculationrules')) {
  const rules = document.createElement('script');
  rules.type = 'speculationrules';
  rules.textContent = JSON.stringify({
    prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { selector_matches: '[target="_blank"], [download], [href="#"]' } }] }, eagerness: 'moderate' }]
  });
  document.head.append(rules);
}