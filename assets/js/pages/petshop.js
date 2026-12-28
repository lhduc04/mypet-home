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

// Giá là giá mẫu (shop-data.js) → nhãn "Giá mẫu" trên mọi thẻ.
// sold: false → bỏ "Đã bán" ở dòng cuối (Flash sale đã có thanh "đã bán" ngay dưới thẻ)
function productCard(p, { sold = true } = {}) {
  const pct = salePct(p);
  return `
    <a class="product-card" href="product.html?id=${p.id}">
      <span class="product-card__img ph" style="background:${p.bg}">
        Ảnh sản phẩm
        ${pct ? `<span class="product-card__sale">-${pct}%</span>` : ''}
      </span>
      <span class="product-card__body">
        <span class="product-card__name">${esc(p.name)}</span>
        <span class="product-card__tags">
          ${p.freeship ? '<span class="ptag ptag--line">Freeship</span>' : ''}
          ${fitsPet(p) ? `<span class="ptag ptag--mint">${esc(fitLabel)}</span>` : ''}
          <span class="ptag ptag--sample">Giá mẫu</span>
        </span>
        <span class="product-card__price">${shopMoney(p.price)} ${pct ? `<s>${shopMoney(p.was)}</s>` : ''}</span>
        <span class="product-card__meta">★ [Điểm]${sold ? ' · Đã bán [N]' : ''}</span>
      </span>
    </a>`;
}
const renderGrid = (el, list) => { el.innerHTML = list.map((p) => productCard(p)).join(''); };

/* ---------- 2. TRANG CHỦ PETSHOP ---------- */
if ($('#shop-home')) {
  // Flash sale: 6 sản phẩm đang giảm giá. FLASH_TOP = xếp theo % giảm, dùng cho thẻ / slide ở màn hình đầu
  const FLASH = PRODUCTS.filter((p) => p.sale).slice(0, 6);
  const FLASH_TOP = [...FLASH].sort((a, b) => salePct(b) - salePct(a));
  // Đồng hồ đếm ngược: mọi ô <b data-fs="h|m|s"> (mục Flash sale, thẻ bên phải, slide banner)
  let left = 2 * 3600 + 14 * 60 + 9;   // thời gian còn lại (giây) – bản thật lấy từ backend
  const pad = (n) => String(n).padStart(2, '0');
  function paintClock() {
    const t = { h: Math.floor(left / 3600), m: Math.floor((left % 3600) / 60), s: left % 60 };
    $$('[data-fs]').forEach((b) => { b.textContent = pad(t[b.dataset.fs]); });
  }
  const clockHtml = '<b data-fs="h">00</b>:<b data-fs="m">00</b>:<b data-fs="s">00</b>';

  /* DEMO 2 bố cục đưa Flash sale lên màn hình đầu, chọn bằng ?flash= (khung "Bố cục Flash sale" ở góc trái dưới):
       the   (mặc định) thẻ Flash sale thay banner nhỏ Freeship; Freeship chuyển vào ô cam kết thứ 4
       slide Flash sale là slide đầu của banner lớn
     Chốt xong: xóa kiểu còn lại, khung #flash-demo (petshop.html) và .flash-demo (petshop.css). */
  const FLASH_MODES = ['the', 'slide'];
  let flashMode = FLASH_MODES.includes(new URLSearchParams(location.search).get('flash'))
    ? new URLSearchParams(location.search).get('flash') : 'the';
  const FLASH_SLIDE = { flash: true, bg: '#B42318', eyebrow: 'FLASH SALE', title: `Giảm đến ${salePct(FLASH_TOP[0])}% hôm nay`, cta: 'Săn deal ngay' };
  const shipPromise = $('#promise-ship');
  const shipText = [$('strong', shipPromise).textContent, $('em', shipPromise).textContent];

  // Thẻ Flash sale (kiểu "the"): 3 sản phẩm giảm nhiều nhất (màn hình thấp chỉ hiện 2, xem petshop.css)
  $('#flash-card .clock').insertAdjacentHTML('beforeend', clockHtml);
  $('#flash-card-list').innerHTML = FLASH_TOP.slice(0, 3).map((p) => `
    <li><a class="flash-mini__item" href="product.html?id=${p.id}">
      <span class="flash-mini__img ph" style="background:${p.bg}"><span class="product-card__sale">-${salePct(p)}%</span></span>
      <span class="flash-mini__text"><span class="flash-mini__name">${esc(p.name)}</span>
        <span class="product-card__price">${shopMoney(p.price)} <s>${shopMoney(p.was)}</s></span></span>
    </a></li>`).join('');
  // Slide Flash sale (kiểu "slide"): 3 sản phẩm giảm nhiều nhất
  $('#shop-banner-deals').innerHTML = FLASH_TOP.slice(0, 3).map((p) => `
    <a class="banner-deal" href="product.html?id=${p.id}" aria-label="${esc(p.name)}, ${shopMoney(p.price)}, giảm ${salePct(p)}%">
      <span class="banner-deal__img ph" style="background:${p.bg}"><span class="product-card__sale">-${salePct(p)}%</span></span>
      <span class="banner-deal__price">${shopMoney(p.price)}</span>
    </a>`).join('');

  // Banner: bấm gạch để đổi
  let banner = 0;
  const bannerEl = $('#shop-banner');
  const slides = () => (flashMode === 'slide' ? [FLASH_SLIDE, ...SHOP_BANNERS] : SHOP_BANNERS);
  function paintBanner() {
    const b = slides()[banner];
    bannerEl.style.background = b.bg;
    bannerEl.classList.toggle('is-flash', !!b.flash);
    $('#shop-banner-deals').hidden = !b.flash;
    $('#shop-banner-eyebrow').textContent = b.eyebrow;
    $('#shop-banner-title').textContent = b.title;
    if (b.flash) $('#shop-banner-desc').innerHTML = `Kết thúc sau <span class="clock clock--light">${clockHtml}</span>`;
    else $('#shop-banner-desc').textContent = b.desc;
    $('#shop-banner-cta').textContent = b.cta;
    $('#shop-banner-cta').setAttribute('href', b.flash ? '#h-flash' : 'petshop-list.html');
    $$('.shop-banner__dot').forEach((d, i) => d.setAttribute('aria-current', String(i === banner)));
    paintClock();
  }
  function paintDots() {
    const list = slides();
    $('#shop-banner-dots').innerHTML = list.map((b, i) =>
      `<button type="button" class="shop-banner__dot" data-i="${i}" aria-label="Banner ${i + 1}/${list.length}"><span></span></button>`).join('');
  }
  $('#shop-banner-dots').addEventListener('click', (e) => {
    const d = e.target.closest('.shop-banner__dot');
    if (d) { banner = Number(d.dataset.i); paintBanner(); }
  });

  // Áp dụng bố cục: thẻ hay slide; ghi ?flash= vào link để tải lại vẫn giữ
  function applyFlashMode() {
    const card = flashMode === 'the';
    $('#flash-card').hidden = !card;
    $('#freeship-mini').hidden = card;
    $('strong', shipPromise).textContent = card ? `Freeship từ ${shopMoney(SHOP_SHIPPING.freeFrom)}` : shipText[0];
    $('em', shipPromise).textContent = card ? 'Giao nhanh nội thành' : shipText[1];
    banner = 0;
    paintDots();
    paintBanner();
    $$('#flash-demo .seg__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === flashMode)));
  }
  $('#flash-demo').addEventListener('click', (e) => {
    const b = e.target.closest('.seg__btn');
    if (!b || b.dataset.mode === flashMode) return;
    flashMode = b.dataset.mode;
    const url = new URL(location.href);
    url.searchParams.set('flash', flashMode);
    history.replaceState(null, '', url);
    applyFlashMode();
  });

  // Mua theo thú cưng: hàng ô tròn ảnh to trượt ngang (circleRail() trong layout.js, dùng chung với Kiến thức).
  // Bấm 1 loài → trang danh sách của loài đó, có thanh Danh mục để chọn tiếp
  circleRail($('#shop-pets'), SHOP_PETS.map((p) => ({ ...p, href: `petshop-list.html?loai=${p.id}` })), { labelledby: 'h-pets' });

  // Mục Flash sale đầy đủ: đồng hồ + 6 thẻ + thanh "đã bán"
  $('#flash-list').innerHTML = FLASH.map((p) => `
    <div class="flash-item">
      ${productCard(p, { sold: false })}
      <div class="sold-bar"><span style="width:${p.sold}%"></span><em>Đã bán [N]</em></div>
    </div>`).join('');
  applyFlashMode();
  setInterval(() => { if (left > 0) { left -= 1; paintClock(); } }, 1000);

  // Banner nhỏ Freeship: mức miễn phí giao hàng lấy từ SHOP_SHIPPING (cùng số với giỏ hàng, trang sản phẩm)
  $('#freeship-from').textContent = shopMoney(SHOP_SHIPPING.freeFrom);

  // Gợi ý cho Milo (ẩn cả mục khi chưa đăng nhập / Milo đã xóa hồ sơ) + thương hiệu.
  // 6 sản phẩm, lưới .product-grid--row chỉ hiện đủ 1 hàng theo số cột (petshop.css).
  // Không loại sản phẩm đã có ở Flash sale: dữ liệu mẫu chỉ có 12 sản phẩm. BACKEND: gợi ý không trùng các mục phía trên.
  if (FIT_PET) {
    $('#h-milo').textContent = `Gợi ý cho ${FIT_PET.name}`;
    $('#milo-basis').textContent = `Dựa trên hồ sơ: ${[FIT_PET.speciesLabel && FIT_PET.speciesLabel.toLowerCase(), FIT_PET.breed, FIT_PET.age].filter(Boolean).join(' · ')}`;
    renderGrid($('#milo-list'), PRODUCTS.filter(fitsPet).slice(0, 6));
  } else $('#milo-list').closest('section').hidden = true;
  $('#brand-list').innerHTML = SHOP_BRANDS.map((b) =>
    `<a class="brand-tile" href="petshop-list.html"><strong>[Thương hiệu]</strong><span>${esc(b)}</span></a>`).join('');

  // Gợi ý hôm nay: tab + xem thêm
  const TABS = [['Tất cả', null], ['Cho chó', 'cho'], ['Cho mèo', 'meo'], ...(FIT_PET ? [[fitLabel, 'fit']] : [])];
  let tab = 0;
  let shown = 12;
  $('#feed-tabs').innerHTML = TABS.map(([label], i) =>
    `<button type="button" role="tab" class="seg__btn" data-i="${i}" aria-selected="${i === 0}">${esc(label)}</button>`).join('');
  function paintFeed() {
    const key = TABS[tab][1];
    const pool = PRODUCTS.filter((p) => !key || (key === 'fit' ? fitsPet(p) : p.kind === key || p.kind === 'all'));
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
  const pet = SHOP_PETS.find((p) => p.id === qs.get('loai')) || SHOP_PETS[0];
  const cats = SHOP_CATEGORIES.filter((c) => !c.pets || c.pets.includes(pet.id));   // danh mục của loài này
  // Sản phẩm mẫu: bản demo mới có cho Chó (DOG_FOOD). Loài khác: ẩn bộ lọc, sắp xếp, phân trang và báo chưa có sản phẩm mẫu
  const source = pet.id === 'cho' ? DOG_FOOD : [];
  const state = { fitOnly: false, checked: {}, sort: 0, page: 1, cat: cats.some((c) => c.id === qs.get('danh-muc')) ? qs.get('danh-muc') : '' };
  if (!source.length) {
    $('#shop-filter').hidden = true;
    $('#shop-list').classList.add('list-layout--full');
    $('#sort-wrap').hidden = true;
  }
  layoutToggle($('#list-view'), $('#list-grid'), 'petshop');   // nút Lưới / Hàng dọc ở thanh Sắp xếp (layout.js)

  // Thanh Danh mục: 5 mục + mũi tên kéo ra phần còn lại (quickExpand() trong layout.js). Bấm để lọc, bấm lại để bỏ
  const catBox = $('#list-cats');
  const openMoreCats = quickExpand(catBox, cats.map((c) => `
    <button type="button" class="quick__item" data-cat="${c.id}">
      <span class="quick__dot ph" style="background:${c.bg}">Ảnh</span>${esc(c.label)}
    </button>`), { label: 'danh mục' });
  openMoreCats(cats.slice(5).some((c) => c.id === state.cat));   // link chọn sẵn danh mục ở hàng ẩn → mở sẵn
  catBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    state.cat = state.cat === b.dataset.cat ? '' : b.dataset.cat;
    paint();
  });
  // Nút "Bỏ chọn danh mục" (khi danh mục đang chọn không có sản phẩm): bỏ lọc, đưa con trỏ về ô vừa bỏ
  $('#list-grid').addEventListener('click', (e) => {
    if (!e.target.closest('#cat-clear')) return;
    const prev = state.cat;
    state.cat = '';
    paint();
    $(`[data-cat="${prev}"]`, catBox).focus();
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
    $$('[data-cat]', catBox).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
    // Ghi loài + danh mục lên link: tải lại trang hoặc gửi link vẫn giữ đúng
    const p = new URLSearchParams({ loai: pet.id });
    if (state.cat) p.set('danh-muc', state.cat);
    try { history.replaceState(null, '', `?${p}`); } catch (err) { /* mở bằng file:// có trình duyệt chặn: bỏ qua */ }
  }

  // Bộ lọc bên trái (nhóm thu gọn được bằng <details>)
  $('#filter-groups').innerHTML = LIST_FILTERS.map((g) => `
    <details class="fgroup" ${g.open ? 'open' : ''}>
      <summary>${esc(g.title)}</summary>
      <div class="fgroup__items">
        ${g.items.map((it) => `<label class="check check--sm"><input type="checkbox" data-key="${g.key}" value="${esc(it)}">${esc(it)}</label>`).join('')}
      </div>
    </details>`).join('');

  function matches(p) {
    if (state.cat && p.cat !== state.cat) return false;
    if (state.fitOnly && !fitsPet(p)) return false;
    for (const [key, values] of Object.entries(state.checked)) {
      if (!values.length) continue;
      if (key === 'age' && !values.includes(p.age)) return false;
      if (key === 'size' && !values.includes(p.size)) return false;
      if (key === 'deal') {
        if (values.includes('Freeship') && !p.freeship) return false;
        if (values.includes('Đang giảm giá') && !p.sale) return false;
        if (values.includes('Từ 4★ trở lên')) return false;   // chưa có dữ liệu đánh giá
      }
      if (key === 'need' || key === 'brand') return false;    // chưa có dữ liệu
    }
    return true;
  }

  function paint() {
    paintHead();
    const list = source.filter(matches);
    $('#list-count').textContent = `${list.length} sản phẩm`;
    $('#pager').hidden = !list.length;                   // không có sản phẩm thì ẩn dãy số trang
    if (list.length) renderGrid($('#list-grid'), list);
    else if (!source.length) {
      $('#list-grid').innerHTML = `<div class="empty-state"><strong>Chưa có sản phẩm mẫu cho ${esc(pet.label.toLowerCase())}</strong><p class="muted">Bản demo mới có sản phẩm mẫu cho Chó. Bản thật lấy sản phẩm từ hệ thống.</p><a class="btn btn--outline btn--sm" href="petshop-list.html?loai=cho">Xem đồ cho chó</a></div>`;
    } else if (state.cat && !source.some((p) => p.cat === state.cat)) {
      $('#list-grid').innerHTML = '<div class="empty-state"><strong>Chưa có sản phẩm trong danh mục này</strong><button type="button" class="btn btn--outline btn--sm" id="cat-clear">Bỏ chọn danh mục</button></div>';
    } else {
      $('#list-grid').innerHTML = '<div class="empty-state"><strong>Chưa có sản phẩm phù hợp</strong><p class="muted">Thử bỏ bớt bộ lọc.</p></div>';
    }

    const chips = [];
    if (state.fitOnly) chips.push(fitLabel);
    Object.values(state.checked).forEach((v) => chips.push(...v));
    $('#active-filters').innerHTML = chips.length
      ? '<span class="muted">Đang lọc:</span>' + chips.map((c) => `<span class="fchip">${esc(c)}</span>`).join('')
      : '';
  }

  // Ô "Hợp với Milo": ẩn khi Milo đã xóa hồ sơ
  if (FIT_PET) $('#fit-only + span strong').textContent = fitLabel;
  else $('#fit-only').closest('.fit-toggle').hidden = true;
  $('#fit-only').addEventListener('change', (e) => { state.fitOnly = e.target.checked; paint(); });
  $('#filter-groups').addEventListener('change', (e) => {
    const key = e.target.dataset.key;
    state.checked[key] = $$(`#filter-groups input[data-key="${key}"]:checked`).map((i) => i.value);
    paint();
  });
  $('#filter-clear').addEventListener('click', () => {
    state.fitOnly = false; state.checked = {};
    $$('#shop-filter input[type="checkbox"]').forEach((i) => { i.checked = false; });
    $$('#shop-filter input[inputmode="numeric"]').forEach((i) => { i.value = ''; });
    paint();
  });

  $('#price-apply').addEventListener('click', () => showToast('Lọc theo giá cần dữ liệu giá thật từ backend.'));

  // Sắp xếp + phân trang (bản demo chỉ đổi trạng thái nút; bản thật gọi API)
  $('#sort-bar').addEventListener('click', (e) => {
    const b = e.target.closest('.seg__btn');
    if (!b) return;
    $$('#sort-bar .seg__btn').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  $('#pager').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-page]');
    if (!b) return;
    $$('#pager button[data-page]').forEach((x) => x.removeAttribute('aria-current'));
    b.setAttribute('aria-current', 'page');
    window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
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
if (pdProduct) {
  const p = pdProduct;
  const pct = salePct(p);
  document.title = `${p.name} – MyPet Petshop`;
  $('#pd-name').textContent = p.name;
  // Đường dẫn: sản phẩm của trang danh sách Chó (DOG_FOOD có cat) → link về đúng danh mục
  const cat = p.cat && SHOP_CATEGORIES.find((c) => c.id === p.cat);
  $('#pd-crumb').insertAdjacentHTML('beforeend', `${cat ? ` › <a href="petshop-list.html?loai=cho&amp;danh-muc=${cat.id}">${esc(cat.label)} cho chó</a>` : ''} › <span aria-current="page">${esc(p.name)}</span>`);
  $('#pd-price').innerHTML = `<strong>${shopMoney(p.price)}</strong>${pct ? `<s>${shopMoney(p.was)}</s><span class="ptag ptag--orange">-${pct}%</span>` : ''}<span class="tag tag--sample">Giá mẫu</span>`;
  $('#pd-ship').innerHTML = p.freeship
    ? 'Giao đến <strong>Hà Nội</strong> · <strong>Freeship</strong> · Dự kiến [ngày]'
    : `Giao đến <strong>Hà Nội</strong> · Phí mẫu ${shopMoney(SHOP_SHIPPING.fee)} (miễn phí từ ${shopMoney(SHOP_SHIPPING.freeFrom)}) · Dự kiến [ngày]`;
  $('#pd-fit').hidden = !fitsPet(p);
  if (FIT_PET) $('#pd-fit strong').textContent = `Phù hợp với ${FIT_PET.name}`;

  // Ảnh: bấm ảnh nhỏ để đổi ảnh lớn (ảnh đầu dùng màu của sản phẩm, đang là ô màu + chữ)
  const IMGS = [[p.bg, 'Ảnh chính'], ['#F6EFD9', 'Ảnh mặt sau'], ['#EEF3E6', 'Ảnh cận cảnh'], ['#E6EEF8', 'Ảnh thông số'], ['#FBE7E1', 'Ảnh khi sử dụng']];
  $('#thumbs').innerHTML = IMGS.map(([bg, label], i) =>
    `<button type="button" class="thumb" data-i="${i}" style="background:${bg}" aria-label="Xem ${label.toLowerCase()}" aria-pressed="${i === 0}"></button>`).join('');
  const showImg = (i) => {
    const [bg, label] = IMGS[i];
    $('#main-img').style.background = bg;
    $('#main-img').textContent = label;
    $$('#thumbs .thumb').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.i) === i)));
  };
  showImg(0);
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

  renderGrid($('#similar-list'), PRODUCTS.filter((x) => x.id !== p.id && x.kind !== 'meo').slice(0, 6));
}
