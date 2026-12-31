/* Home page (index.html). Header, footer, cart and search live in layout.js.
   Logged out: the landing (#home-landing, #home-lost-strip, #home-more; filled by home-landing.js).
   Logged in: greeting, one card per pet with its next care task, shortcuts, lost posts near the owner.
   Each block that needs data makes one call and has its own loading, empty and error state.
   3 Who sees what · 4 Greeting · 5 Pet cards · 6 Lost posts near the owner */
import { html } from '../core/util.js';
import { ACCOUNT_PETS } from '../data/account-pets.js';
import { Account, $, icon, petPic } from '../core/layout.js';
import { LostNear, lostAgo } from '../data/lost-data.js';
import { dmy } from '../data/pet-tasks-data.js';
import { nextTaskView, PetData } from '../data/pet-data.js';
import './home-landing.js';

/* 3. Who sees what. Shortcuts come from Settings › Home (UIPrefs.SHORTCUTS / shortcuts / quickOff in prefs.js). */
(() => {
  const p = UIPrefs.get();
  const owner = Account.loggedIn();
  ['#home-landing', '#home-lost-strip', '#home-more'].forEach((s) => { $(s).hidden = owner; });
  ['#home-owner', '#home-pets', '#home-lost'].forEach((s) => { $(s).hidden = !owner; });
  $('#home-tasks').hidden = !owner || p.quickOff;
  $('#home-quick').innerHTML = html`${p.shortcuts.map((id) => UIPrefs.SHORTCUTS.find((s) => s.id === id))
    .map((s) => html`<a class="task" href="${s.href}"><span class="task__icon">${icon(s.icon)}</span>${s.label}</a>`)}`;
})();

/* 4. Greeting: name and today's date, from the session (no call) */
(() => {
  if (!Account.loggedIn()) return;
  const first = Account.firstName(Account.get().ownerName);
  $('#owner-title').textContent = first ? `Chào ${first}` : 'Chào bạn';
  $('#owner-date').textContent = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
})();

/* 5. Pet cards. loadPets() waits for PetData.nextTasks() (pet-data.js; GET /me/pets with nextTask) and draws
   every card at once: grey placeholders while it loads, the first PETS_MAX pets, then "Xem tất cả (N)".
   The task box is amber when the task is due within 7 days or overdue (dueText level 'urgent'). Its action:
   book a vet for shots and check-ups, open the profile for the rest. No task: one plain line.
   The name's link stretches over the card (CSS), so a click anywhere but the other links opens the profile. A failed call shows "Thử lại". */
// "Thử lại" is replaced while the block reloads: focus goes to the new button when it fails again, else to the
// block's heading, unless the user has moved on meanwhile
function retryBlock(box, load, heading) {
  load().then(() => {
    if (document.activeElement && document.activeElement !== document.body) return;
    ($('[data-retry]', box) || $(heading)).focus();
  });
}

const PETS_MAX = 6;
const TASK_BOOK = ['vaccine', 'visit'];
let petsSeq = 0;

function petCard(p, t) {
  const v = nextTaskView(t);
  const id = encodeURIComponent(p.id);
  const prof = `pet-profile.html?pet=${id}`;
  const urgent = !!v && v.level === 'urgent';
  const act = TASK_BOOK.includes(t && t.kind) ? html`<a class="owner-pet__act" href="vet-booking.html?pet=${id}">Đặt lịch →</a>`
    : html`<a class="owner-pet__act" href="${prof}">Xem →</a>`;
  return html`
    <li class="owner-pet" data-pet="${p.id}">
      <div class="owner-pet__who">
        ${petPic(p, 'owner-pet__pic')}
        <div class="owner-pet__id"><h3 class="owner-pet__name"><a href="${prof}">${p.name}</a></h3><p class="owner-pet__sub">${[p.speciesLabel, p.breed, p.age].filter(Boolean).join(' · ')}</p></div>
        <a class="owner-pet__qr" href="${prof}&card=1" aria-label="Thẻ PetID của ${p.name}" title="Thẻ PetID">${icon('i-qr')}</a>
      </div>
      ${v ? html`<div class="owner-pet__task${urgent ? ' is-urgent' : ''}">
        ${icon(urgent ? 'i-bell' : 'i-calendar', 'icon icon--sm')}
        <p><b title="${v.title}">${v.title}</b><span>Hạn ${dmy(t.date).slice(0, 5)} · ${v.due}</span></p>
        ${act}
      </div>` : html`<p class="owner-pet__none">Chưa có lịch nhắc · <a href="${prof}">Thêm</a></p>`}
    </li>`;
}

export function loadPets() {
  const box = $('#mine');
  const seq = ++petsSeq;
  box.setAttribute('aria-busy', 'true');
  box.innerHTML = html`<ul class="owner-pets__list">${[1, 2, 3].map(() => html`<li class="owner-skel" aria-hidden="true"></li>`)}</ul>`;
  const done = () => { if (seq === petsSeq) box.setAttribute('aria-busy', 'false'); };
  return PetData.nextTasks().then((all) => {
    if (seq !== petsSeq) return;
    const pets = ACCOUNT_PETS;
    box.innerHTML = !pets.length
      ? html`<div class="owner-empty"><p>Bạn chưa có hồ sơ thú cưng nào.</p><a class="btn btn--primary" href="add-pet.html">Tạo hồ sơ đầu tiên cho bé</a></div>`
      : html`<ul class="owner-pets__list">${pets.slice(0, PETS_MAX).map((p) => petCard(p, all[p.id] || null))}</ul>
        ${pets.length > PETS_MAX && html`<a class="owner-head__link owner-pets__all" href="account.html?section=pets">Xem tất cả (${pets.length}) →</a>`}`;
  }).catch((e) => {
    if (seq !== petsSeq) return;
    console.warn('Home, pets:', e);
    box.innerHTML = html`<div class="owner-empty"><p>Chưa tải được thú cưng.</p><button type="button" class="btn btn--outline" data-retry>Thử lại</button></div>`;
  }).then(done);
}

if (Account.loggedIn()) {
  $('#mine').addEventListener('click', (e) => { if (e.target.closest('[data-retry]')) retryBlock($('#mine'), loadPets, '#h-mine'); });
  loadPets();
}

/* 6. Lost posts near the owner. loadLost() asks LostNear.list (lost-data.js; GET /lost-posts?status=open&near=me&limit=3)
   once the band scrolls within 200px, or at once without IntersectionObserver. Grey rows while loading;
   without an owner address the list is the newest posts anywhere, and the note says so. */
const LOST_NOTE = 'Tin quanh nơi bạn ở, mới nhất trước. Bé có PetID được nối với chủ mà không lộ số điện thoại.';
let lostSeq = 0;

export function loadLost() {
  const box = $('#lost-near');
  const seq = ++lostSeq;
  box.setAttribute('aria-busy', 'true');
  box.innerHTML = html`<ul class="owner-lost__rows">${[1, 2, 3].map(() => html`<li class="owner-skel owner-skel--row" aria-hidden="true"></li>`)}</ul>`;
  const done = () => { if (seq === lostSeq) box.setAttribute('aria-busy', 'false'); };
  return LostNear.list({ limit: 3 }).then((posts) => {
    if (seq !== lostSeq) return;
    $('#lost-note').innerHTML = Account.get().ownerProvince ? html`${LOST_NOTE}`
      : html`Bạn chưa có địa chỉ nên đây là tin mới nhất. Thêm địa chỉ trong <a href="account.html#acc-address">Tài khoản</a> để xem tin gần bạn.`;
    box.innerHTML = !posts.length ? html`<p class="owner-lost__msg">Chưa có tin nào quanh bạn.</p>`
      : html`<ul class="owner-lost__rows">${posts.map((p) => html`
        <li><a class="owner-lost__row" href="lost-detail.html?id=${encodeURIComponent(p.id)}">
          <span class="owner-lost__badge is-${p.status}">${p.status === 'lost' ? 'Mất' : 'Nhặt được'}</span>
          <span class="owner-lost__what"><b>${p.name}</b> · ${p.desc}<span>${p.area} · ${lostAgo(p.at)}</span></span>
        </a></li>`)}</ul>`;
  }).catch((e) => {
    if (seq !== lostSeq) return;
    console.warn('Home, lost posts:', e);
    box.innerHTML = html`<div class="owner-lost__msg"><p>Chưa tải được tin.</p><button type="button" class="btn btn--outline btn--sm" data-retry>Thử lại</button></div>`;
  }).then(done);
}

if (Account.loggedIn()) {
  $('#lost-near').addEventListener('click', (e) => { if (e.target.closest('[data-retry]')) retryBlock($('#lost-near'), loadLost, '#h-lost'); });
  const band = $('#home-lost');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((seen) => {
      if (!seen.some((x) => x.isIntersecting)) return;
      io.disconnect();
      loadLost();
    }, { rootMargin: '200px' });
    io.observe(band);
  } else loadLost();
}