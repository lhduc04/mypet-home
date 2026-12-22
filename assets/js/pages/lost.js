/* =========================================================
   THẤT LẠC & TÌM THẤY – TƯƠNG TÁC (dùng cho 5 trang)
   lost.html (3 tab) · lost-report.html (báo mất 4 bước) · lost-detail.html (chi tiết tin)
   found-report.html (người nhặt được) · stray-detail.html (thông báo thả rông + đơn nhận lại)
   Thẻ tin, thẻ thông báo, danh sách "Tin của tôi" và kho LostMine nằm ở assets/js/data/lost-data.js
   (account.html › Tin thất lạc của tôi dùng lại).
   2. Trang danh sách      4. Trang chi tiết                      6. Thông báo thả rông + đơn nhận lại
   3. Form báo mất         5. Form người nhặt được
   ========================================================= */
const LOST_COLORS = ['#F4E9D8', '#E6EEF8', '#EEF3E6', '#FBE7E1', '#EDE6F5'];
const lostAt = (date, time) => new Date(`${date}T${time || '12:00'}`).toISOString();   // ô ngày + giờ của form → ISO

/* ---------- 2. TRANG DANH SÁCH (3 tab: Thất lạc · Thả rông · Tin của tôi) ---------- */
if ($('#lost-page')) {
  const TABS = ['that-lac', 'tha-rong', 'cua-toi'];
  // Tab, loài và kiểu xem bản đồ ghi lên link (?tab=tha-rong&loai=meo&xem=ban-do) để chia sẻ / quay lại vẫn giữ nguyên.
  const qs = new URLSearchParams(location.search);
  const state = {
    tab: TABS.includes(qs.get('tab')) ? qs.get('tab') : 'that-lac',
    species: ['cho', 'meo', 'khac'].includes(qs.get('loai')) ? qs.get('loai') : 'all',
    view: qs.get('xem') === 'ban-do' ? 'map' : 'list',
  };
  function syncUrl() {
    const url = new URL(location.href);
    const set = (k, v) => (v ? url.searchParams.set(k, v) : url.searchParams.delete(k));
    set('tab', state.tab === 'that-lac' ? '' : state.tab);
    set('loai', state.species === 'all' ? '' : state.species);
    set('xem', state.view === 'map' ? 'ban-do' : '');
    try { history.replaceState(null, '', url); } catch (e) { /* file:// có thể chặn: bỏ qua */ }
  }
  const STRAY_ORDER = { 'cho-nhan': 0, 'da-nhan': 1, 'het-han': 2 };

  function counts() {
    $('#n-that-lac').textContent = allLostPosts().filter((p) => p.status !== 'home').length;
    $('#n-tha-rong').textContent = STRAY_NOTICES.filter((n) => strayStatus(n) === 'cho-nhan').length;
    const mine = LostMine.read();
    $('#n-cua-toi').textContent = Account.loggedIn() && (mine.posts.length + mine.claims.length) ? mine.posts.length + mine.claims.length : '';
  }

  function paintMine() {
    $('#my-lost').innerHTML = Account.loggedIn() ? myLostHTML() : `
      <div class="empty-state">
        <strong>Đăng nhập để xem tin của bạn</strong>
        <p class="muted">Tin báo mất, tin nhặt được và đơn nhận lại bé bị thả rông được lưu theo tài khoản.</p>
        <a class="btn btn--primary btn--sm" href="${loginUrl('lost.html?tab=cua-toi')}">Đăng nhập</a>
      </div>`;
  }

  function paint() {
    const mine = state.tab === 'cua-toi';
    $('#lost-filter').hidden = mine;
    $('#stray-intro').hidden = state.tab !== 'tha-rong';
    $('#my-lost').hidden = !mine;
    $('#lost-grid').hidden = mine || state.view !== 'list';
    $('#lost-map').hidden = mine || state.view !== 'map';
    counts();
    if (mine) { paintMine(); return; }

    const bySpecies = (x) => state.species === 'all' || x.species === state.species;
    const allSpeciesBtn = state.species === 'all' ? '' : '<button type="button" class="btn btn--outline btn--sm" data-all-species>Xem tất cả loài</button>';
    if (state.tab === 'tha-rong') {
      const list = STRAY_NOTICES.filter(bySpecies)
        .sort((a, b) => STRAY_ORDER[strayStatus(a)] - STRAY_ORDER[strayStatus(b)] || strayDeadline(a) - strayDeadline(b));
      $('#lost-grid').innerHTML = list.length ? list.map(strayCard).join('')
        : `<div class="empty-state"><strong>Chưa có thông báo phù hợp</strong><p class="muted">Thử đổi bộ lọc loài.</p>${allSpeciesBtn}</div>`;
      $('#lost-pins').innerHTML = list.map((n) =>
        `<a class="pin pin--stray" href="stray-detail.html?id=${n.id}" style="left:${n.x}%;top:${n.y}%" aria-label="Thông báo thả rông: ${esc(n.title)}">${icon('i-shield', 'icon icon--xs')}</a>`).join('');
      return;
    }
    const list = allLostPosts().filter(bySpecies);
    $('#lost-grid').innerHTML = list.length
      ? list.map(lostCard).join('')
      : `<div class="empty-state"><strong>Chưa có tin phù hợp</strong><p class="muted">Thử đổi bộ lọc hoặc mở rộng bán kính.</p>${allSpeciesBtn}</div>`;
    // Bản đồ: ghim theo vị trí gần đúng (bản thật dùng Google Maps / Leaflet)
    $('#lost-pins').innerHTML = list.map((p) =>
      `<a class="pin pin--${p.status}" href="lost-detail.html?id=${encodeURIComponent(p.id)}" style="left:${p.x}%;top:${p.y}%" aria-label="${esc(LOST_STATUS[p.status].label)}: ${esc(p.desc)}">${icon('i-paw', 'icon icon--xs')}</a>`).join('');
  }

  // Tab: bấm hoặc ←/→/Home/End (chuẩn ARIA tabs); link giữ ?tab= để chia sẻ / quay lại đúng tab
  const tabs = $$('#lost-tabs [role="tab"]');
  function selectTab(name, focus) {
    state.tab = name;
    tabs.forEach((t) => {
      const on = t.dataset.tab === name;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    $('#lost-panel').setAttribute('aria-labelledby', `tab-${name}`);
    syncUrl();
    paint();
  }
  $('#lost-tabs').addEventListener('click', (e) => { const t = e.target.closest('[role="tab"]'); if (t) selectTab(t.dataset.tab); });
  $('#lost-tabs').addEventListener('keydown', (e) => {
    const i = TABS.indexOf(state.tab);
    const to = { ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3, Home: 0, End: 2 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    selectTab(TABS[to], true);
  });
  bindMyLost($('#my-lost'), (focusSel) => {
    paint();
    const el = $(focusSel) || $('#tab-cua-toi');
    el.focus();
  });

  $('#f-species').value = state.species;
  $('#f-species').addEventListener('change', (e) => { state.species = e.target.value; syncUrl(); paint(); });
  $('#lost-grid').addEventListener('click', (e) => {
    if (!e.target.closest('[data-all-species]')) return;
    state.species = 'all';
    $('#f-species').value = 'all';
    syncUrl();
    paint();
    $('#f-species').focus();
  });
  $$('#f-area, #f-radius, #f-time').forEach((s) => s.addEventListener('change', () =>
    showToast('Lọc theo khu vực, bán kính, thời gian cần vị trí thật từ backend.')));

  // Kiểu xem: Lưới / Hàng dọc (layoutToggle() trong layout.js lưu + đổi kiểu thẻ) hoặc Bản đồ
  const paintLayout = layoutToggle($('#view-toggle'), $('#lost-grid'), 'that-lac');
  function paintView() {
    $('#view-toggle [data-view="map"]').setAttribute('aria-pressed', String(state.view === 'map'));
    paintLayout(state.view === 'list');   // đang xem bản đồ → bỏ đánh dấu Lưới / Hàng
    $('#lost-grid').hidden = state.view !== 'list';
    $('#lost-map').hidden = state.view !== 'map';
  }
  $('#view-toggle').addEventListener('click', (e) => {
    const b = e.target.closest('.seg__btn');
    if (!b) return;
    state.view = b.dataset.view;
    paintView();
    syncUrl();
  });

  if (state.view === 'map') paintView();
  selectTab(state.tab);
}

/* ---------- 3. FORM BÁO MẤT (4 bước) ----------
   Cần đăng nhập: tin gắn với tài khoản (Tin của tôi) và hồ sơ bé. Chưa đăng nhập → khung #report-gate, không gắn form. */
if ($('#report-form') && !Account.loggedIn()) {
  $('.report-layout').hidden = true;
  const gate = $('#report-gate');
  gate.innerHTML = `<h1 class="report__title">Đăng nhập để báo mất thú cưng</h1>
    <p class="muted">Tin báo mất gắn với tài khoản và hồ sơ của bé: ảnh, giống, mã PetID được điền sẵn, và bạn theo dõi
      người báo đã thấy bé ở mục Tin của tôi.</p>
    <a class="btn btn--primary" href="${loginUrl('lost-report.html' + location.search)}">Đăng nhập</a>
    <p class="muted">Chưa có tài khoản? <a href="register.html">Đăng ký miễn phí</a> · Nhặt được bé? <a href="found-report.html">Báo nhặt được</a> không cần đăng nhập.</p>`;
  gate.hidden = false;
}
if ($('#report-form') && Account.loggedIn()) {
  const form = $('#report-form');
  const steps = $$('.rstep', form);
  let current = 0;

  // Bước 1: chọn bé – các bé trong tài khoản (ACCOUNT_PETS, có ảnh + đặc điểm từ hồ sơ) hoặc nhập mới.
  // Link "Báo mất" ở trang Hồ sơ gửi kèm ?pet=<id> → chọn sẵn bé đó.
  const ownPet = () => accountPet(form.pet.value);
  const traitsOf = (p) => [p.speciesLabel, p.breed, p.color, p.weight, p.marks, p.petId ? 'Đã gắn thẻ PetID' : ''].filter(Boolean);
  $('#pet-choices').insertAdjacentHTML('afterbegin', ACCOUNT_PETS.map((p) => `
    <label class="choice"><input type="radio" name="pet" value="${p.id}">${petPic(p, 'choice__img ph')}<span><strong>${esc(p.name)}</strong><em>${esc(p.speciesLabel)} · ${esc(p.breed)} · ${esc(p.age)}</em></span></label>`).join(''));
  const askedPet = new URLSearchParams(location.search).get('pet');
  form.pet.value = accountPet(askedPet) ? askedPet : (ACCOUNT_PETS[0] ? ACCOUNT_PETS[0].id : 'none');
  function paintPetChoice() {
    const p = ownPet();
    $('#new-pet').hidden = !!p;
    $('#traits').innerHTML = p
      ? traitsOf(p).map((t) => `<span class="fchip">${esc(t)}</span>`).join('') + `<span class="muted">Lấy từ hồ sơ của ${esc(p.name)}</span>`
      : '<span class="muted">Nhập đặc điểm ở ô bên dưới.</span>';
  }
  $('#pet-choices').addEventListener('change', () => { paintPetChoice(); preview(); });

  function showStep(i) {
    current = i;
    steps.forEach((s, n) => { s.hidden = n !== i; });
    $$('#stepper li').forEach((li, n) => {
      li.classList.toggle('is-done', n < i);
      if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('#btn-back').hidden = i === 0;
    $('#btn-next').hidden = i === steps.length - 1;
    $('#btn-submit').hidden = i !== steps.length - 1;
    const firstField = $('input, select, textarea', steps[i]);
    window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
    if (firstField) firstField.focus({ preventScroll: true });
  }

  // Kiểm tra các ô bắt buộc của bước hiện tại
  function stepValid() {
    const bad = $$('[required]', steps[current]).find((f) => !f.checkValidity());
    if (bad) { bad.reportValidity(); return false; }
    if (current === 3 && !$$('input[name="channel"]:checked').length) {
      showToast('Chọn ít nhất 1 cách để người khác liên hệ bạn.');
      return false;
    }
    return true;
  }
  $('#btn-next').addEventListener('click', () => { if (stepValid()) showStep(current + 1); });
  $('#btn-back').addEventListener('click', () => showStep(current - 1));

  // Hiện/ẩn ô tiền thưởng
  $('#reward-on').addEventListener('change', (e) => { $('#reward-box').hidden = !e.target.checked; });

  // Bán kính thông báo
  $('#radius').addEventListener('click', (e) => {
    const b = e.target.closest('.seg__btn');
    if (!b) return;
    $$('#radius .seg__btn').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    form.radius.value = b.dataset.km;
    preview();
  });

  // Ảnh: bản demo chỉ đếm số ảnh đã chọn
  $('#photos').addEventListener('change', (e) => {
    $('#photo-note').textContent = e.target.files.length ? `Đã chọn ${e.target.files.length} ảnh` : 'Chưa chọn ảnh';
  });

  // Bản xem trước tin (cột phải) cập nhật khi gõ
  function preview() {
    const own = ownPet();
    const name = own ? own.name : (form.petName.value.trim() || 'Chưa nhập tên bé');
    $('#pv-name').textContent = name;
    $('#pv-place').textContent = form.place.value.trim() || 'Chưa nhập (bước 2)';
    const date = form.lostDate.value ? form.lostDate.value.split('-').reverse().join('/') : '';   // 2026-12-06 → 06/12/2026
    $('#pv-time').textContent = [form.lostTime.value, date].filter(Boolean).join(', ') || 'Chưa nhập (bước 2)';
    $('#pv-desc').textContent = form.desc.value.trim() || (own ? traitsOf(own).join(' · ') : 'Chưa nhập (bước 3)');
    const hide = form.hideContact.checked;
    const phone = form.phone.value.trim();
    $('#pv-contact').textContent = hide
      ? 'Liên hệ qua MyPet (số điện thoại và email đã ẩn)'
      : [phone && `SĐT ${phone}`, form.email.value.trim()].filter(Boolean).join(' · ') || 'Chưa nhập (bước 4)';
    $('#pv-radius').textContent = `Gửi thông báo trong bán kính ${form.radius.value} km`;
    $('#pv-reward').hidden = !form.reward.checked;
  }
  form.addEventListener('input', preview);
  form.addEventListener('change', preview);

  // Gửi tin → lưu vào "Tin của tôi" (LostMine) → màn hình thành công
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!stepValid()) return;
    const pet = ownPet();
    const isOwn = !!pet;
    const wear = $$('input[name="wear"]:checked', form).map((c) => c.value);
    const species = isOwn ? pet.species : ({ 'Chó': 'cho', 'Mèo': 'meo' }[form.species.value] || 'khac');
    const marks = form.desc.value.trim();
    const post = {
      id: LostMine.newId('m'), kind: 'lost', status: 'lost', species,
      name: isOwn ? pet.name : (form.petName.value.trim() || 'Bé chưa rõ tên'),
      desc: isOwn ? `${LOST_SPECIES[species]} ${pet.breed}${pet.color ? `, ${pet.color.toLowerCase()}` : ''}` : (marks.split('\n')[0].slice(0, 80) || `${form.species.value} chưa có mô tả`),
      area: form.place.value.trim(), at: lostAt(form.lostDate.value, form.lostTime.value), createdAt: new Date().toISOString(),
      petid: (isOwn && !!pet.petId) || wear.includes('Thẻ PetID'),
      breed: isOwn ? pet.breed : 'Chưa rõ', color: isOwn ? (pet.color || 'Chưa rõ') : 'Chưa rõ',
      marks: marks || (isOwn && pet.marks) || 'Chủ nuôi chưa nhập thêm', wear: wear.join(', ') || 'Không đeo gì',
      bg: LOST_COLORS[Math.floor(Math.random() * LOST_COLORS.length)],
      x: 20 + Math.round(Math.random() * 60), y: 20 + Math.round(Math.random() * 60), sightings: []
    };
    LostMine.addPost(post);   // BACKEND: POST /api/lost-posts → gửi thông báo trong bán kính đã chọn
    $('#done-view').href = `lost-detail.html?id=${encodeURIComponent(post.id)}`;
    form.hidden = true;
    $('#report-aside').hidden = true;
    $('#report-done').hidden = false;
    $('#report-done h1').focus();
  });

  paintPetChoice();
  showStep(0);
  preview();
}

/* ---------- 4. TRANG CHI TIẾT ---------- */
if ($('#lost-detail')) {
  // id số = tin mẫu, id chuỗi 'm-…' = tin của bạn (LostMine). Không có / sai id → tin mẫu đầu tiên.
  const post = lostPost(new URLSearchParams(location.search).get('id')) || LOST_POSTS[0];
  const found = (post.kind || post.status) === 'found';
  document.title = `${post.name} – Tin thất lạc – MyPet`;
  $('#d-status').innerHTML = statusBadge(post.status);
  $('#d-name').textContent = post.name;
  $('#d-desc').textContent = post.desc;
  $('#d-area').textContent = post.area;
  $('#d-time').textContent = `${lostAgo(post.at)} (${new Date(post.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} ${lostDmy(post.at)})`;
  $('#d-breed').textContent = [post.breed, post.color].filter(Boolean).join(' · ');
  $('#d-marks').textContent = post.marks;
  $('#d-wear').textContent = post.wear;
  $('#d-map').textContent = `Bản đồ khu vực gần đúng · ${post.area}`;
  $('#d-main').style.background = post.bg;
  if (post.petid) $('#d-petid').hidden = false;
  if (found) {   // tin người nhặt được: đổi chữ cho đúng ngữ cảnh
    $('#d-time-label').textContent = 'Nhặt được lúc';
    $('#d-wear-label').textContent = 'Đồ bé đang đeo';
    $('#d-map-title').textContent = 'Nơi bé được tìm thấy';
  }
  // Phần "Chỉ chủ tin thấy": chỉ hiện với tin do chính bạn đăng
  $('#d-owner').hidden = !post.mine;
  if (post.mine && found) $('#btn-found').lastChild.textContent = ' Đã trả bé cho chủ';
  if (post.status === 'home') { $('#btn-found').disabled = true; $('#btn-found').lastChild.textContent = ' Đã đánh dấu đoàn tụ'; }

  // Ảnh nhỏ
  const SHADES = [post.bg, '#E6EEF8', '#EEF3E6', '#FBE7E1'];
  $('#d-thumbs').innerHTML = SHADES.map((bg, i) =>
    `<button type="button" class="thumb" style="background:${bg}" data-i="${i}" aria-label="Ảnh ${i + 1}" aria-pressed="${i === 0}"></button>`).join('');
  $('#d-thumbs').addEventListener('click', (e) => {
    const t = e.target.closest('.thumb');
    if (!t) return;
    $('#d-main').style.background = SHADES[Number(t.dataset.i)];
    $$('#d-thumbs .thumb').forEach((x) => x.setAttribute('aria-pressed', String(x === t)));
  });

  // Dòng thời gian "đã có người thấy"
  const sightings = [...(post.sightings || [])];
  function paintSightings() {
    $('#sightings').innerHTML = sightings.length ? sightings.map((s) => `
      <li><span class="sdot"></span><div><strong>${lostAgo(s.at)}</strong> · ${esc(s.where)}<p>${esc(s.note)}</p></div></li>`).join('')
      : '<li class="muted">Chưa có ai báo đã thấy bé. Nếu bạn thấy, hãy gửi cho chủ nuôi ở khung bên cạnh.</li>';
    $('#sight-count').textContent = `${sightings.length} lần`;
  }
  paintSightings();

  // Báo "Tôi đã thấy bé này"
  $('#sight-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    if (!f.checkValidity()) { f.reportValidity(); return; }
    sightings.unshift({ at: new Date().toISOString(), where: f.where.value.trim(), note: f.note.value.trim() || 'Không có ghi chú.' });
    paintSightings();
    f.reset();
    $('#sight-status').textContent = 'Đã gửi. MyPet sẽ báo cho chủ nuôi (bản thật cần backend).';
  });

  // Chia sẻ (copyLink / shareLink ở layout.js). "Chia sẻ…" = bảng chia sẻ của điện thoại, chỉ hiện khi máy hỗ trợ.
  $('#share [data-share="native"]').hidden = !canNativeShare;
  $('#share').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-share]');
    if (!b) return;
    if (b.dataset.share === 'native') {
      shareLink({ title: document.title, text: 'Giúp mình tìm bé đi lạc' });
    } else if (b.dataset.share === 'copy') {
      copyLink(location.href, 'Đã sao chép link tin.');
    } else if (b.dataset.share === 'print') {
      window.print();
    } else {
      showToast(`Chia sẻ lên ${b.textContent.trim()} cần gắn link chia sẻ khi web có tên miền thật.`);
    }
  });

  $('#btn-message').addEventListener('click', () => showToast('Nhắn cho chủ qua MyPet (ẩn số) cần backend.'));
  $('#btn-found').addEventListener('click', () => {
    LostMine.updatePost(post.id, { status: 'home' });   // BACKEND: PATCH /api/me/lost-posts/{id}
    $('#d-status').innerHTML = statusBadge('home');
    $('#btn-found').disabled = true;
    $('#btn-found').lastChild.textContent = ' Đã đánh dấu đoàn tụ';
    showToast('Chúc mừng bé đã về nhà! Tin chuyển sang "Đã đoàn tụ".');
  });
}

/* ---------- 5. FORM NGƯỜI NHẶT ĐƯỢC (4 bước) ---------- */
if ($('#found-form')) {
  const form = $('#found-form');
  const steps = $$('.rstep', form);
  let current = 0;
  const SPECIES = { cho: 'Chó', meo: 'Mèo', khac: 'Thú cưng' };

  function showStep(i) {
    current = i;
    steps.forEach((s, n) => { s.hidden = n !== i; });
    $$('#stepper li').forEach((li, n) => {
      li.classList.toggle('is-done', n < i);
      if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('#btn-back').hidden = i === 0;
    $('#btn-next').hidden = i === steps.length - 1;
    $('#btn-submit').hidden = i !== steps.length - 1;
    window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
  }
  function stepValid() {
    const bad = $$('[required]', steps[current]).find((f) => !f.checkValidity());
    if (bad) { bad.reportValidity(); return false; }
    return true;
  }
  $('#btn-next').addEventListener('click', () => { if (stepValid()) showStep(current + 1); });
  $('#btn-back').addEventListener('click', () => showStep(current - 1));

  // Bước 1: có thẻ PetID → tra mã; không có → gợi ý quét microchip
  function paintTag() {
    const hasTag = form.tag.value === 'yes';
    $('#tag-lookup').hidden = !hasTag;
    $('#chip-hint').hidden = hasTag;
  }
  $('#tag-code').addEventListener('input', () => {
    const code = $('#tag-code').value.trim();
    $('#tag-search').href = `petid-lookup.html${code ? `?code=${encodeURIComponent(code)}` : ''}`;
  });

  // Ảnh
  $('#photos').addEventListener('change', (e) => {
    $('#photo-note').textContent = e.target.files.length ? `Đã chọn ${e.target.files.length} ảnh` : 'Chưa chọn ảnh';
  });

  // Cập nhật theo lựa chọn + bản xem trước + tin khớp
  function paint() {
    paintTag();
    $('#hurt-note').hidden = form.health.value === 'ok';
    $('#clinic-field').hidden = form.keep.value !== 'clinic';
    const sp = form.species.value;
    $('#pv-title').textContent = `${SPECIES[sp]} chưa rõ tên`;
    $('#pv-place').textContent = form.place.value.trim() || 'Chưa nhập (bước 2)';
    $('#pv-keep').textContent = $(`input[name="keep"]:checked`).closest('label').querySelector('strong').textContent;
    const ch = $$('input[name="channel"]:checked').map((c) => c.nextElementSibling.nextElementSibling.textContent.replace('Tin nhắn ', '').replace('Gọi điện thoại', 'Gọi điện'));
    $('#pv-contact').textContent = (ch.join(' · ') || 'chưa chọn') + (form.hideContact.checked ? ' (ẩn số, ẩn email)' : '');
    const kind = sp === 'khac' ? 'khac' : sp;
    const list = allLostPosts().filter((p) => p.status === 'lost' && p.species === kind);
    $('#matches').innerHTML = list.length
      ? list.map((p) => `<a class="match" href="lost-detail.html?id=${encodeURIComponent(p.id)}"><span class="match__img" style="background:${p.bg}"></span><span><strong>${esc(p.name)} · ${esc(p.desc)}</strong>Mất tại ${esc(p.area)} · ${lostAgo(p.at)}</span></a>`).join('')
      : '<span class="muted">Chưa có tin báo mất phù hợp.</span>';
  }
  form.addEventListener('input', paint);
  form.addEventListener('change', paint);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!stepValid()) return;
    // BACKEND: POST /api/found-posts → đối chiếu tin báo mất, gửi cho chủ nuôi
    const sp = form.species.value;
    const color = form.color.value.trim();
    const breed = form.breed.value.trim();
    const post = {
      id: LostMine.newId('m'), kind: 'found', status: 'found', species: sp,
      name: `${SPECIES[sp]} chưa rõ tên`,
      desc: (breed || color ? [breed || SPECIES[sp], color].filter(Boolean).join(' ') : `${SPECIES[sp]} chưa rõ giống`) + (form.tag.value === 'collar' ? ', có vòng cổ' : ''),
      area: form.place.value.trim(), at: lostAt(form.foundDate.value, form.foundTime.value), createdAt: new Date().toISOString(),
      petid: form.tag.value === 'yes', breed: breed || 'Chưa rõ', color: color || 'Chưa rõ',
      marks: form.desc.value.trim() || 'Người nhặt chưa nhập thêm', wear: form.tag.value === 'no' ? 'Không đeo gì' : 'Có vòng cổ / thẻ (xem mô tả)',
      bg: LOST_COLORS[Math.floor(Math.random() * LOST_COLORS.length)],
      x: 20 + Math.round(Math.random() * 60), y: 20 + Math.round(Math.random() * 60), sightings: []
    };
    LostMine.addPost(post);
    $('#done-view').href = `lost-detail.html?id=${encodeURIComponent(post.id)}`;
    form.hidden = true;
    $('#report-aside').hidden = true;
    $('#report-done').hidden = false;
    $('#report-done h1').focus();
  });
  showStep(0);
  paint();
}

/* ---------- 6. THÔNG BÁO THẢ RÔNG + ĐƠN NHẬN LẠI (stray-detail.html?id=tb-…) ----------
   Đơn lưu vào LostMine.claims (lost-data.js mục 3), theo dõi ở lost.html?tab=cua-toi và account.html?muc=tin-that-lac.
   Phải đăng nhập mới gửi được đơn; mỗi thông báo chỉ 1 đơn còn hiệu lực. */
if ($('#stray-detail')) {
  const n = strayNotice(new URLSearchParams(location.search).get('id')) || STRAY_NOTICES[0];
  const unit = STRAY_UNIT(n);
  const here = `stray-detail.html?id=${n.id}`;
  const deadline = strayDeadline(n);
  document.title = `${n.title} – Thông báo thả rông – MyPet`;
  $('#s-main').style.background = n.bg;
  $('#s-share [data-share="native"]').hidden = !canNativeShare;
  $('#s-share').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-share]');
    if (b) (b.dataset.share === 'native' ? shareLink({ title: document.title, text: `Thông báo thả rông: ${n.title}` }) : copyLink(location.href, 'Đã sao chép link thông báo.'));
  });
  $('#s-status').innerHTML = strayBadge(n);
  $('#s-title').textContent = n.title;
  $('#s-unit').textContent = `Đăng bởi ${unit} · ${lostAgo(n.caught)}`;
  $('#s-code').textContent = n.code;
  $('#s-place').textContent = `${n.place}, phường ${n.ward}, ${n.district}`;
  $('#s-caught').textContent = new Date(n.caught).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
  $('#s-marks').textContent = n.marks;
  $('#s-wear').textContent = n.wear;
  $('#s-chip').textContent = n.chip;
  $('#s-kept').textContent = `Điểm lưu giữ của phường ${n.ward} (địa chỉ cụ thể gửi khi hẹn nhận)`;
  $('#s-deadline').innerHTML = strayWhen(n, false);
  $('#claim-unit').textContent = unit;

  const stateBox = $('#claim-state');
  const form = $('#claim-form');
  function showState(html) { stateBox.innerHTML = html; stateBox.hidden = false; form.hidden = true; }
  function paintSide() {
    const st = strayStatus(n);
    const claim = LostMine.activeClaim(n.id);
    if (claim) {
      const step = CLAIM_STEPS.find((s) => s.id === claim.status);
      showState(`
        <h2 tabindex="-1" id="claim-done">Bạn đã gửi đơn nhận lại</h2>
        <p><span class="mlc-badge mlc-badge--${claim.status}">${step.label}</span> <span class="muted">Mã đơn ${esc(claim.id)}</span></p>
        <p class="muted">${step.next}</p>
        <a class="btn btn--primary full" href="lost.html?tab=cua-toi">Theo dõi ở "Tin của tôi"</a>`);
    } else if (st === 'da-nhan') {
      showState('<h2>Bé đã về với chủ</h2><p class="muted">Chủ nuôi đã nhận lại bé này. Cảm ơn bạn đã quan tâm.</p><a class="btn btn--outline full" href="lost.html?tab=tha-rong">Xem thông báo khác</a>');
    } else if (st === 'het-han') {
      showState(`<h2>Đã hết hạn nhận lại</h2><p class="muted">Hạn nhận lại là ngày ${lostDmy(deadline)}. Nếu đây là bé của bạn, hãy liên hệ trực tiếp ${esc(unit)} để hỏi tình trạng của bé.</p>`);
    } else if (!Account.loggedIn()) {
      showState(`<h2>Đây là bé của bạn?</h2><p class="muted">Đăng nhập để gửi đơn nhận lại. Thông tin liên hệ và hồ sơ thú cưng của bạn sẽ được điền sẵn.</p><a class="btn btn--primary full" href="${loginUrl(here)}">Đăng nhập để làm đơn</a>`);
    } else {
      stateBox.hidden = true;
      form.hidden = false;
    }
  }

  // Bé của tôi: chọn từ hồ sơ cùng loài với bé trong thông báo (điền sẵn) hoặc nhập tên bé khác
  const pets = PetDemoData.owned().filter((p) => ({ dog: 'cho', cat: 'meo' }[p.species] || 'khac') === n.species);
  $('#claim-pets').innerHTML = pets.map((p, i) => `
    <label class="choice choice--sm"><input type="radio" name="pet" value="${p.id}"${i === 0 ? ' checked' : ''}>${petPic(p, 'choice__img ph', '')}<span><strong>${esc(p.name)}</strong><em>${esc(PET_SPECIES_LABELS[p.species])} · ${esc(p.breed)}</em></span></label>`).join('')
    + `<label class="choice choice--sm"><input type="radio" name="pet" value="other"${pets.length ? '' : ' checked'}><span class="choice__img ph" aria-hidden="true">+</span><span><strong>Bé khác</strong><em>Chưa có hồ sơ trên MyPet</em></span></label>`;
  $('#claim-proofs').innerHTML = CLAIM_PROOFS.map(([v, label]) =>
    `<label class="check"><input type="checkbox" name="proof" value="${v}">${label}</label>`).join('');
  const paintPetChoice = () => {
    const other = $('input[name="pet"]:checked', form).value === 'other';
    $('#claim-other').hidden = !other;
    form.petName.required = other;
  };
  form.addEventListener('change', (e) => { if (e.target.name === 'pet') paintPetChoice(); });
  paintPetChoice();
  $('#claim-photos').addEventListener('change', (e) => {
    $('#claim-files').textContent = e.target.files.length ? `Đã chọn ${e.target.files.length} ảnh` : 'Chưa chọn ảnh';
  });
  // Ngày đến nhận: từ hôm nay tới hạn nhận lại
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  form.pickupDate.min = ymd(new Date());
  form.pickupDate.max = ymd(deadline);
  form.pickupDate.value = ymd(new Date(Date.now() + 864e5) > deadline ? new Date() : new Date(Date.now() + 864e5));
  form.phone.value = Account.get().ownerPhone || '';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = $$('[required]', form).find((f) => !f.checkValidity());
    if (bad) { bad.reportValidity(); return; }
    const proofs = $$('input[name="proof"]:checked', form).map((c) => c.value);
    if (!proofs.length) { showToast('Chọn ít nhất 1 loại giấy tờ chứng minh bạn là chủ của bé.'); $('input[name="proof"]', form).focus(); return; }
    const pet = pets.find((p) => p.id === $('input[name="pet"]:checked', form).value);
    // BACKEND: POST /api/stray-notices/{id}/claims (kèm ảnh) → đơn vị tiếp nhận xác minh, hẹn ngày giờ
    LostMine.addClaim({
      id: `DN-${String(Math.floor(1000 + Math.random() * 9000))}`, noticeId: n.id,
      petName: pet ? pet.name : form.petName.value.trim(), proofs, files: $('#claim-photos').files.length,
      phone: form.phone.value.trim(), pickupDate: form.pickupDate.value, pickupTime: form.pickupTime.value,
      note: form.note.value.trim(), status: CLAIM_STEPS[0].id, createdAt: new Date().toISOString()
    });
    paintSide();
    $('#claim-done').focus();
    showToast('Đã gửi đơn nhận lại. Đơn vị tiếp nhận sẽ gọi cho bạn để hẹn.');
  });

  paintSide();
}
