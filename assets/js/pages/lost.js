/* Lost & found pages: lost.html (3 tabs), lost-report.html (lost report, 4 steps), lost-detail.html, found-report.html (finder), stray-detail.html (stray notice and claim). Cards, the "Tin của tôi" list and the LostMine store live in lost-data.js (also used by account.html).
   2 List · 3 Lost report · 4 Detail · 5 Finder form · 6 Stray notice and claim */
import { html, isoDay } from '../core/util.js';
import { CLINICS, FILTER_OPTIONS } from '../data/clinic-data.js';
import { accountPet, ACCOUNT_PETS } from '../data/account-pets.js';
import {
  $, Account, loginUrl, icon, $$, showToast, layoutToggle, petPic, paintSteps, canNativeShare, shareLink, copyLink, postImg
} from '../core/layout.js';
import { listFilter } from '../core/list-filter.js';
import {
  allLostPosts, STRAY_NOTICES, strayStatus, LostMine, loadMyLost, strayDeadline, strayCard, lostCard, LOST_STATUS,
  bindMyLost, LOST_SPECIES, lostAt, lostPost, LOST_POSTS, lostAgo, lostDmy, statusBadge, editLostPost, strayNotice,
  STRAY_UNIT, strayBadge, strayWhen, CLAIM_STEPS, CLAIM_PROOFS
} from '../data/lost-data.js';

const LOST_COLORS = ['#F4E9D8', '#E6EEF8', '#EEF3E6', '#FBE7E1', '#EDE6F5'];

/* 2. List (3 tabs: lost · stray · mine) */
if ($('#lost-page')) {
  const TABS = ['lost', 'stray', 'mine'];
  // Status filter of the "Mất & tìm thấy" tab: open = lost + found (still searching), the default and the tab count
  const STATUS_FILTER = { open: (s) => s !== 'home', lost: (s) => s === 'lost', found: (s) => s === 'found', home: (s) => s === 'home', all: () => true };
  // Tab, species, status and map view go into the URL
  // (?tab=stray&species=cat&status=home&view=map) so sharing and going back keep them
  const qs = new URLSearchParams(location.search);
  const state = {
    tab: TABS.includes(qs.get('tab')) ? qs.get('tab') : 'lost',
    species: ['dog', 'cat', 'other'].includes(qs.get('species')) ? qs.get('species') : 'all',
    status: Object.hasOwn(STATUS_FILTER, qs.get('status')) ? qs.get('status') : 'open',
    view: qs.get('view') === 'map' ? 'map' : 'list',
  };
  function syncUrl() {
    const url = new URL(location.href);
    const set = (k, v) => (v ? url.searchParams.set(k, v) : url.searchParams.delete(k));
    set('tab', state.tab === 'lost' ? '' : state.tab);
    set('species', state.species === 'all' ? '' : state.species);
    set('status', state.tab !== 'lost' || state.status === 'open' ? '' : state.status);
    set('view', state.view === 'map' ? 'map' : '');
    try { history.replaceState(null, '', url); } catch (e) { /* file:// may block it */ }
  }
  const STRAY_ORDER = { 'awaiting-owner': 0, 'collected': 1, 'expired': 2 };

  function counts() {
    $('#n-lost').textContent = allLostPosts().filter((p) => STATUS_FILTER.open(p.status)).length;
    $('#n-stray').textContent = STRAY_NOTICES.filter((n) => strayStatus(n) === 'awaiting-owner').length;
    if (!Account.loggedIn()) { $('#n-mine').textContent = ''; return; }
    LostMine.list().then((mine) => { const n = mine.posts.length + mine.claims.length; $('#n-mine').textContent = n || ''; }, () => {});   // only a count: a failed read leaves it blank
  }

  // Resolves once "Tin của tôi" is drawn
  function paintMine() {
    if (Account.loggedIn()) return loadMyLost($('#my-lost'));
    $('#my-lost').innerHTML = html`
      <div class="empty-state">
        <strong>Đăng nhập để xem tin của bạn</strong>
        <p class="muted">Tin báo mất, tin nhặt được và đơn nhận lại bé bị thả rông được lưu theo tài khoản.</p>
        <a class="btn btn--primary btn--sm" href="${loginUrl('lost.html?tab=mine')}">Đăng nhập</a>
      </div>`;
    return Promise.resolve();
  }

  function paint() {
    const mine = state.tab === 'mine';
    $('#lost-filter').hidden = mine;
    $('#stray-intro').hidden = state.tab !== 'stray';
    $('#f-status-field').hidden = state.tab !== 'lost';   // stray notices have their own statuses
    $('#my-lost').hidden = !mine;
    $('#lost-grid').hidden = mine || state.view !== 'list';
    $('#lost-map').hidden = mine || state.view !== 'map';
    counts();
    if (mine) return paintMine();

    $('#lf-open').hidden = state.tab === 'stray';   // the dialog has nothing to set for these notices yet
    const statusOn = state.tab === 'lost' && state.status !== 'open';
    const showFilter = (n, what) => {
      $('#lost-count').textContent = `${n} ${what}`;
      const items = statusOn ? [{ label: $('#f-status').selectedOptions[0].textContent, drop() { setFilter({ status: 'open' }); } }] : [];
      paintFilter({ items, done: `Xem ${n} ${what}`, canClear: statusOn || state.species !== 'all' });
      $$('#f-species .chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.species === state.species)));
    };
    const bySpecies = (x) => state.species === 'all' || x.species === state.species;
    const allSpeciesBtn = state.species !== 'all' && html`<button type="button" class="btn btn--outline btn--sm" data-all-species>Xem tất cả loài</button>`;
    if (state.tab === 'stray') {
      const list = STRAY_NOTICES.filter(bySpecies)
        .sort((a, b) => STRAY_ORDER[strayStatus(a)] - STRAY_ORDER[strayStatus(b)] || strayDeadline(a) - strayDeadline(b));
      showFilter(list.length, 'thông báo');
      $('#lost-grid').innerHTML = list.length ? html`${list.map(strayCard)}`
        : html`<div class="empty-state"><strong>Chưa có thông báo phù hợp</strong><p class="muted">Thử đổi bộ lọc loài.</p>${allSpeciesBtn}</div>`;
      $('#lost-pins').innerHTML = html`${list.map((n) =>
        html`<a class="pin pin--stray" href="stray-detail.html?id=${n.id}" style="left:${n.x}%;top:${n.y}%" aria-label="Thông báo thả rông: ${n.title}">${icon('i-shield', 'icon icon--xs')}</a>`)}`;
      return;
    }
    const list = allLostPosts().filter((p) => bySpecies(p) && STATUS_FILTER[state.status](p.status));
    showFilter(list.length, 'tin');
    const resetBtn = (state.species !== 'all' || statusOn)
      && html`<button type="button" class="btn btn--outline btn--sm" data-all-species>Bỏ lọc loài và trạng thái</button>`;
    $('#lost-grid').innerHTML = list.length
      ? html`${list.map(lostCard)}`
      : html`<div class="empty-state"><strong>Chưa có tin phù hợp</strong><p class="muted">Thử đổi bộ lọc.</p>${resetBtn}</div>`;
    // Map: pins at approximate positions (the real one uses Google Maps / Leaflet)
    $('#lost-pins').innerHTML = html`${list.map((p) =>
      html`<a class="pin pin--${p.status}" href="lost-detail.html?id=${encodeURIComponent(p.id)}" style="left:${p.x}%;top:${p.y}%" aria-label="${LOST_STATUS[p.status].label}: ${p.desc}">${icon('i-paw', 'icon icon--xs')}</a>`)}`;
  }

  // Tabs: click or ←/→/Home/End (ARIA tabs pattern); ?tab= keeps the tab for sharing and going back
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
  bindMyLost($('#my-lost'), (focusSel) => Promise.resolve(paint()).then(() => ($(focusSel) || $('#tab-mine')).focus()));

  function setFilter(change) {
    Object.assign(state, change);
    $('#f-status').value = state.status;
    syncUrl();
    paint();
  }
  // Species, and the status on the "Mất & tìm thấy" tab (the other tabs keep it for later)
  const clearFilter = () => setFilter(state.tab === 'lost' ? { species: 'all', status: 'open' } : { species: 'all' });
  const paintFilter = listFilter({ onClear: clearFilter });
  $('#f-species').addEventListener('click', (e) => { const b = e.target.closest('[data-species]'); if (b) setFilter({ species: b.dataset.species }); });
  $('#f-status').value = state.status;
  $('#f-status').addEventListener('change', (e) => setFilter({ status: e.target.value }));
  // Empty list: reset button
  $('#lost-grid').addEventListener('click', (e) => {
    if (!e.target.closest('[data-all-species]')) return;
    clearFilter();
    $('#f-species .chip').focus();
  });

  // View: grid / list (layoutToggle() in layout.js) or map
  const paintLayout = layoutToggle($('#view-toggle'), $('#lost-grid'), 'lost');
  function paintView() {
    $('#view-toggle [data-view="map"]').setAttribute('aria-pressed', String(state.view === 'map'));
    paintLayout(state.view === 'list');   // map view: clear the grid / list mark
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

/* 3. Lost report (4 steps). Needs login: the post belongs to the account and
   the pet profile. Logged out shows #report-gate and the form is not wired. */
if ($('#report-form') && !Account.loggedIn()) {
  $('.report-layout').hidden = true;
  const gate = $('#report-gate');
  gate.innerHTML = html`<h1 class="report__title">Đăng nhập để báo mất thú cưng</h1>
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

  // Step 1: pick an account pet (ACCOUNT_PETS, with photo and marks) or enter
  // a new one. "Báo mất" on the profile page sends ?pet=<id> to preselect it.
  const ownPet = () => accountPet(form.pet.value);
  const traitsOf = (p) => [p.speciesLabel, p.breed, p.color, p.weight, p.marks, 'Có PetID'].filter(Boolean);
  $('#pet-choices').insertAdjacentHTML('afterbegin', html`${ACCOUNT_PETS.map((p) => html`
    <label class="choice"><input type="radio" name="pet" value="${p.id}">${petPic(p, 'choice__img ph')}<span><strong>${p.name}</strong><em>${p.speciesLabel} · ${p.breed} · ${p.age}</em></span></label>`)}`);
  const askedPet = new URLSearchParams(location.search).get('pet');
  form.pet.value = accountPet(askedPet) ? askedPet : (ACCOUNT_PETS[0] ? ACCOUNT_PETS[0].id : 'none');
  function paintPetChoice() {
    const p = ownPet();
    $('#new-pet').hidden = !!p;
    $('#traits').innerHTML = p
      ? html`${traitsOf(p).map((t) => html`<span class="fchip">${t}</span>`)}<span class="muted">Lấy từ hồ sơ của ${p.name}</span>`
      : html`<span class="muted">Nhập đặc điểm ở ô bên dưới.</span>`;
  }
  $('#pet-choices').addEventListener('change', () => { paintPetChoice(); preview(); });

  function showStep(i) {
    current = i;
    paintSteps(i, { steps, stepper: '#stepper', back: '#btn-back', next: '#btn-next', submit: '#btn-submit' });
    const firstField = $('input, select, textarea', steps[i]);
    window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
    if (firstField) firstField.focus({ preventScroll: true });
  }

  // Required fields of the current step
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

  // Reward field toggle
  $('#reward-on').addEventListener('change', (e) => { $('#reward-box').hidden = !e.target.checked; });

  // Alert radius
  $('#radius').addEventListener('click', (e) => {
    const b = e.target.closest('.seg__btn');
    if (!b) return;
    $$('#radius .seg__btn').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    form.radius.value = b.dataset.km;
    preview();
  });

  // Photos: the demo only counts them
  $('#photos').addEventListener('change', (e) => {
    $('#photo-note').textContent = e.target.files.length ? `Đã chọn ${e.target.files.length} ảnh` : 'Chưa chọn ảnh';
  });

  // Live preview in the right column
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

  // Submit: save to "Tin của tôi" (LostMine), then the success screen
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!stepValid()) return;
    const pet = ownPet();
    const isOwn = !!pet;
    const wear = $$('input[name="wear"]:checked', form).map((c) => c.value);
    const species = isOwn ? pet.species : ({ 'Chó': 'dog', 'Mèo': 'cat' }[form.species.value] || 'other');
    const marks = form.desc.value.trim();
    const post = {
      id: LostMine.newId('m'), kind: 'lost', status: 'lost', species,
      ...(isOwn ? { fromPet: pet.id } : {}),   // profile pet id: pet-profile blocks deleting the pet while the post is open
      name: isOwn ? pet.name : (form.petName.value.trim() || 'Bé chưa rõ tên'),
      desc: isOwn ? `${LOST_SPECIES[species]} ${pet.breed}${pet.color ? `, ${pet.color.toLowerCase()}` : ''}` : (marks.split('\n')[0].slice(0, 80) || `${form.species.value} chưa có mô tả`),
      area: form.place.value.trim(), at: lostAt(form.lostDate.value, form.lostTime.value), createdAt: new Date().toISOString(),
      petid: isOwn || wear.includes('Thẻ PetID'),   // profile pets always have a PetID
      breed: isOwn ? pet.breed : 'Chưa rõ', color: isOwn ? (pet.color || 'Chưa rõ') : 'Chưa rõ',
      marks: marks || (isOwn && pet.marks) || 'Chủ nuôi chưa nhập thêm', wear: wear.join(', ') || 'Không đeo gì',
      bg: LOST_COLORS[Math.floor(Math.random() * LOST_COLORS.length)],
      x: 20 + Math.round(Math.random() * 60), y: 20 + Math.round(Math.random() * 60), sightings: []
    };
    if (!LostMine.addPost(post)) { showToast('Chưa lưu được tin: trình duyệt không cho lưu.'); return; }   // BACKEND: docs/api.md#lost-and-found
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

/* 4. Detail */
if ($('#lost-detail')) {
  // Numeric id = sample post, 'm-…' string = own post (LostMine). Missing or bad id shows the first sample.
  let post = lostPost(new URLSearchParams(location.search).get('id')) || LOST_POSTS[0];
  const found = (post.kind || post.status) === 'found';
  // Text fields; run again after "Sửa tin" (editLostPost in lost-data.js)
  function fill() {
    document.title = `${post.name} – Tin thất lạc – MyPet`;
    $('#d-name').textContent = post.name;
    $('#d-desc').textContent = post.desc;
    $('#d-area').textContent = post.area;
    $('#d-time').textContent = `${lostAgo(post.at)} (${new Date(post.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} ${lostDmy(post.at)})`;
    $('#d-breed').textContent = [post.breed, post.color].filter(Boolean).join(' · ');
    $('#d-marks').textContent = post.marks;
    $('#d-wear').textContent = post.wear;
    $('#d-map').textContent = `Bản đồ khu vực gần đúng · ${post.area}`;
  }
  fill();
  $('#d-status').innerHTML = statusBadge(post.status);
  $('#d-main').style.background = post.bg;
  $('#d-main').innerHTML = html`${postImg(post, post.desc) || 'Ảnh bé'}`;
  if (post.petid) $('#d-petid').hidden = false;
  if (found) {   // finder post: wording for that case
    $('#d-time-label').textContent = 'Nhặt được lúc';
    $('#d-wear-label').textContent = 'Đồ bé đang đeo';
    $('#d-map-title').textContent = 'Nơi bé được tìm thấy';
    const clinic = CLINICS.find((c) => c.id === post.clinicId);
    $('#d-kept-label').hidden = $('#d-kept').hidden = !clinic;
    if (clinic) $('#d-kept').innerHTML = html`<a href="vet-detail.html?id=${clinic.id}">${clinic.name}</a>`;
  }
  // "Chỉ chủ tin thấy" part: own posts only
  $('#d-owner').hidden = !post.mine;
  if (post.mine && found) $('#btn-found').lastChild.textContent = ' Đã trả bé cho chủ';
  if (post.status === 'home') { $('#btn-found').disabled = true; $('#btn-found').lastChild.textContent = ' Đã đánh dấu đoàn tụ'; }
  $('#btn-edit').hidden = !post.mine || post.status === 'home';
  $('#btn-edit').addEventListener('click', () => {
    editLostPost(post.id).then((saved) => {
      if (saved) { post = lostPost(post.id); fill(); showToast('Đã cập nhật tin.'); }
      $('#btn-edit').focus();
    });
  });

  // Sightings timeline
  const sightings = [...(post.sightings || [])];
  function paintSightings() {
    $('#sightings').innerHTML = sightings.length ? html`${sightings.map((s) => html`
      <li><span class="sdot"></span><div><strong>${lostAgo(s.at)}</strong> · ${s.where}<p>${s.note}</p></div></li>`)}`
      : html`<li class="muted">Chưa có ai báo đã thấy bé. Nếu bạn thấy, hãy gửi cho chủ nuôi ở khung bên cạnh.</li>`;
    $('#sight-count').textContent = `${sightings.length} lần`;
  }
  paintSightings();

  // "Tôi đã thấy bé này" report
  $('#sight-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    if (!f.checkValidity()) { f.reportValidity(); return; }
    sightings.unshift({ at: new Date().toISOString(), where: f.where.value.trim(), note: f.note.value.trim() || 'Không có ghi chú.' });
    paintSightings();
    f.reset();
    $('#sight-status').textContent = 'Đã gửi. MyPet sẽ báo cho chủ nuôi.';
  });

  // Share (copyLink / shareLink in layout.js). "Chia sẻ…"
  // is the phone share sheet, shown only when supported.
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

  $('#btn-message').addEventListener('click', () => showToast('Nhắn tin ẩn số cho chủ nuôi sắp ra mắt.'));
  $('#btn-found').addEventListener('click', () => {
    if (!LostMine.markHome(post.id)) { showToast('Không lưu được.'); return; }   // BACKEND: docs/api.md#lost-and-found
    $('#d-status').innerHTML = statusBadge('home');
    $('#btn-edit').hidden = true;   // reunited posts are not edited
    $('#btn-found').disabled = true;
    $('#btn-found').lastChild.textContent = ' Đã đánh dấu đoàn tụ';
    showToast('Chúc mừng bé đã về nhà! Tin chuyển sang "Đã đoàn tụ".');
  });
}

/* 5. Finder form (4 steps) */
if ($('#found-form')) {
  const form = $('#found-form');
  const steps = $$('.rstep', form);
  let current = 0;
  const SPECIES = { dog: 'Chó', cat: 'Mèo', other: 'Thú cưng' };

  function showStep(i) {
    current = i;
    paintSteps(i, { steps, stepper: '#stepper', back: '#btn-back', next: '#btn-next', submit: '#btn-submit' });
    window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
  }
  function stepValid() {
    const bad = $$('[required]', steps[current]).find((f) => !f.checkValidity());
    if (bad) { bad.reportValidity(); return false; }
    return true;
  }
  $('#btn-next').addEventListener('click', () => { if (stepValid()) showStep(current + 1); });
  $('#btn-back').addEventListener('click', () => showStep(current - 1));

  // Step 1: PetID tag → look up the code; no tag → suggest a microchip scan
  function paintTag() {
    const hasTag = form.tag.value === 'yes';
    $('#tag-lookup').hidden = !hasTag;
    $('#chip-hint').hidden = hasTag;
  }
  $('#tag-code').addEventListener('input', () => {
    const code = $('#tag-code').value.trim();
    $('#tag-search').href = `petid-lookup.html${code ? `?code=${encodeURIComponent(code)}` : ''}`;
  });

  // Photos
  $('#photos').addEventListener('change', (e) => {
    $('#photo-note').textContent = e.target.files.length ? `Đã chọn ${e.target.files.length} ảnh` : 'Chưa chọn ảnh';
  });

  // Clinic keeping the pet: grouped by province. "other" = a clinic MyPet does not list
  form.clinic.insertAdjacentHTML('beforeend', html`${FILTER_OPTIONS.provinces.map((p) => html`<optgroup label="${p}">${CLINICS.filter((c) => c.province === p).map((c) => html`<option value="${c.id}">${c.name}${c.district && ` (${c.district})`}</option>`)}</optgroup>`)}<option value="other">Cơ sở khác (chưa có trong danh sách)</option>`);
  const keptAt = () => (form.keep.value === 'clinic' && CLINICS.find((c) => String(c.id) === form.clinic.value)) || null;

  // Update from the choices, preview and matching posts
  function paint() {
    paintTag();
    $('#hurt-note').hidden = form.health.value === 'ok';
    const atClinic = form.keep.value === 'clinic';
    $('#clinic-field').hidden = !atClinic;
    form.clinic.required = atClinic;
    const sp = form.species.value;
    $('#pv-title').textContent = `${SPECIES[sp]} chưa rõ tên`;
    $('#pv-place').textContent = form.place.value.trim() || 'Chưa nhập (bước 2)';
    $('#pv-keep').textContent = $(`input[name="keep"]:checked`).closest('label').querySelector('strong').textContent + (keptAt() ? `: ${keptAt().name}` : '');
    const ch = $$('input[name="channel"]:checked').map((c) => c.nextElementSibling.nextElementSibling.textContent.replace('Tin nhắn ', '').replace('Gọi điện thoại', 'Gọi điện'));
    $('#pv-contact').textContent = (ch.join(' · ') || 'chưa chọn') + (form.hideContact.checked ? ' (ẩn số, ẩn email)' : '');
    const kind = sp === 'other' ? 'other' : sp;
    const list = allLostPosts().filter((p) => p.status === 'lost' && p.species === kind);
    $('#matches').innerHTML = list.length
      ? html`${list.map((p) => html`<a class="match" href="lost-detail.html?id=${encodeURIComponent(p.id)}"><span class="match__img" style="background:${p.bg}">${postImg(p)}</span><span><strong>${p.name} · ${p.desc}</strong>Mất tại ${p.area} · ${lostAgo(p.at)}</span></a>`)}`
      : html`<span class="muted">Chưa có tin báo mất phù hợp.</span>`;
  }
  form.addEventListener('input', paint);
  form.addEventListener('change', paint);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!stepValid()) return;
    // BACKEND: docs/api.md#lost-and-found
    const sp = form.species.value;
    const color = form.color.value.trim();
    const breed = form.breed.value.trim();
    const post = {
      id: LostMine.newId('m'), kind: 'found', status: 'found', species: sp,
      name: `${SPECIES[sp]} chưa rõ tên`,
      desc: (breed || color ? [breed || SPECIES[sp], color].filter(Boolean).join(' ') : `${SPECIES[sp]} chưa rõ giống`) + (form.tag.value === 'collar' ? ', có vòng cổ' : ''),
      area: form.place.value.trim(), at: lostAt(form.foundDate.value, form.foundTime.value), createdAt: new Date().toISOString(),
      ...(keptAt() && { clinicId: keptAt().id }),
      petid: form.tag.value === 'yes', breed: breed || 'Chưa rõ', color: color || 'Chưa rõ',
      marks: form.desc.value.trim() || 'Người nhặt chưa nhập thêm', wear: form.tag.value === 'no' ? 'Không đeo gì' : 'Có vòng cổ / thẻ (xem mô tả)',
      bg: LOST_COLORS[Math.floor(Math.random() * LOST_COLORS.length)],
      x: 20 + Math.round(Math.random() * 60), y: 20 + Math.round(Math.random() * 60), sightings: []
    };
    if (!LostMine.addPost(post)) { showToast('Chưa lưu được tin: trình duyệt không cho lưu.'); return; }
    $('#done-view').href = `lost-detail.html?id=${encodeURIComponent(post.id)}`;
    form.hidden = true;
    $('#report-aside').hidden = true;
    $('#report-done').hidden = false;
    $('#report-done h1').focus();
  });
  showStep(0);
  paint();
}

/* 6. Stray notice and claim (stray-detail.html?id=tb-…). Claims go into
   LostMine (lost-data.js section 3), tracked on lost.html?tab=mine
   and account.html?section=lost-posts. Login required; one open claim per notice. */
if ($('#stray-detail')) {
  const n = strayNotice(new URLSearchParams(location.search).get('id')) || STRAY_NOTICES[0];
  const unit = STRAY_UNIT(n);
  const here = `stray-detail.html?id=${n.id}`;
  const deadline = strayDeadline(n);
  document.title = `${n.title} – Thông báo thả rông – MyPet`;
  $('#s-main').style.background = n.bg;
  $('#s-main').innerHTML = html`${postImg(n, n.title) || 'Ảnh bé do đơn vị tiếp nhận chụp'}`;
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
  function showState(markup) { stateBox.innerHTML = markup; stateBox.hidden = false; form.hidden = true; }
  // Resolves once drawn. A failed read leaves the form hidden behind a reload message.
  function paintSide() {
    return LostMine.activeClaim(n.id).then(paintSideWith, () => showState(html`<h2>Chưa tải được đơn của bạn</h2><p class="muted">Tải lại trang để thử lại.</p>`));
  }
  function paintSideWith(claim) {
    const st = strayStatus(n);
    if (claim) {
      const step = CLAIM_STEPS.find((s) => s.id === claim.status);
      showState(html`
        <h2 tabindex="-1" id="claim-done">Bạn đã gửi đơn nhận lại</h2>
        <p><span class="mlc-badge mlc-badge--${claim.status}">${step.label}</span> <span class="muted">Mã đơn ${claim.id}</span></p>
        <p class="muted">${step.next}</p>
        <a class="btn btn--primary full" href="lost.html?tab=mine">Theo dõi ở "Tin của tôi"</a>`);
    } else if (st === 'collected') {
      showState(html`<h2>Bé đã về với chủ</h2><p class="muted">Chủ nuôi đã nhận lại bé này. Cảm ơn bạn đã quan tâm.</p><a class="btn btn--outline full" href="lost.html?tab=stray">Xem thông báo khác</a>`);
    } else if (st === 'expired') {
      showState(html`<h2>Đã hết hạn nhận lại</h2><p class="muted">Hạn nhận lại là ngày ${lostDmy(deadline)}. Nếu đây là bé của bạn, hãy liên hệ trực tiếp ${unit} để hỏi tình trạng của bé.</p>`);
    } else if (!Account.loggedIn()) {
      showState(html`<h2>Đây là bé của bạn?</h2><p class="muted">Đăng nhập để gửi đơn nhận lại. Thông tin liên hệ và hồ sơ thú cưng của bạn sẽ được điền sẵn.</p><a class="btn btn--primary full" href="${loginUrl(here)}">Đăng nhập để làm đơn</a>`);
    } else {
      stateBox.hidden = true;
      form.hidden = false;
    }
  }

  // "Bé của tôi": pick a profile pet of the notice's species (prefilled) or
  // type another name. ACCOUNT_PETS includes created pets and drops deleted
  // ones; species is the cho / meo / khac group, same codes as the notice.
  const pets = ACCOUNT_PETS.filter((p) => p.species === n.species);
  $('#claim-pets').innerHTML = html`${pets.map((p, i) => html`
    <label class="choice choice--sm"><input type="radio" name="pet" value="${p.id}"${i === 0 && html` checked`}>${petPic(p, 'choice__img ph', '')}<span><strong>${p.name}</strong><em>${[p.speciesLabel, p.breed].filter(Boolean).join(' · ')}</em></span></label>`)}
    <label class="choice choice--sm"><input type="radio" name="pet" value="other"${pets.length === 0 && html` checked`}><span class="choice__img ph" aria-hidden="true">+</span><span><strong>Bé khác</strong><em>Chưa có hồ sơ trên MyPet</em></span></label>`;
  $('#claim-proofs').innerHTML = html`${CLAIM_PROOFS.map(([v, label]) =>
    html`<label class="check"><input type="checkbox" name="proof" value="${v}">${label}</label>`)}`;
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
  // Pickup date: from today to the claim deadline
  form.pickupDate.min = isoDay();
  form.pickupDate.max = isoDay(deadline);
  form.pickupDate.value = isoDay(new Date(Date.now() + 864e5) > deadline ? new Date() : new Date(Date.now() + 864e5));
  form.phone.value = Account.get().ownerPhone || '';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = $$('[required]', form).find((f) => !f.checkValidity());
    if (bad) { bad.reportValidity(); return; }
    const proofs = $$('input[name="proof"]:checked', form).map((c) => c.value);
    if (!proofs.length) { showToast('Chọn ít nhất 1 loại giấy tờ chứng minh bạn là chủ của bé.'); $('input[name="proof"]', form).focus(); return; }
    const pet = pets.find((p) => p.id === $('input[name="pet"]:checked', form).value);
    // BACKEND: docs/api.md#lost-and-found
    const saved = LostMine.addClaim({
      id: `DN-${String(Math.floor(1000 + Math.random() * 9000))}`, noticeId: n.id,
      petName: pet ? pet.name : form.petName.value.trim(), proofs, files: $('#claim-photos').files.length,
      phone: form.phone.value.trim(), pickupDate: form.pickupDate.value, pickupTime: form.pickupTime.value,
      note: form.note.value.trim(), status: CLAIM_STEPS[0].id, createdAt: new Date().toISOString()
    });
    if (!saved) { showToast('Chưa gửi được đơn: trình duyệt không cho lưu.'); return; }
    paintSide().then(() => {
      const h = $('#claim-done');
      if (h) h.focus();
      showToast('Đã gửi đơn nhận lại. Đơn vị tiếp nhận sẽ gọi cho bạn để hẹn.');
    });
  });

  paintSide();
}
