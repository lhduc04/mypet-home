/* Knowledge pages: knowledge.html (hub), knowledge-list.html (list and filters), article.html (one article). Each part runs only for its <main data-kt="...">.
   1 Shared · 2 Hub · 3 List · 4 Article */
import { html, money } from '../core/util.js';
import { ACCOUNT_PETS } from '../data/account-pets.js';
import { $, circleRail, Account, icon, layoutToggle, petPic, $$ } from '../core/layout.js';
import { listFilter, foldChips } from '../core/list-filter.js';
import { PRODUCTS, shopImg } from '../data/shop-data.js';
import {
  KT_TOPICS, KT_GROUPS, KT_SPECIES, KT_ANIMAL_GROUP, ktAgeOf, ARTICLES, KT_FAQ
} from '../data/knowledge-data.js';

/* 1. Shared */
const KT_QS = new URLSearchParams(location.search);
const ktFind = (list, id) => list.find((x) => x.id === id);
const ktTopicLabel = (a) => (ktFind(KT_TOPICS, a.topic) || {}).label || '';
const ktUrl = (a) => `article.html?id=${a.id}`;

// Species label on cards: "Chó", "Mèo", "Chó & mèo"; other animals show their group ("Chim", "Cá cảnh"…)
function ktSpeciesLabel(a) {
  if (a.species.includes('other')) return (ktFind(KT_GROUPS, a.group) || ktFind(KT_SPECIES, 'other')).label;
  return a.species.map((id, i) => (i ? ktFind(KT_SPECIES, id).label.toLowerCase() : ktFind(KT_SPECIES, id).label)).join(' & ');
}

// Cover filling its frame; articles without img keep the placeholder text
const ktCover = (a, fallback) => (a.img ? html`<img class="ph-img" src="${a.img}" alt="" loading="lazy" decoding="async">` : fallback);
// Article card (hub, list, related)
function ktCard(a, extraClass = '') {
  return html`
    <article class="card kt-card ${extraClass}">
      <div class="card__img card__img--warm">${ktCover(a, 'Ảnh minh họa')}</div>
      <div class="card__body">
        <div class="kt-card__tags">
          <span class="post-tag">${ktSpeciesLabel(a)}</span>
        </div>
        <h3 class="card__title"><a class="kt-card__link" href="${ktUrl(a)}">${a.title}</a></h3>
        ${a.desc && html`<p class="post-desc">${a.desc}</p>`}
        <span class="card__meta">${ktTopicLabel(a)}</span>
      </div>
    </article>`;
}

/* 2. Hub (knowledge.html) */
if ($('[data-kt="hub"]')) {
  /* 2a. Browse by species: one scrolling row of large photo circles with names.
     Dogs, cats and the 4 other-animal groups (birds, reptiles, small mammals, fish). */
  const circles = [
    ...KT_SPECIES.filter((s) => s.id !== 'other').map((s) => ({ ...s, href: `knowledge-list.html?species=${s.id}` })),
    ...KT_GROUPS.map((g) => ({ ...g, href: `knowledge-list.html?species=other&group=${g.id}` }))
  ];
  circleRail($('#kt-species'), circles, { labelledby: 'h-pets' });   // circles and ‹ › buttons (layout.js, shared with the shop)

  /* 2b. "Dành cho bé nhà bạn": ONLY when logged in; otherwise the whole section stays hidden. Demo: log in on login.html (or add ?login=1). Pets come from ACCOUNT_PETS (created pets included, deleted ones gone).
     BACKEND: docs/api.md#pets */
  const loggedIn = Account.loggedIn();
  const forPet = $('#kt-forpet');
  const KT_MY_PETS = ACCOUNT_PETS.map((p) => ({
    id: p.id, name: p.name, bg: p.bg, species: p.species,
    info: [p.speciesLabel, p.age].filter(Boolean).join(', ').toLowerCase(),   // what the suggestions are based on
    ...(p.species === 'other' && KT_ANIMAL_GROUP[p.animal] ? { group: KT_ANIMAL_GROUP[p.animal] } : {}),
    age: ktAgeOf(p.ageMonths)
  }));
  let petId = KT_MY_PETS[0].id;
  // An article fits a pet when the species matches (group for
  // other animals) and the age matches (no age = every age)
  const fitsPet = (a, p) => a.species.includes(p.species)
    && (p.species !== 'other' || a.group === p.group)
    && (!a.ages.length || a.ages.includes(p.age));

  function renderForPet() {
    const pet = ktFind(KT_MY_PETS, petId);
    const list = ARTICLES.filter((a) => fitsPet(a, pet)).slice(0, 4);
    const moreHref = `knowledge-list.html?species=${pet.species}${pet.group ? `&group=${pet.group}` : ''}`;
    forPet.innerHTML = html`
      <div class="chips" role="group" aria-label="Chọn bé">
        ${KT_MY_PETS.map((p) => html`<button type="button" class="chip kt-pet" data-pet="${p.id}" aria-pressed="${String(p.id === petId)}">${petPic(p, 'kt-pet__img')}<span class="kt-pet__name">${p.name}</span></button>`)}
      </div>
      <p class="muted">Gợi ý theo loài và độ tuổi của ${pet.name}: ${pet.info}.</p>
      <div class="card-grid">
        ${list.length ? list.map((a) => ktCard(a)) : html`<div class="empty-state"><strong>Chưa có bài viết cho ${pet.name}</strong><a class="link-strong" href="knowledge-list.html">Xem tất cả bài viết →</a></div>`}
      </div>
      <a class="link-strong" href="${moreHref}">Xem thêm bài cho ${pet.name} →</a>`;
  }
  if (loggedIn) {
    $('#for-your-pet').hidden = false;
    forPet.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pet]');
      if (!btn) return;
      petId = btn.dataset.pet;
      renderForPet();
      $(`[data-pet="${petId}"]`, forPet).focus();   // after redraw, focus the clicked button again
    });
    renderForPet();
  }

  /* 2c. Latest: the first article large, the next 4 small */
  $('#kt-latest').innerHTML = html`${ARTICLES.slice(0, 5)
    .map((a, i) => ktCard(a, i === 0 ? 'kt-card--big' : 'kt-card--small'))}`;

  /* 2d. FAQ */
  const answered = KT_FAQ.filter((f) => f.a);
  $('#kt-faq').closest('section').hidden = !answered.length;
  $('#kt-faq').innerHTML = html`${answered.map((f) => html`
    <details class="kt-faq__item">
      <summary>${f.q}${icon('i-chev', 'icon icon--sm')}</summary>
      <p>${f.a}</p>
    </details>`)}`;
}

/* 3. List (knowledge-list.html) */
if ($('[data-kt="list"]')) {
  const PAGE_SIZE = 8;                                   // 2 rows × 4 cards
  // Filters come from the URL, for example ?species=dog&topic=nutrition (unknown
  // values are ignored). Species and group come from the circle clicked on the
  // hub (here a removable chip); topic from the topic chips.
  const FILTERS = { species: KT_SPECIES, group: KT_GROUPS, topic: KT_TOPICS };
  const PARAMS = { species: 'species', group: 'group', topic: 'topic' };   // URL names
  const state = {};
  Object.entries(PARAMS).forEach(([k, param]) => { state[k] = ktFind(FILTERS[k], KT_QS.get(param)) ? KT_QS.get(param) : ''; });
  if (state.group) state.species = 'other';                   // groups always belong to "other animals"
  let shown = PAGE_SIZE;

  // Species / group filter without the topic, used to count articles per topic chip
  const matchesBase = (a) => (!state.species || a.species.includes(state.species))
    && (!state.group || a.group === state.group);
  const matches = (a) => matchesBase(a) && (!state.topic || a.topic === state.topic);

  // Title from the filters: "Dinh dưỡng · Chó", "Kiến thức nuôi mèo", "Sơ cứu tại nhà"…
  function pageTitle() {
    const s = ktFind(KT_SPECIES, state.species);
    const g = ktFind(KT_GROUPS, state.group);
    const t = ktFind(KT_TOPICS, state.topic);
    const who = g ? g.label : (s ? s.label : '');
    if (t && who) return `${t.label} · ${who}`;
    if (t) return t.label;
    if (s && s.id === 'other' && !g) return 'Vật nuôi khác';
    if (who) return `Kiến thức nuôi ${who.toLowerCase()}`;
    return 'Tất cả bài viết';
  }

  // Write the filters to the URL so reload and shared links keep them
  function saveToUrl() {
    const p = new URLSearchParams();
    Object.entries(PARAMS).forEach(([k, param]) => { if (state[k]) p.set(param, state[k]); });
    const qs = p.toString();
    try { history.replaceState(null, '', qs ? `?${qs}` : location.pathname); } catch (e) { /* some browsers block it on file:// */ }
  }

  // Topic chips: built once; filtering only changes aria-pressed and counts, so keyboard focus is kept
  const topicBox = $('#kt-topics');
  topicBox.innerHTML = html`${[{ id: '', label: 'Tất cả' }, ...KT_TOPICS].map((t) => html`<button type="button" class="chip" data-topic="${t.id}">${t.label} <span class="lbar__n" data-count></span></button>`)}`;
  const fitTopics = foldChips(topicBox);
  function setFilter(change) {
    Object.assign(state, change);
    shown = PAGE_SIZE;
    render();
  }
  const paintFilter = listFilter({ onClear: () => setFilter({ species: '', group: '', topic: '' }) });
  // Phones: the chips are one swipe row, so bring a topic from the URL into view
  if (state.topic) $('.lbar__row--quick').scrollLeft = Math.max(0, $(`[data-topic="${state.topic}"]`, topicBox).offsetLeft - 16);

  const grid = $('#kt-grid');
  const more = $('#kt-more');
  layoutToggle($('#kt-view'), grid, 'knowledge');   // grid / list buttons next to the count (layout.js)
  function render() {
    const list = ARTICLES.filter(matches);
    const title = pageTitle();
    $('#kt-title').textContent = title;
    $('#kt-crumb').textContent = title;
    document.title = `${title} – Kiến thức – MyPet`;
    $('#kt-count').textContent = `${list.length} bài viết`;
    grid.innerHTML = list.length
      ? html`${list.slice(0, shown).map((a) => ktCard(a))}`
      : html`<div class="empty-state"><strong>Chưa có bài viết phù hợp</strong>${state.topic && html`<span class="muted">Chủ đề này chưa có bài cho loài đang xem.</span><button type="button" class="btn btn--outline btn--sm" id="kt-clear">Bỏ chọn chủ đề</button>`}</div>`;
    more.hidden = shown >= list.length;
    $$('[data-topic]', topicBox).forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.topic === state.topic));
      $('[data-count]', b).textContent = ARTICLES.filter((a) => matchesBase(a) && (!b.dataset.topic || a.topic === b.dataset.topic)).length;
    });
    fitTopics();   // after the counts, they change the chip widths
    const who = ktFind(KT_GROUPS, state.group) || ktFind(KT_SPECIES, state.species);
    paintFilter({ items: who ? [{ label: `Loài: ${who.label}`, drop() { setFilter({ species: '', group: '' }); } }] : [], canClear: Boolean(who && state.topic) });
    saveToUrl();
  }

  // Topic chip: click to pick, click the picked one again (or "Tất cả") to clear
  topicBox.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-topic]');
    if (!btn) return;
    setFilter({ topic: state.topic === btn.dataset.topic ? '' : btn.dataset.topic });
  });
  // "Bỏ chọn chủ đề" (when the picked topic has no articles):
  // keep the species, clear the topic, focus "Tất cả" (the cleared chip may fold away)
  grid.addEventListener('click', (e) => {
    if (!e.target.closest('#kt-clear')) return;
    setFilter({ topic: '' });
    $('[data-topic=""]', topicBox).focus();
  });
  more.addEventListener('click', () => { shown += PAGE_SIZE; render(); });
  render();
}

/* 4. Article (article.html?id=…) */
if ($('[data-kt="article"]')) {
  const box = $('#kt-article');
  const a = ktFind(ARTICLES, Number(KT_QS.get('id')));

  if (!a) {
    box.innerHTML = html`
      <div class="empty-state">
        <strong>Không tìm thấy bài viết</strong>
        <span class="muted">Bài viết có thể đã được gỡ hoặc link chưa đúng.</span>
        <a class="btn btn--primary btn--sm" href="knowledge.html">Về trang Kiến thức</a>
      </div>`;
  } else {
    const topic = ktFind(KT_TOPICS, a.topic);
    const oneSpecies = a.species.length === 1 ? a.species[0] : '';
    document.title = `${a.title} – Kiến thức – MyPet`;

    // Breadcrumb: Trang chủ › Kiến thức › Chó › Mới nuôi › title
    const speciesCrumb = oneSpecies && html` › <a href="knowledge-list.html?species=${oneSpecies}">${ktSpeciesLabel(a)}</a>`;
    const topicHref = `knowledge-list.html?${oneSpecies ? `species=${oneSpecies}&` : ''}topic=${a.topic}`;
    $('#kt-crumb').insertAdjacentHTML('beforeend', html`${speciesCrumb} › <a href="${topicHref}">${topic.label}</a> › <span aria-current="page">${a.title}</span>`);

    // Until MyPet sends the text (a.body), the page says so and lists the planned sections;
    // the table of contents and "Bài này có hữu ích?" wait for it too
    const sections = a.sections || [];
    const ready = Boolean(a.body);
    const tocList = html`<ol>${sections.map((s, i) => html`<li><a href="#section-${i + 1}">${s}</a></li>`)}</ol>`;
    // Two tables of contents: right column (desktop, open) and top of
    // the article (narrow screens, collapsed). CSS hides the unused one.
    const toc = (cls, open) => html`<details class="panel kt-toc ${cls}"${open && html` open`}><summary>Mục lục${icon('i-chev', 'icon icon--sm')}</summary>${tocList}</details>`;

    // Related products: the article's own ids, otherwise products of the same species
    let products = (a.products || []).map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);
    if (!products.length) products = PRODUCTS.filter((p) => p.kind === 'all' || a.species.includes(p.kind)).slice(0, 2);

    // Related articles: same topic scores 2, same species 1
    const score = (b) => (b.topic === a.topic ? 2 : 0) + (b.species.some((s) => a.species.includes(s)) ? 1 : 0);
    const related = ARTICLES.filter((b) => b.id !== a.id && score(b) > 0).sort((x, y) => score(y) - score(x)).slice(0, 4);

    box.innerHTML = html`
      <div class="kt-art">
        <article class="kt-art__main" aria-labelledby="kt-art-title">
          <header class="kt-art__head">
            <div class="kt-card__tags">
              <span class="post-tag">${ktSpeciesLabel(a)}</span>
              <span class="tag">${topic.label}</span>
            </div>
            <h1 class="kt-art__title" id="kt-art-title">${a.title}</h1>
            ${a.desc && html`<p class="kt-art__lead">${a.desc}</p>`}
            ${(a.reviewer || a.updated || a.minutes) && html`<p class="kt-art__meta">
              ${a.reviewer && html`<span>${icon('i-check', 'icon icon--sm')}Thẩm định: BS thú y ${a.reviewer}</span>`}
              ${a.updated && html`<span>Cập nhật ${a.updated}</span>`}
              ${a.minutes && html`<span>${a.minutes} phút đọc</span>`}
            </p>`}
          </header>
          <div class="kt-art__cover ph">${ktCover(a, 'Ảnh bìa')}</div>
          ${ready && toc('kt-toc--inline', false)}
          <div class="kt-art__body">
            ${ready ? sections.map((s, i) => html`<h2 id="section-${i + 1}">${s}</h2><p>${a.body[i]}</p>`)
              : html`<div class="kt-todo"><p>Bài viết đang được biên soạn.${sections.length > 0 && ' Các phần sẽ có:'}</p>${sections.length > 0 && html`<ul>${sections.map((s) => html`<li>${s}</li>`)}</ul>`}</div>`}
          </div>
          <div class="kt-note" role="note">
            ${icon('i-steth')}
            <p><strong>Lưu ý:</strong> bài viết chỉ để tham khảo, không thay thế việc khám thú y. Nếu bé có dấu hiệu lạ, hãy <a href="vet-booking.html">đặt lịch khám</a> hoặc tìm <a href="vets.html?emergency=1">cấp cứu 24/7</a>.</p>
          </div>
          ${ready && html`<div class="kt-helpful">
            <span class="kt-helpful__q" id="kt-helpful-q">Bài này có hữu ích?</span>
            <div class="kt-helpful__btns" role="group" aria-labelledby="kt-helpful-q">
              <button type="button" class="chip" data-vote="yes" aria-pressed="false">Có</button>
              <button type="button" class="chip" data-vote="no" aria-pressed="false">Không</button>
            </div>
            <p class="muted" id="kt-thanks" role="status"></p>
          </div>`}
        </article>

        <aside class="kt-art__side" aria-label="${ready ? 'Mục lục và sản phẩm liên quan' : 'Sản phẩm liên quan'}">
          ${ready && toc('kt-toc--side', true)}
          <div class="panel kt-products">
            <h2>Sản phẩm liên quan</h2>
            ${products.map((p) => html`
              <a class="kt-prod" href="product.html?id=${p.id}">
                <span class="kt-prod__img ph" style="background:${p.bg}">${shopImg(p) || 'Ảnh'}</span>
                <span class="kt-prod__text"><strong>${p.name}</strong><span class="muted">${money(p.price)}</span></span>
              </a>`)}
            <a class="link-strong" href="petshop.html">Xem thêm ở Petshop →</a>
          </div>
        </aside>
      </div>

      ${related.length > 0 && html`
      <section class="section" aria-labelledby="h-related">
        <div class="section-head">
          <div><span class="eyebrow">ĐỌC TIẾP</span><h2 class="section-title" id="h-related">Bài viết liên quan</h2></div>
        </div>
        <div class="card-grid">${related.map((b) => ktCard(b))}</div>
      </section>`}`;

    // "Bài này có hữu ích?": the demo only says thanks (the real one posts to the backend)
    box.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-vote]');
      if (!btn) return;
      $$('[data-vote]', box).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      $('#kt-thanks').textContent = 'Cảm ơn bạn đã góp ý!';
    });
  }
}
