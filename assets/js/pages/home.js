/* Home page (index.html). Header, footer, cart and search live in layout.js.
   Logged out: the landing (index.html #home-landing, #home-lost-strip, #home-more; filled by home-landing.js),
   every other section hidden. Logged in: banner, sample PetID card, then the blocks; or a dashboard instead of the banner
   (greeting, one card per pet with its next care task, quick actions on the side), then the blocks.
   3 Layout from settings · 4 Dashboard (logged in) · 5 Vet clinics · 6 Lost pets, articles */

/* Dashboard switched off for now (user, 2026-12-30): logged-in users get the logged-out landing
   (banner + sample card) until the dashboard is redesigned. Set true to bring section 4 back. */
const HOME_DASH = false;
const homeDash = () => HOME_DASH && Account.loggedIn();

/* 3. Layout from Settings › Home. The block and task lists live in prefs.js
   (UIPrefs.HOME_BLOCKS, UIPrefs.SHORTCUTS); users pick them on account.html. The banner / dashboard
   stays first; data-home-block blocks follow in the chosen order, before the "Tùy chỉnh trang chủ"
   link and the "Gia nhập cộng đồng" block (logged out only, always last). */
(() => {
  const p = UIPrefs.get();
  const rest = $('#home-rest');
  const tune = $('#home-tune');
  const owner = Account.loggedIn();
  p.homeOrder.forEach((id) => {
    const block = $(`[data-home-block="${id}"]`, rest);
    if (!block) return;
    rest.insertBefore(block, tune);
    block.hidden = p.homeHidden.includes(id);
  });
  $('#home-tasks').hidden = p.quickOff;
  $('#home-quick').innerHTML = html`${p.shortcuts.map((id) => UIPrefs.SHORTCUTS.find((s) => s.id === id))
    .map((s) => html`<a class="task" href="${s.href}"><span class="task__icon">${icon(s.icon)}</span>${s.label}</a>`)}`;
  $('#home-hero').hidden = homeDash();   // the dashboard takes the banner's place
  $('#home-how').hidden = homeDash();
  tune.hidden = !owner;   // the settings page needs login
  $('#home-join').hidden = owner;   // sign-up pitch
  // Guests get the landing (home-landing.js) instead of everything above; owners never see the landing
  ['#home-landing', '#home-lost-strip', '#home-more'].forEach((s) => { $(s).hidden = owner; });
  if (!owner) {
    ['#home-hero', '#home-tasks', '#home-how', '#home-join'].forEach((s) => { $(s).hidden = true; });
    $$('[data-home-block]', rest).forEach((block) => { block.hidden = true; });
  }
})();

/* 3b. Sample PetID card (logged in; guests see the one in the landing). Same sample pet as "Thử mã mẫu" on petid-lookup.html: the first
   ACCOUNT_PETS entry with a PetID. With none left the card hides and the link opens the empty lookup page. */
(() => {
  if (homeDash() || !Account.loggedIn()) return;   // guests see the sample card in the landing instead
  const p = ACCOUNT_PETS.find((x) => x.petId);
  if (!p) { $('#pid-card').hidden = true; return; }
  $('#pid-try').href = `petid-lookup.html?code=${encodeURIComponent(p.petId)}`;
  // Same fields as the real card front (pet-profile.js openCard): sex, birth date (else estimated age), breed · species, full PetID
  const born = p.birth ? dmy(p.birth) : p.ageMonths == null ? 'Chưa rõ' : `${p.age} (ước tính)`;
  $('#pid-card').innerHTML = html`
    <div class="pidcard__top"><span class="pidcard__brand">${icon('i-paw', 'icon icon--sm')}MyPet</span><span class="pidcard__kind">Thẻ định danh</span></div>
    <div class="pidcard__main">
      ${petPic(p, 'pidcard__photo')}
      <div class="pidcard__info">
        <strong class="pidcard__name">${p.name}</strong>
        <dl>
          <div><dt>Giới tính</dt><dd>${p.sex || 'Chưa rõ'}</dd></div>
          <div><dt>Ngày sinh</dt><dd>${born}</dd></div>
          <div class="pidcard__wide"><dt>Giống / loài</dt><dd>${[p.breed, p.speciesLabel].filter(Boolean).join(' · ')}</dd></div>
        </dl>
      </div>
    </div>
    <div class="pidcard__foot"><span><span class="pidcard__label">Mã PetID</span><code>${p.petId}</code></span><span class="pidcard__status">✓ Đã kích hoạt</span></div>`;
})();

/* 4. Dashboard (logged in). Every ACCOUNT_PETS entry as a card: photo, name, species · age, PetID and
   its most pressing open care task (PetData.nextTasks(), pet-data.js: one request for every pet, overdue
   first, then the nearest). Cards draw at once; the task line fills in when the tasks arrive.
   The quick actions (#home-tasks) move into the side column; with them turned off the pets take the row. */
(() => {
  if (!homeDash()) return;
  const first = Account.firstName(Account.get().ownerName);
  if (first) $('#dash-name').textContent = first;
  $('#dash-date').textContent = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' });
  $('#mine-count').textContent = `(${ACCOUNT_PETS.length})`;
  const nextHTML = (t) => (t
    ? html`<span class="pet-tile__label">Việc tiếp theo</span><strong>${t.title}</strong><b class="pet-tile__due is-${t.level}">${t.due}</b>`
    : html`<span class="pet-tile__label">Việc tiếp theo</span><strong>Chưa có việc nào</strong>`);
  $('#mine-pets').innerHTML = html`${ACCOUNT_PETS.map((p) => html`
    <li><a class="pet-tile" href="pet-profile.html?pet=${encodeURIComponent(p.id)}">
      <span class="pet-tile__top">${petPic(p, 'pet-tile__img')}<span class="pet-tile__who"><strong>${p.name}</strong><span>${p.speciesLabel} · ${p.age}</span></span></span>
      <span class="pet-tile__next is-empty" data-next="${p.id}"><span class="pet-tile__label">Việc tiếp theo</span><strong>Đang tải…</strong></span>
      <span class="pet-tile__id">PetID <code>${shortPetId(p.petId)}</code></span>
    </a></li>`)}`;
  PetData.nextTasks().then((all) => {
    $$('#mine-pets [data-next]').forEach((box) => {
      const t = nextTaskView(all[box.dataset.next]);
      box.classList.toggle('is-empty', !t);
      box.innerHTML = nextHTML(t);
    });
  }, () => $$('#mine-pets [data-next] strong').forEach((s) => { s.textContent = 'Chưa tải được'; }));
  const tasks = $('#home-tasks');
  if (tasks.hidden) $('#dash-grid').classList.add('dash__grid--solo');
  else $('#dash-side').append(tasks);
  $('#home-dash').hidden = false;
})();
/* 5. Vet clinics: 4 cards (one row; CSS shows 3 or 2 on narrower screens); filters and the full list are on vets.html.
   Card, sorting and opening hours live in clinic.js. */
const HOME_LIMIT = 4;
$('#vet-list').innerHTML = html`${sortClinics(CLINICS, 'near').slice(0, HOME_LIMIT).map((c) => clinicCard(c))}`;
/* 6. Lost pets, articles */
// The 3 latest "Bé bị mất" posts, from the same source as the lost page (allLostPosts(): own posts + samples).
// Text rows: posts have no photos yet, and empty "Ảnh bé" frames look unfinished.
$('#lost-list').innerHTML = html`${allLostPosts().filter((p) => p.status === 'lost')
  .sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 3).map((p) => html`
  <li class="lost-row">
    <span class="lost-row__text"><strong>${p.name} · ${p.desc}</strong><span>Mất tại ${p.area} · ${lostAgo(p.at)}</span></span>
    <a class="btn btn--sm lost-row__btn" href="lost-detail.html?id=${encodeURIComponent(p.id)}">Tôi đã thấy bé</a>
  </li>`)}`;

// Text-only cards: the articles have no photos yet, and an empty "Ảnh minh họa" frame looks unfinished
$('#post-list').innerHTML = html`${POSTS.map((p) => html`
  <article class="card">
    <div class="card__body">
      <span class="post-tag">${p.tag}</span>
      <h3 class="card__title">${p.title}</h3>
      <p class="post-desc">${p.desc}</p>
      <a class="link-strong" href="article.html?id=${p.id}">Đọc tiếp →</a>
    </div>
  </article>`)}`;