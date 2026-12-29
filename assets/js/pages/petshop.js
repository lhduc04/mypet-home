/* =========================================================
   MYPET PETSHOP – TƯƠNG TÁC (dùng cho 3 trang)
   petshop.html (trang chủ Petshop) · petshop-list.html (danh sách) · product.html?id=… (chi tiết)
   Mỗi phần chỉ chạy khi trang có phần tử tương ứng.
   1. Thẻ sản phẩm dùng chung   3. Trang danh sách
   2. Trang chủ Petshop         4. Trang chi tiết
   ========================================================= */

/* ---------- 1. THẺ SẢN PHẨM DÙNG CHUNG ---------- */
// Cờ fit (shop-data.js) là dữ liệu mẫu chọn cho Milo (chó Golden trưởng thành). Chưa đăng nhập, hoặc Milo đã xóa hồ sơ
// (PetsDeleted ở data.js) → ẩn mọi phần "Hợp với Milo". Tên lấy từ hồ sơ vì chủ nuôi có thể đã đổi tên bé.
// BACKEND: gợi ý theo bé đang chọn.
const FIT_PET = Account.loggedIn() ? accountPet('milo') : null;
const fitsPet = (p) => !!FIT_PET && !!p.fit;
const fitLabel = FIT_PET ? `Hợp với ${FIT_PET.name}` : '';

// Giá là giá mẫu (shop-data.js) → nhãn "Giá mẫu" ở góc ảnh để hàng nhãn không dài thêm. Sản phẩm thật (p.real, CAT_SHOP) không có nhãn này,
// và chưa có đánh giá → dòng cuối hiện tên nhà cung cấp thay cho ★ / Đã bán.
// Giá cũ luôn chiếm 1 dòng (trống nếu không giảm) → giá các thẻ cùng hàng thẳng nhau.
// sold: false → bỏ "Đã bán" ở dòng cuối (Flash sale đã có thanh "đã bán" ngay dưới thẻ)
function productCard(p, { sold = true } = {}) {
  const pct = salePct(p);
  return `
    <a class="product-card" href="product.html?id=${p.id}">
      <span class="product-card__img ph" style="background:${p.bg}">
        ${shopImg(p) || 'Ảnh sản phẩm'}
        ${pct ? `<span class="product-card__sale">-${pct}%</span>` : ''}
        ${p.real ? '' : '<span class="ptag ptag--sample product-card__sample">Giá mẫu</span>'}
      </span>
      <span class="product-card__body">
        <span class="product-card__name">${esc(p.name)}</span>
        <span class="product-card__tags">
          ${p.freeship ? '<span class="ptag ptag--line">Freeship</span>' : ''}
          ${fitsPet(p) ? `<span class="ptag ptag--mint">${esc(fitLabel)}</span>` : ''}
        </span>
        <span class="product-card__price">${money(p.price)}${pct ? `<s>${money(p.was)}</s>` : '<s class="product-card__nowas" aria-hidden="true">&nbsp;</s>'}</span>
        <span class="product-card__meta">${p.rate ? `★ ${p.rate.toFixed(1)}${sold ? ` · Đã bán ${soldText(p.soldN)}` : ''}` : esc(p.brand || '')}</span>
      </span>
    </a>`;
}
const renderGrid = (el, list) => { el.innerHTML = list.map((p) => productCard(p)).join(''); };

// Sản phẩm của từng loài ở trang danh sách: Chó = mẫu (DOG_FOOD), Mèo = sản phẩm thật (CAT_SHOP), loài khác chưa có
const LIST_SOURCE = { cho: DOG_FOOD, meo: CAT_SHOP };
// Tìm theo tên sản phẩm (kèm hãng): không cần dấu, đủ mọi từ đã gõ. BACKEND: GET /api/products?q=
const SHOP_Q_MAX = 80;
function productHit(p, q) {
  const text = foldText(`${p.name} ${p.brand || ''}`);
  return foldText(q).split(/\s+/).filter(Boolean).every((w) => text.includes(w));
}
const listSearchUrl = (q, loai) => `petshop-list.html?${new URLSearchParams(loai ? { loai, q } : { q })}`;

/* ---------- 2. TRANG CHỦ PETSHOP ---------- */
if ($('#shop-home')) {
  // Flash sale: 6 sản phẩm đang giảm giá. FLASH_TOP = xếp theo % giảm, dùng cho slide Flash sale ở banner
  const FLASH = PRODUCTS.filter((p) => p.sale).slice(0, 6);
  const FLASH_TOP = [...FLASH].sort((a, b) => salePct(b) - salePct(a));
  // Đồng hồ đếm ngược: mọi ô <b data-fs="h|m|s"> (mục Flash sale, slide banner)
  let left = 2 * 3600 + 14 * 60 + 9;   // thời gian còn lại (giây) – bản thật lấy từ backend
  const pad = (n) => String(n).padStart(2, '0');
  function paintClock() {
    const t = { h: Math.floor(left / 3600), m: Math.floor((left % 3600) / 60), s: left % 60 };
    $$('[data-fs]').forEach((b) => { b.textContent = pad(t[b.dataset.fs]); });
  }
  const clockHtml = '<b data-fs="h">00</b>:<b data-fs="m">00</b>:<b data-fs="s">00</b>';

  // Slide đầu của banner là Flash sale: % giảm cao nhất, đồng hồ, 3 sản phẩm giảm nhiều nhất; nút → mục Flash sale bên dưới
  const FLASH_SLIDE = { flash: true, bg: '#B42318', eyebrow: 'FLASH SALE', title: `Giảm đến ${salePct(FLASH_TOP[0])}% hôm nay`, cta: 'Săn deal ngay' };
  $('#shop-banner-deals').innerHTML = FLASH_TOP.slice(0, 3).map((p) => `
    <a class="banner-deal" href="product.html?id=${p.id}" aria-label="${esc(p.name)}, ${money(p.price)}, giảm ${salePct(p)}%">
      <span class="banner-deal__img ph" style="background:${p.bg}">${shopImg(p)}<span class="product-card__sale">-${salePct(p)}%</span></span>
      <span class="banner-deal__price">${money(p.price)}</span>
    </a>`).join('');

  // Banner: bấm gạch để đổi
  let banner = 0;
  const bannerEl = $('#shop-banner');
  const slides = [FLASH_SLIDE, ...SHOP_BANNERS];
  function paintBanner() {
    const b = slides[banner];
    bannerEl.style.background = b.bg;
    bannerEl.classList.toggle('is-flash', !!b.flash);
    $('#shop-banner-deals').hidden = !b.flash;
    $('#shop-banner-eyebrow').textContent = b.eyebrow;
    $('#shop-banner-title').textContent = b.title;
    if (b.flash) $('#shop-banner-desc').innerHTML = `Kết thúc sau <span class="clock clock--light">${clockHtml}</span>`;
    else $('#shop-banner-desc').textContent = b.desc;
    $('#shop-banner-cta').textContent = b.cta;
    $('#shop-banner-img').innerHTML = b.img ? shopImg(b) : 'Ảnh sản phẩm';
    $('#shop-banner-cta').setAttribute('href', b.flash ? '#h-flash' : 'petshop-list.html');
    $$('.shop-banner__dot').forEach((d, i) => d.setAttribute('aria-current', String(i === banner)));
    paintClock();
  }
  $('#shop-banner-dots').innerHTML = slides.map((b, i) =>
    `<button type="button" class="shop-banner__dot" data-i="${i}" aria-label="Banner ${i + 1}/${slides.length}"><span></span></button>`).join('');
  $('#shop-banner-dots').addEventListener('click', (e) => {
    const d = e.target.closest('.shop-banner__dot');
    if (d) { banner = Number(d.dataset.i); paintBanner(); }
  });
  // Màn hình ≤1024px: banner cao theo nội dung, slide Flash sale (thêm 3 sản phẩm) cao hơn các slide khác → đổi slide
  // làm cả trang nhảy. Đo từng slide, lấy slide cao nhất làm min-height. Máy tính: banner đã cao cố định (màn hình đầu).
  // Đo lại khi đổi cỡ khung / cỡ chữ (ResizeObserver; đặt lại đúng giá trị cũ thì không gọi lại nữa).
  const narrow = matchMedia('(max-width: 1024px)');
  function fitBannerHeight() {
    bannerEl.style.minHeight = '';
    if (!narrow.matches) return;
    const cur = banner;
    let max = 0;
    slides.forEach((s, i) => { banner = i; paintBanner(); max = Math.max(max, bannerEl.offsetHeight); });
    banner = cur;
    paintBanner();
    bannerEl.style.minHeight = `${max}px`;
  }
  let fitWidth = 0;
  new ResizeObserver(() => {
    const w = bannerEl.clientWidth;
    if (w !== fitWidth) { fitWidth = w; fitBannerHeight(); }
  }).observe(bannerEl);
  document.fonts?.ready.then(fitBannerHeight);

  // Mua theo thú cưng: hàng ô tròn ảnh to trượt ngang (circleRail() trong layout.js, dùng chung với Kiến thức).
  // Bấm 1 loài → trang danh sách của loài đó, có thanh Danh mục để chọn tiếp
  circleRail($('#shop-pets'), SHOP_PETS.map((p) => ({ ...p, href: `petshop-list.html?loai=${p.id}` })), { labelledby: 'h-pets' });

  // Mục Flash sale đầy đủ: đồng hồ + 6 thẻ + thanh "đã bán"
  $('#flash-list').innerHTML = FLASH.map((p) => `
    <div class="flash-item">
      ${productCard(p, { sold: false })}
      <div class="sold-bar"><span style="width:${p.sold}%"></span><em>Đã bán ${soldText(p.soldN)}</em></div>
    </div>`).join('');
  paintBanner();
  setInterval(() => { if (left > 0) { left -= 1; paintClock(); } }, 1000);

  // Banner nhỏ Freeship: mức miễn phí giao hàng lấy từ SHOP_SHIPPING (cùng số với giỏ hàng, trang sản phẩm)
  $('#freeship-from').textContent = money(SHOP_SHIPPING.freeFrom);

  // Gợi ý cho Milo (ẩn cả mục khi chưa đăng nhập / Milo đã xóa hồ sơ) + thương hiệu.
  // 6 sản phẩm, lưới .product-grid--row chỉ hiện đủ 1 hàng theo số cột (petshop.css).
  // Không loại sản phẩm đã có ở Flash sale: dữ liệu mẫu chỉ có 12 sản phẩm. BACKEND: gợi ý không trùng các mục phía trên.
  if (FIT_PET) {
    $('#h-milo').textContent = `Gợi ý cho ${FIT_PET.name}`;
    $('#milo-basis').textContent = `Dựa trên hồ sơ: ${[FIT_PET.speciesLabel && FIT_PET.speciesLabel.toLowerCase(), FIT_PET.breed, FIT_PET.age].filter(Boolean).join(' · ')}`;
    renderGrid($('#milo-list'), PRODUCTS.filter(fitsPet).slice(0, 6));
  } else $('#milo-list').closest('section').hidden = true;
  $('#brand-list').innerHTML = SHOP_BRANDS.map((b) =>
    `<a class="brand-tile" href="petshop-list.html"><strong>${esc(b.name)}</strong><span>${esc(b.note || '')}</span></a>`).join('');
  $('#brand-list').closest('section').hidden = !SHOP_BRANDS.length;

  // Gợi ý hôm nay: tab + xem thêm
  const TABS = [['Tất cả', null], ['Cho chó', 'cho'], ['Cho mèo', 'meo'], ...(FIT_PET ? [[fitLabel, 'fit']] : [])];
  let tab = 0;
  let shown = 12;
  $('#feed-tabs').innerHTML = TABS.map(([label], i) =>
    `<button type="button" role="tab" class="seg__btn" data-i="${i}" aria-selected="${i === 0}">${esc(label)}</button>`).join('');
  // Ô "Tìm sản phẩm" (khối Mua theo thú cưng) và Enter ở ô tìm trên header: sang trang danh sách với ?q=
  const goSearch = (q) => { q = q.trim().slice(0, SHOP_Q_MAX); if (q) location.href = listSearchUrl(q); };
  $('#shop-search').addEventListener('submit', (e) => {
    e.preventDefault();
    if ($('#shop-q').value.trim()) goSearch($('#shop-q').value); else $('#shop-q').focus();
  });
  SiteSearch.onSearch = goSearch;

  function paintFeed() {
    const key = TABS[tab][1];
    const pool = PRODUCTS.concat(CAT_SHOP).filter((p) => !key || (key === 'fit' ? fitsPet(p) : p.kind === key || p.kind === 'all'));
    let list = [];
    while (list.length < shown && pool.length) list = list.concat(pool);   // dữ liệu mẫu ít nên lặp lại
    renderGrid($('#feed-list'), list.slice(0, shown));
    $$('#feed-tabs .seg__btn').forEach((b, i) => b.setAttribute('aria-selected', String(i === tab)));
  }
  $('#feed-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.seg__btn');
    if (b) { tab = Number(b.dataset.i); shown = 12; paintFeed(); }
  });
  $('#feed-more').addEventListener('click', () => { shown += 6; paintFeed(); });
  paintFeed();
}

/* ---------- 3. TRANG DANH SÁCH ---------- */
if ($('#shop-list')) {
  // Loài + danh mục đọc từ link, VD ?loai=cho&danh-muc=hat (không ghi loài → Chó; giá trị lạ thì bỏ qua)
  const qs = new URLSearchParams(location.search);
  // ?q= từ ô tìm ở trang chủ Petshop không ghi loài → chọn loài đầu tiên có sản phẩm khớp
  const q0 = (qs.get('q') || '').trim().slice(0, SHOP_Q_MAX);
  const pet = SHOP_PETS.find((p) => p.id === qs.get('loai'))
    || (q0 && SHOP_PETS.find((s) => (LIST_SOURCE[s.id] || []).some((p) => productHit(p, q0))))
    || SHOP_PETS[0];
  const cats = SHOP_CATEGORIES.filter((c) => !c.pets || c.pets.includes(pet.id));   // danh mục của loài này
  // Loài chưa có sản phẩm (LIST_SOURCE): ẩn bộ lọc, ô tìm, sắp xếp, phân trang và báo chưa có sản phẩm
  const source = LIST_SOURCE[pet.id] || [];
  const state = { q: q0, fitOnly: false, checked: {}, sort: 'pho-bien', page: 1, min: null, max: null, cat: cats.some((c) => c.id === qs.get('danh-muc')) ? qs.get('danh-muc') : '' };
  const PAGE_SIZE = 8;
  // Sắp xếp (nút data-sort ở thanh "Sắp xếp theo"). Phổ biến = thứ tự gốc của dữ liệu; Mới nhất = id lớn trước
  const SORTS = {
    'pho-bien': null,
    'moi-nhat': (a, b) => b.id - a.id,
    'ban-chay': (a, b) => (b.soldN || 0) - (a.soldN || 0),   // sản phẩm thật chưa có số đã bán → xếp sau
    'gia-tang': (a, b) => a.price - b.price,
    'gia-giam': (a, b) => b.price - a.price
  };
  if (!source.length) {
    $('#shop-filter').hidden = true;
    $('#shop-list').classList.add('list-layout--full');
    $('#sort-wrap').hidden = true;
    $('#list-search').hidden = true;
  }
  layoutToggle($('#list-view'), $('#list-grid'), 'petshop');   // nút Lưới / Hàng dọc ở thanh Sắp xếp (layout.js)

  // Thanh Danh mục: "Tất cả" + từng danh mục. Bấm để lọc, bấm lại danh mục đang chọn (hoặc "Tất cả") để bỏ
  // Vẽ 2 nơi: hàng nút #list-cats (điện thoại) và danh sách #side-cats trong cột Bộ lọc (màn rộng); CSS ẩn nơi còn lại
  const catBox = $('#list-cats');
  const sideCats = $('#side-cats');
  const catItems = [{ id: '', label: 'Tất cả' }, ...cats];
  catBox.hidden = !source.length;
  catBox.innerHTML = catItems.map((c) => `<button type="button" class="cat-chip" data-cat="${c.id}">${esc(c.label)}</button>`).join('');
  // Cột lọc: hiện 6 dòng đầu ("Tất cả" + 5 danh mục), còn lại sau nút "Xem thêm". Danh mục chọn sẵn ở phần ẩn → mở sẵn
  const SIDE_SHOWN = 6;
  const moreN = catItems.length - SIDE_SHOWN;
  sideCats.innerHTML = catItems.map((c, i) => `<button type="button" class="side-cat"${i >= SIDE_SHOWN ? ' data-more' : ''} data-cat="${c.id}">${esc(c.label)}</button>`).join('')
    + (moreN > 0 ? `<button type="button" class="side-cats__more" id="side-cats-more" aria-expanded="false" aria-controls="side-cats"></button>` : '');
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
  // Điện thoại (1 hàng vuốt ngang): danh mục chọn sẵn từ link nằm trong khung nhìn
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
  // Nút "Bỏ chọn danh mục" (khi danh mục đang chọn không có sản phẩm): bỏ lọc, đưa con trỏ về ô vừa bỏ
  $('#list-grid').addEventListener('click', (e) => {
    if (!e.target.closest('#cat-clear')) return;
    const prev = state.cat;
    state.cat = '';
    state.page = 1;
    paint();
    visibleCat(prev)?.focus();
  });

  // Tên trang + đường dẫn theo loài / danh mục: "Mua sắm cho chó", "Thức ăn hạt cho chó"
  function paintHead() {
    const cat = cats.find((c) => c.id === state.cat);
    const title = cat ? `${cat.label} cho ${pet.label.toLowerCase()}` : `Mua sắm cho ${pet.label.toLowerCase()}`;
    $('#h-list').textContent = title;
    document.title = `${title} – MyPet Petshop`;
    $('#list-crumb').innerHTML = cat
      ? `<a href="petshop-list.html?loai=${pet.id}">${esc(pet.label)}</a> › <span aria-current="page">${esc(cat.label)}</span>`
      : `<span aria-current="page">${esc(pet.label)}</span>`;
    catButtons().forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
    // Ghi loài + danh mục lên link: tải lại trang hoặc gửi link vẫn giữ đúng
    const p = new URLSearchParams({ loai: pet.id });
    if (state.cat) p.set('danh-muc', state.cat);
    if (state.q) p.set('q', state.q);
    try { history.replaceState(null, '', `?${p}`); } catch (err) { /* mở bằng file:// có trình duyệt chặn: bỏ qua */ }
  }

  // Bộ lọc bên trái (nhóm thu gọn được bằng <details>)
  $('#filter-groups').innerHTML = LIST_FILTERS.filter((g) => !g.pets || g.pets.includes(pet.id)).map((g) => `
    <details class="fgroup" ${g.open ? 'open' : ''}>
      <summary>${esc(g.title)}</summary>
      <div class="fgroup__items">
        ${g.items.map((it) => `<label class="check check--sm"><input type="checkbox" data-key="${g.key}" value="${esc(it)}">${esc(it)}</label>`).join('')}
      </div>
    </details>`).join('');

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

  // Bộ lọc đang bật ở cột trái (chip "Đang lọc:" + số trên nút "Bộ lọc")
  function filterChips() {
    const chips = [];
    if (state.fitOnly) chips.push(fitLabel);
    Object.values(state.checked).forEach((v) => chips.push(...v));
    if (state.min !== null || state.max !== null) chips.push(`Giá ${state.min !== null ? money(state.min) : '0đ'} – ${state.max !== null ? money(state.max) : 'trở lên'}`);
    return chips;
  }
  const chipCount = () => filterChips().length;

  // Dãy số trang: chỉ hiện khi nhiều hơn 1 trang
  function paintPager(pages) {
    $('#pager').hidden = pages < 2;
    $('#pager').innerHTML = Array.from({ length: pages }, (_, i) =>
      `<button type="button" data-page="${i + 1}"${i + 1 === state.page ? ' aria-current="page"' : ''}>${i + 1}</button>`).join('');
  }

  function paint() {
    paintHead();
    const list = source.filter(matches);
    if (SORTS[state.sort]) list.sort(SORTS[state.sort]);
    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    state.page = Math.min(state.page, pages);
    $('#list-count').textContent = `${list.length} sản phẩm`;
    paintPager(list.length ? pages : 0);
    if (list.length) renderGrid($('#list-grid'), list.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE));
    else if (!source.length) {
      $('#list-grid').innerHTML = `<div class="empty-state"><strong>Sản phẩm cho ${esc(pet.label.toLowerCase())} đang được cập nhật</strong><p class="muted">Trong lúc chờ, bạn có thể xem đồ cho chó.</p><a class="btn btn--outline btn--sm" href="petshop-list.html?loai=cho">Xem đồ cho chó</a></div>`;
    } else if (state.cat && !source.some((p) => p.cat === state.cat)) {
      $('#list-grid').innerHTML = '<div class="empty-state"><strong>Chưa có sản phẩm trong danh mục này</strong><button type="button" class="btn btn--outline btn--sm" id="cat-clear">Bỏ chọn danh mục</button></div>';
    } else if (state.q) {
      // Không khớp: gợi ý loài khác có sản phẩm khớp từ khóa
      const other = SHOP_PETS.filter((s) => s.id !== pet.id).map((s) => ({ s, n: (LIST_SOURCE[s.id] || []).filter((p) => productHit(p, state.q)).length })).find((x) => x.n);
      $('#list-grid').innerHTML = `<div class="empty-state"><strong>Không có sản phẩm cho ${esc(pet.label.toLowerCase())} khớp “${esc(state.q)}”</strong>
        <p class="muted">Thử từ khóa ngắn hơn${chipCount() ? ' hoặc bỏ bớt bộ lọc' : ''}.</p>
        ${other ? `<a class="btn btn--primary btn--sm" href="${esc(listSearchUrl(state.q, other.s.id))}">Xem ${other.n} sản phẩm cho ${esc(other.s.label.toLowerCase())}</a>` : ''}
        <button type="button" class="btn btn--outline btn--sm" data-action="clear-q">Xóa từ khóa</button></div>`;
    } else {
      $('#list-grid').innerHTML = '<div class="empty-state"><strong>Chưa có sản phẩm phù hợp</strong><p class="muted">Thử bỏ bớt bộ lọc.</p></div>';
    }

    const chips = filterChips();
    // Từ khóa là 1 nút (bấm để bỏ), không tính vào số trên nút "Bộ lọc"
    const qChip = state.q ? `<button type="button" class="fchip fchip--q" data-action="clear-q" aria-label="Xóa từ khóa ${esc(state.q)}">Từ khóa: “${esc(state.q)}” ×</button>` : '';
    $('#active-filters').innerHTML = chips.length || qChip
      ? '<span class="muted">Đang lọc:</span>' + qChip + chips.map((c) => `<span class="fchip">${esc(c)}</span>`).join('')
      : '';
    $('#filter-count').hidden = !chips.length;   // số bộ lọc đang bật, hiện cả khi bảng lọc đang thu gọn
    $('#filter-count').textContent = chips.length;
  }

  // Màn hẹp ≤760: bảng lọc nằm trên danh sách → thu gọn sẵn, bấm "Bộ lọc" để mở / đóng.
  // Màn rộng: cột trái luôn mở (CSS bỏ qua .is-collapsed, nút không làm gì).
  const filterBox = $('#shop-filter');
  const narrowList = matchMedia('(max-width: 760px)');
  const setFilterOpen = (open) => {
    filterBox.classList.toggle('is-collapsed', !open);
    $('#filter-toggle').setAttribute('aria-expanded', String(open || !narrowList.matches));
  };
  setFilterOpen(!narrowList.matches);
  narrowList.addEventListener('change', () => setFilterOpen(!narrowList.matches));
  $('#filter-toggle').addEventListener('click', () => {
    if (narrowList.matches) setFilterOpen(filterBox.classList.contains('is-collapsed'));
  });

  // Ô "Hợp với Milo": ẩn khi Milo đã xóa hồ sơ
  if (FIT_PET) $('#fit-only + span strong').textContent = fitLabel;
  else $('#fit-only').closest('.fit-toggle').hidden = true;
  // Đổi bộ lọc → về trang 1
  $('#fit-only').addEventListener('change', (e) => { state.fitOnly = e.target.checked; state.page = 1; paint(); });
  $('#filter-groups').addEventListener('change', (e) => {
    const key = e.target.dataset.key;
    state.checked[key] = $$(`#filter-groups input[data-key="${key}"]:checked`).map((i) => i.value);
    state.page = 1;
    paint();
  });
  $('#filter-clear').addEventListener('click', () => {
    state.fitOnly = false; state.checked = {}; state.min = null; state.max = null; state.page = 1;
    $$('#shop-filter input[type="checkbox"]').forEach((i) => { i.checked = false; });
    $$('#shop-filter input[inputmode="numeric"]').forEach((i) => { i.value = ''; });
    paint();
  });

  // Khoảng giá: nhận "100000", "100.000", "100k"; ô trống = không giới hạn. BACKEND: lọc giá ở API khi có nhiều sản phẩm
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

  // Ô "Tìm sản phẩm": lọc ngay khi gõ (chờ 250 ms), Enter lọc luôn. Enter ở ô tìm trên header cũng lọc danh sách này
  const qInput = $('#list-q');
  qInput.maxLength = SHOP_Q_MAX;
  qInput.value = state.q;
  const setQ = (q) => { q = q.trim().slice(0, SHOP_Q_MAX); if (q === state.q) return; state.q = q; state.page = 1; paint(); };
  let typing;
  qInput.addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(() => setQ(qInput.value), 250); });
  $('#list-search').addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(typing); setQ(qInput.value); });
  $('#shop-list').addEventListener('click', (e) => {
    if (!e.target.closest('[data-action="clear-q"]')) return;
    clearTimeout(typing);
    qInput.value = '';
    setQ('');
    qInput.focus();
  });
  SiteSearch.onSearch = (q) => {
    qInput.value = q.trim().slice(0, SHOP_Q_MAX);
    setQ(q);
    $('#sort-wrap').scrollIntoView({ block: 'start', behavior: UIPrefs.scroll() });
  };

  // Sắp xếp + phân trang. BACKEND: gọi API với ?sap-xep=&trang= khi có nhiều sản phẩm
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
    // Trang mới: cuộn về thanh "Sắp xếp theo" ngay trên ảnh sản phẩm (không lên tận đầu trang); CSS scroll-margin chừa chỗ cho header
    $('#sort-wrap').scrollIntoView({ block: 'start', behavior: UIPrefs.scroll() });
  });
  paint();
}

/* ---------- 4. TRANG CHI TIẾT ---------- */
// product.html?id=<id> → sản phẩm trong PRODUCTS / DOG_FOOD (shop-data.js). Không có id đó → khối "Không tìm thấy sản phẩm"
const pdProduct = $('#product-page') ? shopProduct(Number(new URLSearchParams(location.search).get('id'))) : null;
if ($('#product-page') && !pdProduct) {
  $('#product-page').hidden = true;
  $('#pd-tabs').hidden = true;
  $('#pd-similar').hidden = true;
  $('#pd-missing').hidden = false;
  $('#pd-crumb').insertAdjacentHTML('beforeend', ' › <span aria-current="page">Không tìm thấy</span>');
  document.title = 'Không tìm thấy sản phẩm – MyPet Petshop';
}
// Nút "Tư vấn qua Zalo": chỉ hiện khi SITE_CONTACT.zalo (data.js) đã có link Zalo OA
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
  // Đường dẫn: sản phẩm của trang danh sách Chó / Mèo (DOG_FOOD, CAT_SHOP có cat) → link về đúng danh mục
  const cat = p.cat && SHOP_CATEGORIES.find((c) => c.id === p.cat);
  const listPet = p.kind === 'meo' ? ['meo', 'mèo'] : ['cho', 'chó'];
  $('#pd-crumb').insertAdjacentHTML('beforeend', `${cat ? ` › <a href="petshop-list.html?loai=${listPet[0]}&amp;danh-muc=${cat.id}">${esc(cat.label)} cho ${listPet[1]}</a>` : ''} › <span aria-current="page">${esc(p.name)}</span>`);
  $('#pd-price').innerHTML = `<strong>${money(p.price)}</strong>${pct ? `<s>${money(p.was)}</s><span class="ptag ptag--orange">-${pct}%</span>` : ''}${p.real ? '' : '<span class="tag tag--sample">Giá mẫu</span>'}`;
  // Sản phẩm thật: mô tả + thông số chép từ trang nguồn (shop-data.js) thay cho chữ giữ chỗ trong product.html
  if (p.real) {
    $('#p-desc').innerHTML = `<p>${esc(p.desc)}</p><p class="muted">Nguồn: <a href="${esc(p.src)}" target="_blank" rel="noopener">trang sản phẩm trên mypet.com.vn</a></p>`;
    $('#p-ing').innerHTML = `<dl class="pd-specs">${[['Mã sản phẩm', p.sku], ...p.specs].map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
  }
  $('#pd-ship').innerHTML = p.freeship
    ? 'Giao đến <strong>Hà Nội</strong> · <strong>Freeship</strong>'
    : `Giao đến <strong>Hà Nội</strong> · Phí mẫu ${money(SHOP_SHIPPING.fee)} (miễn phí từ ${money(SHOP_SHIPPING.freeFrom)})`;
  $('#pd-fit').hidden = !fitsPet(p);
  if (FIT_PET) $('#pd-fit strong').textContent = `Phù hợp với ${FIT_PET.name}`;

  // Ảnh: có ảnh minh họa (p.img) → 1 ảnh lớn, ẩn dãy ảnh nhỏ. Chưa có → 5 ô màu + chữ, bấm ảnh nhỏ để đổi ảnh lớn
  $('#main-img').style.background = p.bg;
  if (p.img) { $('#main-img').innerHTML = shopImg(p); $('#thumbs').hidden = true; }
  const IMGS = p.img ? [] : [[p.bg, 'Ảnh chính'], ['#F6EFD9', 'Ảnh mặt sau'], ['#EEF3E6', 'Ảnh cận cảnh'], ['#E6EEF8', 'Ảnh thông số'], ['#FBE7E1', 'Ảnh khi sử dụng']];
  $('#thumbs').innerHTML = IMGS.map(([bg, label], i) =>
    `<button type="button" class="thumb" data-i="${i}" style="background:${bg}" aria-label="Xem ${label.toLowerCase()}" aria-pressed="${i === 0}"></button>`).join('');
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

  // Phân loại (p.options, VD cỡ vòng cổ): mỗi nhóm chọn 1, chưa chọn sẵn → bấm Thêm vào giỏ khi thiếu thì báo lỗi.
  // Phím ← → / ↑ ↓ đổi lựa chọn trong nhóm (kiểu nhóm radio: chỉ nút đang chọn nằm trong thứ tự Tab)
  const groups = p.options || [];
  const chosen = {};
  $('#pd-qty-label').insertAdjacentHTML('beforebegin', groups.map((g, gi) => `
    <dt id="pd-opt-${gi}">${esc(g.label)}</dt>
    <dd class="option-group" role="radiogroup" aria-labelledby="pd-opt-${gi}" data-g="${gi}">
      ${g.values.map((v, vi) => `<button type="button" class="option" role="radio" aria-checked="false" data-v="${vi}" tabindex="${vi === 0 ? 0 : -1}">${esc(v)}</button>`).join('')}
    </dd>`).join(''));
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

  // Số lượng: 1–99 (Cart.MAX)
  let qty = 1;
  const paintQty = () => {
    $('#qty').textContent = qty;
    $('#qty-dec').disabled = qty <= 1;
    $('#qty-inc').disabled = qty >= Cart.MAX;
  };
  $('#qty-dec').addEventListener('click', () => { qty = Math.max(1, qty - 1); paintQty(); });
  $('#qty-inc').addEventListener('click', () => { qty = Math.min(Cart.MAX, qty + 1); paintQty(); });
  paintQty();

  // Thêm vào giỏ (Cart trong layout.js). Thiếu phân loại → báo lỗi, đưa con trỏ tới nhóm còn thiếu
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
  // Mua ngay: thêm vào giỏ rồi sang trang thanh toán (chưa đăng nhập → Đăng nhập trước, xong quay lại thanh toán)
  $('#buy-now').addEventListener('click', () => {
    if (addToCart()) location.assign(Account.loggedIn() ? 'checkout.html' : loginUrl('checkout.html'));
  });

  // Tab mô tả / thành phần / đánh giá / hỏi đáp (dùng được bằng phím mũi tên)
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

  // Tương tự: sản phẩm mèo thật → các sản phẩm mèo thật khác; còn lại giữ như cũ
  const similar = p.real ? CAT_SHOP.filter((x) => x.id !== p.id) : PRODUCTS.filter((x) => x.id !== p.id && x.kind !== 'meo');
  renderGrid($('#similar-list'), similar.slice(0, 6));
  if (p.real) $('#pd-similar .link-strong').href = 'petshop-list.html?loai=meo';
}
