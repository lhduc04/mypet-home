/* Shop pages: petshop.html (home), petshop-list.html (list), product.html?id=… (detail). Each part runs only when its element exists.
   1 Shared product card · 2 Shop home · 3 List · 4 Detail */
import { html, money, foldText } from '../core/util.js';
import { accountPet, ACCOUNT_PETS, SITE_CONTACT } from '../data/data.js';
import { Account, $, $$, layoutToggle, showToast, Cart, loginUrl } from '../core/layout.js';
import {
  salePct, shopImg, soldText, DOG_FOOD, CAT_SHOP, SHOP_PETS, SHOP_CATEGORIES, PRODUCTS, SHOP_Q_MAX, LIST_FILTERS,
  listSearchUrl, shopProduct, SHOP_SHIPPING, shopOpts
} from '../data/shop-data.js';
import '../core/shop-bar.js';

/* 1. Shared product card */
// The fit flags (shop-data.js) are sample data for Milo (adult Golden). Logged
// out, or with Milo deleted (PetsDeleted), every "Hợp với Milo" part hides.
// The name comes from the profile since the owner may have renamed the pet.
// BACKEND: suggestions for the selected pet.
const FIT_PET = Account.loggedIn() ? accountPet('milo') : null;
const fitsPet = (p) => !!FIT_PET && !!p.fit;
const fitLabel = FIT_PET ? `Hợp với ${FIT_PET.name}` : '';

// One card for every product list in the shop. Price in navy with a neutral -X% chip (orange is kept for
// lost reports and warnings); the old price shows only in the list view, where rows have room (petshop.css).
// Real products (p.real, CAT_SHOP) have no reviews yet, so the last row shows the supplier instead of ★ / sold.
// At most one tag: the fit label where it tells products apart (fit: true, list page), else Freeship.
// sold: false drops "Đã bán" from the last row (Flash sale has its own sold bar).
function productCard(p, { sold = true, fit = false } = {}) {
  const pct = salePct(p);
  const tag = fit && fitsPet(p) ? html`<span class="ptag ptag--mint">${fitLabel}</span>`
    : p.freeship ? html`<span class="ptag ptag--line">Freeship</span>` : '';
  return html`
    <a class="product-card" href="product.html?id=${p.id}">
      <span class="product-card__img ph" style="background:${p.bg}">${shopImg(p) || 'Ảnh sản phẩm'}</span>
      <span class="product-card__body">
        <span class="product-card__name">${p.name}</span>
        <span class="product-card__tags">${tag}</span>
        <span class="product-card__buy">
          <span class="product-card__price"><strong>${money(p.price)}</strong>${pct > 0 && html`<span class="product-card__off">-${pct}%</span><s>${money(p.was)}</s>`}</span>
        </span>
        <span class="product-card__meta">${p.rate ? `★ ${p.rate.toFixed(1)}${sold ? ` · Đã bán ${soldText(p.soldN)}` : ''}` : p.brand || ''}</span>
      </span>
    </a>`;
}
const renderGrid = (el, list, opts) => { el.innerHTML = html`${list.map((p) => productCard(p, opts))}`; };

// Products per species on the list page: dogs = samples (DOG_FOOD),
// cats = real products (CAT_SHOP), others have none yet
const LIST_SOURCE = { dog: DOG_FOOD, cat: CAT_SHOP };
// Search by product name (and brand): ignores diacritics, needs every typed word.
// SHOP_Q_MAX and listSearchUrl live in shop-data.js (the Petshop bar uses them on every shop page).
function productHit(p, q) {
  const text = foldText(`${p.name} ${p.brand || ''}`);
  return foldText(q).split(/\s+/).filter(Boolean).every((w) => text.includes(w));
}

/* 2. Shop home */
if ($('#shop-home')) {
  // Categories (tile grid, first on the page): every species list (LIST_SOURCE)
  // × category that has products, so no item opens an empty page. Logged in, the species of the owner's
  // first dog or cat comes first. Each item: small photo (first product of that category with a photo)
  // and "<category> cho <species>". Only dogs and cats have products; other species are not offered here
  // (their list pages still answer by URL).
  const firstOwn = Account.loggedIn() && ACCOUNT_PETS.find((x) => LIST_SOURCE[x.species]);
  const catSpecies = SHOP_PETS.filter((s) => (LIST_SOURCE[s.id] || []).length)
    .sort((a, b) => (firstOwn ? (b.id === firstOwn.species) - (a.id === firstOwn.species) : 0));
  $('#shop-cats').innerHTML = html`${catSpecies.flatMap((s) => SHOP_CATEGORIES
    .map((c) => ({ c, items: LIST_SOURCE[s.id].filter((p) => p.cat === c.id) })).filter((x) => x.items.length)
    .map(({ c, items }) => html`<li><a class="shop-cat" href="petshop-list.html?species=${s.id}&amp;category=${c.id}">
      <span class="shop-cat__img ph" style="background:${c.bg}">${shopImg(items.find((p) => p.img))}</span>
      <span class="shop-cat__name">${c.label} cho ${s.label.toLowerCase()}</span></a></li>`))}`;

  // Flash sale: 6 discounted products, clock and sold bar
  const FLASH = PRODUCTS.filter((p) => p.sale).slice(0, 6);
  let left = 2 * 3600 + 14 * 60 + 9;   // seconds left; the real value comes from the backend
  const pad = (n) => String(n).padStart(2, '0');
  function paintClock() {
    const t = { h: Math.floor(left / 3600), m: Math.floor((left % 3600) / 60), s: left % 60 };
    $$('[data-fs]').forEach((b) => { b.textContent = pad(t[b.dataset.fs]); });
  }
  $('#flash-list').innerHTML = html`${FLASH.map((p) => html`
    <div class="flash-item">
      ${productCard(p, { sold: false })}
      <div class="sold-bar"><span style="width:${p.sold}%"></span><em>Đã bán ${soldText(p.soldN)}</em></div>
    </div>`)}`;
  paintClock();
  setInterval(() => { if (left > 0) { left -= 1; paintClock(); } }, 1000);

  // "Sản phẩm mới cập nhật": one row, newest first. The data has no added date, so newest = highest id,
  // like the list page's "Mới nhất" sort. Same-name duplicates once, skipping what Flash sale shows.
  // BACKEND: newest products (docs/api.md#shop-orders-and-payments).
  const flashNames = new Set(FLASH.map((p) => p.name));
  const newSeen = new Set();
  const NEWEST = PRODUCTS.concat(DOG_FOOD, CAT_SHOP).filter((p) => !flashNames.has(p.name))
    .sort((x, y) => y.id - x.id).filter((p) => !newSeen.has(p.name) && newSeen.add(p.name)).slice(0, 6);
  renderGrid($('#new-list'), NEWEST);

  // "Sản phẩm cho bé": logged in, one button per pet first (starts on Milo when he exists, else the first
  // pet), then Tất cả / Chó / Mèo. Milo uses the sample fit flags; other pets get their species group
  // ('other' has no products yet). Each product once; "Xem thêm" adds 6 until the list ends.
  // BACKEND: products per pet (docs/api.md#shop-orders-and-payments).
  const forPets = Account.loggedIn() ? ACCOUNT_PETS : [];
  const groupOf = (pet) => (pet.species === 'dog' || pet.species === 'cat' ? pet.species : '');
  const FOR_TABS = [
    ...forPets.map((pet) => ({ key: `pet:${pet.id}`, label: pet.name, pet })),
    { key: 'all', label: 'Tất cả' }, { key: 'dog', label: 'Chó', group: 'dog' }, { key: 'cat', label: 'Mèo', group: 'cat' }
  ].map((x) => (x.pet ? { ...x, group: groupOf(x.pet) } : x));
  const FOR_PAGE = 12;
  let forKey = FIT_PET ? `pet:${FIT_PET.id}` : FOR_TABS[0].key;
  let forShown = FOR_PAGE;
  function forList(t) {
    const pool = PRODUCTS.concat(CAT_SHOP);
    if (t.pet && FIT_PET && t.pet.id === FIT_PET.id) return pool.filter(fitsPet);
    if (t.key === 'all') return pool;
    return t.group ? pool.filter((p) => p.kind === t.group || p.kind === 'all') : [];
  }
  function paintFor() {
    const t = FOR_TABS.find((x) => x.key === forKey);
    const list = forList(t);
    if (list.length) renderGrid($('#for-list'), list.slice(0, forShown));
    else $('#for-list').innerHTML = html`<div class="empty-state"><strong>Chưa có sản phẩm cho ${(t.pet.speciesLabel || 'loài này').toLowerCase()}</strong><p class="muted">MyPet Petshop đang có đồ cho chó và mèo.</p></div>`;
    $('#for-more').hidden = forShown >= list.length;
    $('#for-all').hidden = !t.group;
    if (t.group) $('#for-all').setAttribute('href', `petshop-list.html?species=${t.group}`);
    $$('#for-tabs .seg__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === forKey)));
  }
  $('#for-tabs').innerHTML = html`${FOR_TABS.map((x, i) => html`${i > 0 && x.key === 'all' && html`<span class="for-tabs__sep" aria-hidden="true"></span>`}<button type="button" class="seg__btn" data-key="${x.key}">${x.label}</button>`)}`;
  $('#for-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.seg__btn');
    if (b) { forKey = b.dataset.key; forShown = FOR_PAGE; paintFor(); }
  });
  $('#for-more').addEventListener('click', () => { forShown += 6; paintFor(); });
  paintFor();
  // Product search: the Petshop bar (shop-bar.js). The header search stays site-wide.
}

/* 3. List */
if ($('#shop-list')) {
  // Species and category come from the URL, for example
  // ?species=dog&category=dry-food (no species = dogs; unknown values are ignored)
  const qs = new URLSearchParams(location.search);
  // ?q= from the shop home has no species: pick the first species with matching products
  const q0 = (qs.get('q') || '').trim().slice(0, SHOP_Q_MAX);
  const pet = SHOP_PETS.find((p) => p.id === qs.get('species'))
    || (q0 && SHOP_PETS.find((s) => (LIST_SOURCE[s.id] || []).some((p) => productHit(p, q0))))
    || SHOP_PETS[0];
  const cats = SHOP_CATEGORIES.filter((c) => !c.pets || c.pets.includes(pet.id));   // categories for this species
  // Species without products (LIST_SOURCE): hide filters, search, sort, pager and say there are none yet
  const source = LIST_SOURCE[pet.id] || [];
  const state = { q: q0, fitOnly: false, checked: {}, sort: 'popular', page: 1, min: null, max: null, cat: cats.some((c) => c.id === qs.get('category')) ? qs.get('category') : '' };
  const PAGE_SIZE = 8;
  // Sorting (data-sort buttons). Popular = data order; newest = highest id first
  const SORTS = {
    'popular': null,
    'newest': (a, b) => b.id - a.id,
    'best-selling': (a, b) => (b.soldN || 0) - (a.soldN || 0),   // real products have no sold count yet, so they sort last
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price
  };
  if (!source.length) {
    $('#shop-filter').hidden = true;
    $('#shop-list').classList.add('list-layout--full');
    $('#sort-wrap').hidden = true;
  }
  layoutToggle($('#list-view'), $('#list-grid'), 'petshop');   // grid / list buttons in the sort bar (layout.js)

  // Category bar: "Tất cả" plus each category. Click to filter, click the
  // picked one (or "Tất cả") to clear. Drawn twice: #list-cats buttons (phones)
  // and #side-cats in the filter column (wide screens); CSS hides the other.
  const catBox = $('#list-cats');
  const sideCats = $('#side-cats');
  const catItems = [{ id: '', label: 'Tất cả' }, ...cats];
  catBox.hidden = !source.length;
  catBox.innerHTML = html`${catItems.map((c) => html`<button type="button" class="cat-chip" data-cat="${c.id}">${c.label}</button>`)}`;
  // Filter column: first 6 rows ("Tất cả" + 5 categories), the rest
  // behind "Xem thêm". A picked category in the hidden part opens it.
  const SIDE_SHOWN = 6;
  const moreN = catItems.length - SIDE_SHOWN;
  sideCats.innerHTML = html`${catItems.map((c, i) => html`<button type="button" class="side-cat"${i >= SIDE_SHOWN && html` data-more`} data-cat="${c.id}">${c.label}</button>`)}
    ${moreN > 0 && html`<button type="button" class="side-cats__more" id="side-cats-more" aria-expanded="false" aria-controls="side-cats"></button>`}`;
  const setSideOpen = (open) => {
    if (moreN <= 0) return;
    sideCats.classList.toggle('is-open', open);
    $('#side-cats-more').setAttribute('aria-expanded', String(open));
    $('#side-cats-more').textContent = open ? 'Thu gọn' : `Xem thêm ${moreN} danh mục`;
  };
  setSideOpen(catItems.findIndex((c) => c.id === state.cat) >= SIDE_SHOWN);
  sideCats.addEventListener('click', (e) => { if (e.target.closest('#side-cats-more')) setSideOpen(!sideCats.classList.contains('is-open')); });
  const catButtons = () => $$('[data-cat]', catBox).concat($$('[data-cat]', sideCats));
  const visibleCat = (id) => catButtons().find((b) => b.dataset.cat === id && b.offsetParent);
  // Phones (one swipe row): scroll the picked category into view
  if (state.cat) catBox.scrollLeft = Math.max(0, $(`[data-cat="${state.cat}"]`, catBox).offsetLeft - 16);
  const onCatClick = (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    state.cat = state.cat === b.dataset.cat ? '' : b.dataset.cat;
    state.page = 1;
    paint();
  };
  catBox.addEventListener('click', onCatClick);
  sideCats.addEventListener('click', onCatClick);
  // "Bỏ chọn danh mục" (when the picked category is empty): clear it and focus the cleared item
  $('#list-grid').addEventListener('click', (e) => {
    if (!e.target.closest('#cat-clear')) return;
    const prev = state.cat;
    state.cat = '';
    state.page = 1;
    paint();
    visibleCat(prev)?.focus();
  });

  // Page title and breadcrumb by species / category: "Mua sắm cho chó", "Thức ăn hạt cho chó"
  function paintHead() {
    const cat = cats.find((c) => c.id === state.cat);
    const title = cat ? `${cat.label} cho ${pet.label.toLowerCase()}` : `Mua sắm cho ${pet.label.toLowerCase()}`;
    $('#h-list').textContent = title;
    document.title = `${title} – MyPet Petshop`;
    $('#list-crumb').innerHTML = cat
      ? html`<a href="petshop-list.html?species=${pet.id}">${pet.label}</a> › <span aria-current="page">${cat.label}</span>`
      : html`<span aria-current="page">${pet.label}</span>`;
    catButtons().forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
    // Write species and category to the URL so reload and shared links keep them
    const p = new URLSearchParams({ species: pet.id });
    if (state.cat) p.set('category', state.cat);
    if (state.q) p.set('q', state.q);
    try { history.replaceState(null, '', `?${p}`); } catch (err) { /* some browsers block it on file:// */ }
  }

  // Filter groups start collapsed (<details>); the picked filters show as chips above the products
  $('#filter-groups').innerHTML = html`${LIST_FILTERS.filter((g) => !g.pets || g.pets.includes(pet.id)).map((g) => html`
    <details class="fgroup">
      <summary>${g.title}</summary>
      <div class="fgroup__items">
        ${g.items.map((it) => html`<label class="check check--sm"><input type="checkbox" data-key="${g.key}" value="${it}">${it}</label>`)}
      </div>
    </details>`)}`;

  function matches(p) {
    if (state.q && !productHit(p, state.q)) return false;
    if (state.cat && p.cat !== state.cat) return false;
    if (state.fitOnly && !fitsPet(p)) return false;
    for (const [key, values] of Object.entries(state.checked)) {
      if (!values.length) continue;
      if (key === 'age' && !values.includes(p.age)) return false;
      if (key === 'size' && !values.includes(p.size)) return false;
      if (key === 'deal') {
        if (values.includes('Freeship') && !p.freeship) return false;
        if (values.includes('Đang giảm giá') && !p.sale) return false;
        if (values.includes('Từ 4★ trở lên') && !(p.rate >= 4)) return false;
      }
      if (key === 'need' && !values.includes(p.need)) return false;
    }
    if (state.min !== null && p.price < state.min) return false;
    if (state.max !== null && p.price > state.max) return false;
    return true;
  }

  // Active filters: one removable chip each above the products, and the count on "Bộ lọc"
  function filterChips() {
    const chips = [];
    if (state.fitOnly) chips.push({ label: fitLabel, kind: 'fit' });
    Object.entries(state.checked).forEach(([key, values]) => values.forEach((value) => chips.push({ label: value, kind: 'check', key, value })));
    if (state.min !== null || state.max !== null) chips.push({ label: `Giá ${state.min !== null ? money(state.min) : '0đ'} – ${state.max !== null ? money(state.max) : 'trở lên'}`, kind: 'price' });
    return chips;
  }
  // Undo one chip in the state and in the matching control (the controls may sit in the filter sheet)
  function dropChip(c) {
    if (c.kind === 'fit') { state.fitOnly = false; $('#fit-only').checked = false; }
    if (c.kind === 'check') {
      state.checked[c.key] = state.checked[c.key].filter((v) => v !== c.value);
      const box = $$(`#filter-groups input[data-key="${c.key}"]`).find((i) => i.value === c.value);
      if (box) box.checked = false;
    }
    if (c.kind === 'price') { state.min = null; state.max = null; $('#price-min').value = ''; $('#price-max').value = ''; }
    state.page = 1;
  }
  function clearFilters() {
    state.fitOnly = false; state.checked = {}; state.min = null; state.max = null; state.page = 1;
    $$('#filter-body input[type="checkbox"]').forEach((i) => { i.checked = false; });
    $$('#filter-body input[inputmode="numeric"]').forEach((i) => { i.value = ''; });
  }
  const chipCount = () => filterChips().length;

  // Page numbers, only with more than one page
  function paintPager(pages) {
    $('#pager').hidden = pages < 2;
    $('#pager').innerHTML = html`${Array.from({ length: pages }, (_, i) =>
      html`<button type="button" data-page="${i + 1}"${i + 1 === state.page && html` aria-current="page"`}>${i + 1}</button>`)}`;
  }

  function paint() {
    paintHead();
    const list = source.filter(matches);
    if (SORTS[state.sort]) list.sort(SORTS[state.sort]);
    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    state.page = Math.min(state.page, pages);
    $('#list-count').textContent = `${list.length} sản phẩm`;
    paintPager(list.length ? pages : 0);
    if (list.length) renderGrid($('#list-grid'), list.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE), { fit: true });
    else if (!source.length) {
      $('#list-grid').innerHTML = html`<div class="empty-state"><strong>Sản phẩm cho ${pet.label.toLowerCase()} đang được cập nhật</strong><p class="muted">Trong lúc chờ, bạn có thể xem đồ cho chó.</p><a class="btn btn--outline btn--sm" href="petshop-list.html?species=dog">Xem đồ cho chó</a></div>`;
    } else if (state.cat && !source.some((p) => p.cat === state.cat)) {
      $('#list-grid').innerHTML = html`<div class="empty-state"><strong>Chưa có sản phẩm trong danh mục này</strong><button type="button" class="btn btn--outline btn--sm" id="cat-clear">Bỏ chọn danh mục</button></div>`;
    } else if (state.q) {
      // No match: suggest other species with matching products
      const other = SHOP_PETS.filter((s) => s.id !== pet.id).map((s) => ({ s, n: (LIST_SOURCE[s.id] || []).filter((p) => productHit(p, state.q)).length })).find((x) => x.n);
      $('#list-grid').innerHTML = html`<div class="empty-state"><strong>Không có sản phẩm cho ${pet.label.toLowerCase()} khớp “${state.q}”</strong>
        <p class="muted">Thử từ khóa ngắn hơn${chipCount() ? ' hoặc bỏ bớt bộ lọc' : ''}.</p>
        ${!!other && html`<a class="btn btn--primary btn--sm" href="${listSearchUrl(state.q, other.s.id)}">Xem ${other.n} sản phẩm cho ${other.s.label.toLowerCase()}</a>`}
        <button type="button" class="btn btn--outline btn--sm" data-action="clear-q">Xóa từ khóa</button></div>`;
    } else {
      $('#list-grid').innerHTML = html`<div class="empty-state"><strong>Chưa có sản phẩm phù hợp</strong><p class="muted">Thử bỏ bớt bộ lọc.</p></div>`;
    }

    const chips = filterChips();
    // Every chip is a button that removes its filter. The keyword chip clears the search box and does
    // not count toward the "Bộ lọc" number. "Xóa tất cả" shows from 2 filter chips.
    const qChip = state.q && html`<button type="button" class="fchip fchip--x" data-action="clear-q" aria-label="Xóa từ khóa ${state.q}">Từ khóa: “${state.q}” <span aria-hidden="true">×</span></button>`;
    $('#active-filters').innerHTML = chips.length || qChip
      ? html`<span class="muted">Đang lọc:</span>${qChip}${chips.map((c, i) => html`<button type="button" class="fchip fchip--x" data-chip="${i}" aria-label="Bỏ lọc ${c.label}">${c.label} <span aria-hidden="true">×</span></button>`)}${chips.length > 1 && html`<button type="button" class="text-btn" data-action="clear-filters">Xóa tất cả</button>`}`
      : '';
    $('#filter-count').hidden = !chips.length;   // active filter count, shown on the "Bộ lọc" button
    $('#filter-count').textContent = chips.length;
    $('#filter-done').textContent = `Xem ${list.length} sản phẩm`;
  }
  // Chip click: drop that filter, then focus the chip now in its place (or the "Bộ lọc" button when none is left)
  $('#active-filters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-chip], [data-action="clear-filters"]');
    if (!b) return;
    const i = b.dataset.chip === undefined ? -1 : Number(b.dataset.chip);
    if (i < 0) clearFilters(); else dropChip(filterChips()[i]);
    paint();
    const left = $$('#active-filters [data-chip]');
    (left[Math.min(Math.max(i, 0), left.length - 1)] || $('#filter-toggle')).focus();
  });

  // Phones (≤760): the filter column becomes a "Bộ lọc" button that opens a bottom sheet (<dialog>, so
  // focus stays inside and Esc closes it). The filter body moves into the sheet and back, so every
  // control keeps its listeners. Filters apply at once; "Xem N sản phẩm" closes the sheet.
  // Wide screens keep the column and the button does nothing.
  const narrowList = matchMedia('(max-width: 760px)');
  const sheet = $('#filter-sheet');
  const placeFilters = () => {
    if (!narrowList.matches && sheet.open) sheet.close();
    (narrowList.matches ? $('#filter-sheet-slot') : $('#shop-filter')).append($('#filter-body'));
    $('#filter-toggle').setAttribute('aria-haspopup', narrowList.matches ? 'dialog' : 'false');
    $('#filter-toggle').setAttribute('aria-expanded', String(!narrowList.matches || sheet.open));
  };
  placeFilters();
  narrowList.addEventListener('change', placeFilters);
  $('#filter-toggle').addEventListener('click', () => {
    if (!narrowList.matches) return;
    sheet.showModal();
    $('#filter-toggle').setAttribute('aria-expanded', 'true');
  });
  sheet.addEventListener('close', () => {
    $('#filter-toggle').setAttribute('aria-expanded', String(!narrowList.matches));
    if (narrowList.matches) $('#filter-toggle').focus();
  });
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet || e.target.closest('[data-close]')) sheet.close();
  });
  $('#filter-done').addEventListener('click', () => sheet.close());
  $('#filter-sheet-clear').addEventListener('click', () => { clearFilters(); paint(); });

  // "Hợp với Milo" box hides when Milo is deleted
  if (FIT_PET) $('#fit-only + span strong').textContent = fitLabel;
  else $('#fit-only').closest('.fit-toggle').hidden = true;
  // Changing a filter goes back to page 1
  $('#fit-only').addEventListener('change', (e) => { state.fitOnly = e.target.checked; state.page = 1; paint(); });
  $('#filter-groups').addEventListener('change', (e) => {
    const key = e.target.dataset.key;
    state.checked[key] = $$(`#filter-groups input[data-key="${key}"]:checked`).map((i) => i.value);
    state.page = 1;
    paint();
  });
  $('#filter-clear').addEventListener('click', () => { clearFilters(); paint(); });

  // Price range accepts "100000", "100.000", "100k"; empty = no limit.
  // BACKEND: filter prices in the API once there are many products
  const priceOf = (v) => {
    const t = String(v).trim().toLowerCase().replace(/[.\s,đ₫]/g, '');
    if (!t) return null;
    const m = t.match(/^(\d{1,9})(k?)$/);
    return m ? Number(m[1]) * (m[2] ? 1000 : 1) : NaN;
  };
  $('#price-apply').addEventListener('click', () => {
    const min = priceOf($('#price-min').value);
    const max = priceOf($('#price-max').value);
    if (Number.isNaN(min) || Number.isNaN(max)) { showToast('Giá chỉ gồm chữ số, VD 100.000 hoặc 100k.'); return; }
    if (min !== null && max !== null && min > max) { showToast('Giá "Từ" cần nhỏ hơn hoặc bằng giá "Đến".'); return; }
    state.min = min; state.max = max; state.page = 1;
    paint();
  });

  // The Petshop bar search (#shop-q) filters this list: while typing (250 ms wait), Enter at once.
  // data-live tells shop-bar.js to leave Enter to this page. A species without products keeps the bar's
  // default (go to the search over every species). The header search stays site-wide.
  const qInput = $('#shop-q');
  qInput.value = state.q;
  const setQ = (q) => { q = q.trim().slice(0, SHOP_Q_MAX); if (q === state.q) return; state.q = q; state.page = 1; paint(); };
  let typing;
  if (source.length) {
    $('#shop-search').dataset.live = '1';
    qInput.addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(() => setQ(qInput.value), 250); });
    $('#shop-search').addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(typing); setQ(qInput.value); });
  }
  $('#shop-list').addEventListener('click', (e) => {
    if (!e.target.closest('[data-action="clear-q"]')) return;
    clearTimeout(typing);
    qInput.value = '';
    setQ('');
    qInput.focus();
  });

  // Sort and paging. BACKEND: docs/api.md#shop-orders-and-payments
  const setSort = (key) => {
    $$('#sort-bar .seg__btn').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.sort === key)));
    $('#sort-select').value = key;
    state.sort = key; state.page = 1;
    paint();
  };
  $('#sort-bar').addEventListener('click', (e) => {
    const b = e.target.closest('.seg__btn[data-sort]');
    if (b) setSort(b.dataset.sort);
  });
  $('#sort-select').addEventListener('change', (e) => setSort(e.target.value));
  $('#pager').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-page]');
    if (!b) return;
    state.page = Number(b.dataset.page);
    paint();
    // New page: scroll to the sort bar just above the products (not
    // the page top); CSS scroll-margin leaves room for the header
    $('#sort-wrap').scrollIntoView({ block: 'start', behavior: UIPrefs.scroll() });
  });
  paint();
}

/* 4. Detail */
// product.html?id=<id> → product in PRODUCTS / DOG_FOOD (shop-data.js).
// Unknown id shows the "Không tìm thấy sản phẩm" block.
const pdProduct = $('#product-page') ? shopProduct(Number(new URLSearchParams(location.search).get('id'))) : null;
if ($('#product-page') && !pdProduct) {
  $('#product-page').hidden = true;
  $('#pd-tabs').hidden = true;
  $('#pd-similar').hidden = true;
  $('#pd-missing').hidden = false;
  $('#pd-crumb').insertAdjacentHTML('beforeend', html` › <span aria-current="page">Không tìm thấy</span>`);
  document.title = 'Không tìm thấy sản phẩm – MyPet Petshop';
}
// "Tư vấn qua Zalo" shows only once SITE_CONTACT.zalo (data.js) has a Zalo OA link
if ($('#pd-zalo') && SITE_CONTACT.zalo) {
  $('#pd-zalo').href = SITE_CONTACT.zalo;
  $('#pd-zalo').hidden = false;
}
if (pdProduct) {
  const p = pdProduct;
  const pct = salePct(p);
  document.title = `${p.name} – MyPet Petshop`;
  $('#pd-name').textContent = p.name;
  $('#pd-meta').textContent = p.rate ? `★ ${p.rate.toFixed(1)} · ${p.reviews} đánh giá · Đã bán ${soldText(p.soldN)}`
    : [p.brand && `Nhà cung cấp ${p.brand}`, p.sku && `Mã ${p.sku}`, 'Chưa có đánh giá'].filter(Boolean).join(' · ');
  // Breadcrumb: products of the dog / cat list (DOG_FOOD, CAT_SHOP with cat) link back to their category
  const cat = p.cat && SHOP_CATEGORIES.find((c) => c.id === p.cat);
  const listPet = p.kind === 'cat' ? ['cat', 'mèo'] : ['dog', 'chó'];
  $('#pd-crumb').insertAdjacentHTML('beforeend', html`${!!cat && html` › <a href="petshop-list.html?species=${listPet[0]}&amp;category=${cat.id}">${cat.label} cho ${listPet[1]}</a>`} › <span aria-current="page">${p.name}</span>`);
  $('#pd-price').innerHTML = html`<strong>${money(p.price)}</strong>${pct > 0 && html`<s>${money(p.was)}</s><span class="product-card__off">-${pct}%</span>`}`;
  const shipText = p.freeship ? 'Freeship' : `Phí giao ${money(SHOP_SHIPPING.fee)} (miễn phí từ ${money(SHOP_SHIPPING.freeFrom)})`;
  const specs = (rows) => html`<dl class="pd-specs">${rows.filter(([, v]) => v).map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`)}</dl>`;
  if (p.real) {
    // Real products: description and specs copied from the source page (shop-data.js; p.src kept, not shown)
    $('#p-desc').innerHTML = html`<p>${p.desc}</p>`;
    $('#p-ing').innerHTML = specs([['Mã sản phẩm', p.sku], ...p.specs]);
  } else {
    // Sample products: a table of what the data holds. They have no specs, so the "Thông số" tab is dropped
    // (before the tab code below collects the tabs). DOG_FOOD items have no kind: they are the dog list.
    const kind = p.kind || (DOG_FOOD.includes(p) ? 'dog' : '');
    $('#p-desc').innerHTML = specs([
      ['Danh mục', cat && cat.label],
      ['Dành cho', { dog: 'Chó', cat: 'Mèo', all: 'Chó và mèo' }[kind]],
      ['Độ tuổi', p.age], ['Kích cỡ giống', p.size], ['Nhu cầu đặc biệt', p.need],
      ...(p.options || []).map((g) => [g.label, g.values.join(', ')]),
      ['Vận chuyển', shipText],
      ['Đánh giá', p.rate && `★ ${p.rate.toFixed(1)} · ${p.reviews} đánh giá (số liệu mẫu)`]
    ]);
    $('#t-ing').remove();
    $('#p-ing').remove();
  }
  $('#pd-ship').innerHTML = html`Giao đến <strong>Hà Nội</strong> · ${p.freeship ? html`<strong>Freeship</strong>` : shipText}`;
  $('#pd-fit').hidden = !fitsPet(p);
  if (FIT_PET) $('#pd-fit strong').textContent = `Phù hợp với ${FIT_PET.name}`;

  // Images: with p.img, one large image and no thumbnails. Without, 5
  // coloured boxes with text; clicking a thumbnail swaps the large one.
  $('#main-img').style.background = p.bg;
  if (p.img) { $('#main-img').innerHTML = shopImg(p); $('#thumbs').hidden = true; }
  const IMGS = p.img ? [] : [[p.bg, 'Ảnh chính'], ['#F6EFD9', 'Ảnh mặt sau'], ['#EEF3E6', 'Ảnh cận cảnh'], ['#E6EEF8', 'Ảnh thông số'], ['#FBE7E1', 'Ảnh khi sử dụng']];
  $('#thumbs').innerHTML = html`${IMGS.map(([bg, label], i) =>
    html`<button type="button" class="thumb" data-i="${i}" style="background:${bg}" aria-label="Xem ${label.toLowerCase()}" aria-pressed="${String(i === 0)}"></button>`)}`;
  const showImg = (i) => {
    const [bg, label] = IMGS[i];
    $('#main-img').style.background = bg;
    $('#main-img').textContent = label;
    $$('#thumbs .thumb').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.i) === i)));
  };
  if (IMGS.length) showImg(0);
  $('#thumbs').addEventListener('click', (e) => {
    const t = e.target.closest('.thumb');
    if (t) showImg(Number(t.dataset.i));
  });

  // Options (p.options, for example collar size): pick one per group, none
  // preselected; adding to cart with one missing shows an error. ← → / ↑ ↓ move
  // within a group (radio group style: only the picked button is in the Tab order).
  const groups = p.options || [];
  const chosen = {};
  $('#pd-qty-label').insertAdjacentHTML('beforebegin', html`${groups.map((g, gi) => html`
    <dt id="pd-opt-${gi}">${g.label}</dt>
    <dd class="option-group" role="radiogroup" aria-labelledby="pd-opt-${gi}" data-g="${gi}">
      ${g.values.map((v, vi) => html`<button type="button" class="option" role="radio" aria-checked="false" data-v="${vi}" tabindex="${vi === 0 ? 0 : -1}">${v}</button>`)}
    </dd>`)}`);
  function pick(gi, vi, focus) {
    const box = $(`.option-group[data-g="${gi}"]`);
    chosen[groups[gi].label] = groups[gi].values[vi];
    $$('.option', box).forEach((b) => {
      const on = Number(b.dataset.v) === vi;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    if (groups.every((g) => chosen[g.label])) $('#pd-opt-err').textContent = '';
  }
  $('#pd-rows').addEventListener('click', (e) => {
    const b = e.target.closest('.option');
    if (b) pick(Number(b.closest('[data-g]').dataset.g), Number(b.dataset.v));
  });
  $('#pd-rows').addEventListener('keydown', (e) => {
    const b = e.target.closest('.option');
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!b || !step) return;
    e.preventDefault();
    const gi = Number(b.closest('[data-g]').dataset.g);
    const n = groups[gi].values.length;
    pick(gi, (Number(b.dataset.v) + step + n) % n, true);
  });

  // Quantity: 1–99 (Cart.MAX)
  let qty = 1;
  const paintQty = () => {
    $('#qty').textContent = qty;
    $('#qty-dec').disabled = qty <= 1;
    $('#qty-inc').disabled = qty >= Cart.MAX;
  };
  $('#qty-dec').addEventListener('click', () => { qty = Math.max(1, qty - 1); paintQty(); });
  $('#qty-inc').addEventListener('click', () => { qty = Math.min(Cart.MAX, qty + 1); paintQty(); });
  paintQty();

  // Add to cart (Cart in layout.js). Missing option: show an error and focus that group
  function addToCart() {
    const missing = groups.findIndex((g) => !chosen[g.label]);
    if (missing >= 0) {
      $('#pd-opt-err').textContent = `Vui lòng chọn ${groups[missing].label.toLowerCase()}.`;
      $(`.option-group[data-g="${missing}"] .option`).focus();
      return null;
    }
    const opts = shopOpts(p, chosen);
    const before = Cart.items().find((it) => Cart.line(it) === Cart.line({ id: p.id, opts }));
    if (!Cart.add(p.id, qty, opts)) { showToast('Không lưu được giỏ hàng: trình duyệt đang chặn hoặc đã đầy bộ nhớ.'); return null; }
    return { capped: !!before && before.qty + qty > Cart.MAX };
  }
  $('#add-cart').addEventListener('click', () => {
    const r = addToCart();
    if (r) showToast(r.capped ? `Mỗi sản phẩm tối đa ${Cart.MAX} trong giỏ. Giỏ đang có ${Cart.MAX}.` : `Đã thêm ${qty} sản phẩm vào giỏ hàng.`);
  });
  // Buy now: add to cart, then go to checkout (logged out: login first, then back to checkout)
  $('#buy-now').addEventListener('click', () => {
    if (addToCart()) location.assign(Account.loggedIn() ? 'checkout.html' : loginUrl('checkout.html'));
  });

  // Description / ingredients / reviews / Q&A tabs (arrow keys work)
  const tabs = $$('#product-tabs [role="tab"]');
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

  // Similar: real cat products show other real cat products; the rest as before
  const similar = p.real ? CAT_SHOP.filter((x) => x.id !== p.id) : PRODUCTS.filter((x) => x.id !== p.id && x.kind !== 'cat');
  renderGrid($('#similar-list'), similar.slice(0, 6));
  if (p.real) $('#pd-similar .link-strong').href = 'petshop-list.html?species=cat';
}
