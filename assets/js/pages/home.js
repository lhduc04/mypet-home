/* Home page (index.html). Header, footer, cart and search live in layout.js.
   Logged out: the landing (#home-landing, #home-lost-strip, #home-more; filled by home-landing.js).
   Logged in: greeting, one card per pet with its next care task, shortcuts, lost posts near the owner.
   Each block that needs data makes one call and has its own loading, empty and error state.
   3 Who sees what · 4 Greeting · 5 Pet cards */

/* 3. Who sees what. Shortcuts come from Settings › Home (UIPrefs.SHORTCUTS / shortcuts / quickOff in prefs.js). */
(() => {
  const p = UIPrefs.get();
  const owner = Account.loggedIn();
  ['#home-landing', '#home-lost-strip', '#home-more'].forEach((s) => { $(s).hidden = owner; });
  ['#home-owner', '#home-pets'].forEach((s) => { $(s).hidden = !owner; });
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
   book a vet for shots and check-ups, open the profile for the rest. A failed call shows "Thử lại". */
const PETS_MAX = 6;
const TASK_BOOK = ['vaccine', 'visit'];
let petsSeq = 0;

function petCard(p, t) {
  const v = nextTaskView(t);
  const id = encodeURIComponent(p.id);
  const prof = `pet-profile.html?pet=${id}`;
  const urgent = !!v && v.level === 'urgent';
  const act = !v ? html`<a class="owner-pet__act" href="${prof}">Thêm →</a>`
    : TASK_BOOK.includes(t.kind) ? html`<a class="owner-pet__act" href="vet-booking.html?pet=${id}">Đặt lịch →</a>`
      : html`<a class="owner-pet__act" href="${prof}">Xem →</a>`;
  return html`
    <li class="owner-pet" data-pet="${p.id}">
      <div class="owner-pet__who">
        ${petPic(p, 'owner-pet__pic')}
        <div class="owner-pet__id"><h3 class="owner-pet__name">${p.name}</h3><p class="owner-pet__sub">${[p.speciesLabel, p.breed, p.age].filter(Boolean).join(' · ')}</p></div>
      </div>
      <div class="owner-pet__task${urgent ? ' is-urgent' : ''}">
        ${icon(urgent ? 'i-bell' : 'i-calendar', 'icon icon--sm')}
        <p>${v ? html`<b>${v.title}</b><span>Hạn ${dmy(t.date).slice(0, 5)} · ${v.due}</span>` : html`<b>Chưa có lịch nhắc</b>`}</p>
        ${act}
      </div>
      <div class="owner-pet__foot">
        <span class="owner-pet__code" title="${p.petId}">${shortPetId(p.petId)}</span>
        <a class="btn btn--outline btn--sm" href="${prof}&card=1">${icon('i-qr', 'icon icon--sm')}Thẻ PetID</a>
        <a class="btn btn--primary btn--sm" href="${prof}">Mở sổ</a>
      </div>
    </li>`;
}

function loadPets() {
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
  }, () => {
    if (seq !== petsSeq) return;
    box.innerHTML = html`<div class="owner-empty"><p>Chưa tải được thú cưng.</p><button type="button" class="btn btn--outline" data-retry>Thử lại</button></div>`;
  }).then(done, done);
}

if (Account.loggedIn()) {
  $('#mine').addEventListener('click', (e) => { if (e.target.closest('[data-retry]')) loadPets(); });
  loadPets();
}
