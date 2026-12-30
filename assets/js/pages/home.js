/* Home page (index.html). Header, footer, cart and search live in layout.js.
   3 Layout from settings · 4 Your pets (logged in) · 5 Vet clinics · 6 Lost pets, articles, sample profile */

/* 3. Layout from Settings › Home. The block and task lists live in prefs.js
   (UIPrefs.HOME_BLOCKS, UIPrefs.SHORTCUTS); users pick them on account.html. The banner stays first;
   data-home-block blocks follow in the chosen order, before the "Tùy chỉnh trang chủ" link and the
   "Gia nhập cộng đồng" block (logged out only, always last). */
(() => {
  const p = UIPrefs.get();
  const rest = $('#home-rest');
  const tune = $('#home-tune');
  p.homeOrder.forEach((id) => {
    const block = $(`[data-home-block="${id}"]`, rest);
    if (!block) return;
    rest.insertBefore(block, tune);
    block.hidden = p.homeHidden.includes(id);
  });
  $('#home-tasks').hidden = p.quickOff;
  $('#home-quick').innerHTML = p.shortcuts.map((id) => UIPrefs.SHORTCUTS.find((s) => s.id === id))
    .map((s) => `<a class="task" href="${s.href}"><span class="task__icon">${icon(s.icon)}</span>${esc(s.label)}</a>`).join('');
  tune.hidden = !Account.loggedIn();   // the settings page needs login
  $('#home-join').hidden = Account.loggedIn();
})();

/* 4. Your pets: every pet in ACCOUNT_PETS as a round photo + name (the row scrolls sideways when full),
   then "Thêm bé" to add-pet.html. Logged in only. */
(() => {
  if (!Account.loggedIn() || !ACCOUNT_PETS.length) return;
  $('#mine-pets').innerHTML = ACCOUNT_PETS.map((p) => `
    <li class="circles__item"><a class="circle-card" href="pet-profile.html?pet=${encodeURIComponent(p.id)}">
      ${petPic(p, 'circle-card__img mine__pic')}<span class="circle-card__name">${esc(p.name)}</span></a></li>`).join('') + `
    <li class="circles__item"><a class="circle-card" href="add-pet.html">
      <span class="circle-card__img mine__pic mine__add" aria-hidden="true">+</span><span class="circle-card__name">Thêm bé</span></a></li>`;
  $('#home-mine').hidden = false;
})();
/* 5. Vet clinics: 4 cards (one row); filters and the full list are on vets.html.
   Card, sorting and opening hours live in clinic.js. */
const HOME_LIMIT = 4;
$('#vet-list').innerHTML = sortClinics(CLINICS, 'near').slice(0, HOME_LIMIT).map(clinicCard).join('');
/* 6. Lost pets, articles, sample profile */
// The 3 latest "Bé bị mất" posts, from the same source as the lost page (allLostPosts(): own posts + samples)
$('#lost-list').innerHTML = allLostPosts().filter((p) => p.status === 'lost')
  .sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 3).map((p) => `
  <article class="lost-card">
    <div class="lost-card__img" style="background:${p.bg}">Ảnh bé</div>
    <div class="lost-card__body">
      <div class="lost-card__name">${esc(p.name)} · ${esc(p.desc)}</div>
      <div class="muted">Mất tại ${esc(p.area)} · ${lostAgo(p.at)}</div>
      <a class="btn btn--sm" href="lost-detail.html?id=${encodeURIComponent(p.id)}">Tôi đã thấy bé</a>
    </div>
  </article>`).join('');

// Text-only cards: the articles have no photos yet, and an empty "Ảnh minh họa" frame looks unfinished
$('#post-list').innerHTML = POSTS.map((p) => `
  <article class="card">
    <div class="card__body">
      <span class="post-tag">${esc(p.tag)}</span>
      <h3 class="card__title">${esc(p.title)}</h3>
      <p class="post-desc">${esc(p.desc)}</p>
      <a class="link-strong" href="article.html?id=${p.id}">Đọc tiếp →</a>
    </div>
  </article>`).join('');

// Tabs in the sample profile card (arrow keys work too)
const tabs = $$('.tab');
function selectTab(tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    $('#' + t.getAttribute('aria-controls')).hidden = !on;
  });
  tab.focus();
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') selectTab(tabs[(i + 1) % tabs.length]);
    if (e.key === 'ArrowLeft') selectTab(tabs[(i - 1 + tabs.length) % tabs.length]);
  });
});
