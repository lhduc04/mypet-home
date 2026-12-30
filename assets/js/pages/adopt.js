/* Adoption: applicant side and rehoming posts. adopt.html (list), adopt-detail.html, adopt-apply.html (3 steps), adopt-post.html (3 steps). Each part runs only for its <main data-adopt="…">.
   1 Shared · 2 List · 3 Detail · 4 Application · 5 Rehoming post */
import { html, money, isPhone, readList, writeJSON } from '../core/util.js';
import { ACCOUNT_PETS, accountPet } from '../data/data.js';
import {
  $, icon, $$, layoutToggle, showToast, Account, loginUrl, askConfirm, paintSteps, petPic
} from '../core/layout.js';
import {
  ADOPT_PET_STATUS, ADOPT_PETS, adoptPet, AdoptApps, ADOPT_POSTERS, ADOPT_TEMPER, ADOPT_SHED, AdoptPosts, REQ,
  ADOPT_APP_STEPS, ADOPT_AREA_REQ
} from '../data/adopt-data.js';

/* 1. Shared */
const ADOPT_PAGE = $('#main').dataset.adopt;
const AQS = new URLSearchParams(location.search);

const aStatus = (p) => ADOPT_PET_STATUS[p.status];
const aBadge = (p, extra = '') => html`<span class="ast ast--${aStatus(p).cls} ${extra}">${aStatus(p).short}</span>`;
const aArea = (p) => `${p.ward.replace(/^Phường /, '')}, ${p.province}`;   // "Phường Cầu Giấy" + "Hà Nội" → "Cầu Giấy, Hà Nội"
const detailUrl = (p) => `adopt-detail.html?id=${p.id}`;
const applyUrl = (p) => `adopt-apply.html?id=${p.id}`;
const vnDay = (iso) => new Date(iso).toLocaleDateString('vi-VN');

// still = true: preview card, not a link (rehoming form)
function aCard(p, still = false) {
  const ticks = [p.vaccinated && 'Đã tiêm', p.neutered && 'Đã triệt sản', p.petid && 'Có PetID'].filter(Boolean);
  const tag = still ? 'div' : 'a';
  return html`
    <${tag} class="acard${still ? ' acard--still' : ''}"${!still && html` href="${detailUrl(p)}"`}>
      <span class="acard__img ph" style="background:${p.bg}">Ảnh ${p.name}${aBadge(p)}${p.mine && html`<span class="ast ast--mine">Tin của bạn</span>`}</span>
      <span class="acard__body">
        <strong class="acard__name">${p.name}</strong>
        <span class="acard__meta">${p.kind} · ${p.sex} · ${p.age}</span>
        <span class="acard__meta">${icon('i-pin', 'icon icon--xs')}${aArea(p)}</span>
        ${ticks.length > 0 && html`<span class="acard__ticks">${ticks.map((t) => html`<span>✓ ${t}</span>`)}</span>`}
        <span class="acard__cost">≈ ${p.monthlyTotal}/tháng · ${p.fee ? `Phí hỗ trợ ${money(p.fee)}` : 'Không phí hỗ trợ'}</span>
      </span>
    </${tag}>`;
}

// Validates .q blocks in the application and rehoming forms. data-msg makes it required: radio
// → one picked, checkbox → all ticked, text / select → not empty. data-check (+ data-bad)
// checks the format when filled; data-min sets a minimum length. Hidden questions are skipped.
const Q_CHECKS = {
  phone: isPhone,
  year: (v) => /^\d{4}$/.test(v) && Number(v) >= 1920 && Number(v) <= new Date().getFullYear(),
  money: (v) => /^\d+$/.test(v.replace(/[.,\s]/g, '')) && Number(v.replace(/[.,\s]/g, '')) <= 5000000
};
function qSetup(form, prefix) {
  $$('.q', form).forEach((q, i) => {
    const err = $(':scope > .f-err', q);
    if (!err) return;
    err.id = `${prefix}-err-${i}`;
    $$('input, textarea, select', q).forEach((el) => el.setAttribute('aria-describedby', err.id));
  });
  function qError(q) {
    const need = q.dataset.msg;
    if ((!need && !q.dataset.check) || q.closest('[hidden]')) return '';
    const fields = $$('input, textarea, select', q);
    const radios = fields.filter((f) => f.type === 'radio');
    const boxes = fields.filter((f) => f.type === 'checkbox');
    if (radios.length) return radios.some((r) => r.checked) ? '' : need;
    if (boxes.length) return boxes.every((b) => b.checked) ? '' : need;
    const v = fields[0].value.trim();
    if (!v) return need || '';
    if (q.dataset.check && !Q_CHECKS[q.dataset.check](v)) return q.dataset.bad;
    if (q.dataset.min && v.length < Number(q.dataset.min)) return q.dataset.bad;
    return '';
  }
  function showQ(q, msg) {
    const err = $(':scope > .f-err', q);
    if (err) err.textContent = msg;
    q.classList.toggle('has-err', !!msg);
    $$('input, textarea, select', q).forEach((el) => el.setAttribute('aria-invalid', msg ? 'true' : 'false'));
  }
  // Focuses the first invalid question
  function stepOk(step) {
    let first = null;
    $$('.q', step).forEach((q) => {
      const msg = qError(q);
      showQ(q, msg);
      if (msg && !first) first = q;
    });
    if (first) ($('input:not(:checked):not(:disabled), textarea, select', first) || $('input', first)).focus();
    return !first;
  }
  // clears the error once fixed
  const recheck = (e) => { const q = e.target.closest('.q'); if (q && q.classList.contains('has-err')) showQ(q, qError(q)); };
  form.addEventListener('input', recheck);
  form.addEventListener('change', recheck);
  return { qError, stepOk };
}

/* 2. List (adopt.html). Only "ready" pets unless "Hiện cả…" is
   ticked. Every filter goes into the URL so shared links keep it. */
if (ADOPT_PAGE === 'list') {
  const panel = $('#f-panel');
  const areaSel = $('#f-area');
  const state = { species: 'all', area: '', allStatus: false };
  if (['dog', 'cat', 'other'].includes(AQS.get('species'))) state.species = AQS.get('species');
  if ([...areaSel.options].some((o) => o.value && o.value === AQS.get('area'))) state.area = AQS.get('area');
  areaSel.value = state.area;
  // Panel filters also go into the URL; only known values are accepted
  const PANEL_QS = { age: 'age', sex: 'sex', health: 'health', fit: 'fit', fee: 'fee' };
  Object.entries(PANEL_QS).forEach(([name, key]) => {
    const want = (AQS.get(key) || '').split(',');
    $$(`input[name="${name}"]`, panel).forEach((i) => { i.checked = want.includes(i.value); });
  });
  state.allStatus = AQS.get('all') === '1';
  $('#f-all-status').checked = state.allStatus;
  if ($$('input:checked', panel).length) { panel.hidden = false; $('#f-more').setAttribute('aria-expanded', 'true'); }

  const checked = (name) => $$(`input[name="${name}"]:checked`, panel).map((i) => i.value);
  // Unknown age (created pet without a birth date) matches
  // no age group, so it only shows when age is not filtered
  const ageGroup = (months) => (typeof months !== 'number' ? '' : months < 12 ? 'young' : months <= 84 ? 'adult' : 'senior');
  function matches(p) {
    if (!state.allStatus && p.status !== 'ready') return false;
    if (state.species !== 'all' && p.species !== state.species) return false;
    if (state.area && p.province !== state.area) return false;
    const ages = checked('age');
    if (ages.length && !ages.includes(ageGroup(p.ageMonths))) return false;
    const sexes = checked('sex');
    if (sexes.length && !sexes.includes(p.sex)) return false;
    if (checked('health').some((k) => !p[k])) return false;
    if (checked('fit').some((k) => p.temper[k] !== 'yes')) return false;
    if (checked('fee').length && p.fee) return false;
    return true;
  }

  function paint() {
    const list = ADOPT_PETS.filter(matches);
    $('#a-grid').innerHTML = list.length ? html`${list.map((p) => aCard(p))}` : html`
      <div class="empty-state">
        <strong>Chưa có bé phù hợp</strong>
        <p class="muted">Thử bỏ bớt bộ lọc hoặc chọn khu vực khác.</p>
        <button type="button" class="btn btn--outline btn--sm" data-clear>Xóa bộ lọc</button>
      </div>`;
    $('#a-count').textContent = `${list.length} bé${state.allStatus ? '' : ' đang sẵn sàng tìm chủ'}`;
    const extra = $$('input:checked', panel).length;
    $('#f-count').hidden = !extra;
    $('#f-count').textContent = extra;
    $('#f-clear').hidden = !(extra || state.species !== 'all' || state.area || state.allStatus);
    $$('#f-species .seg__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.species === state.species)));
    const qs = new URLSearchParams();
    if (state.species !== 'all') qs.set('species', state.species);
    if (state.area) qs.set('area', state.area);
    Object.entries(PANEL_QS).forEach(([name, key]) => { const v = checked(name); if (v.length) qs.set(key, v.join(',')); });
    if (state.allStatus) qs.set('all', '1');
    try { history.replaceState(null, '', qs.toString() ? `?${qs}` : location.pathname); } catch (e) { /* file:// may block it */ }
  }

  $('#f-species').addEventListener('click', (e) => {
    const b = e.target.closest('[data-species]');
    if (!b) return;
    state.species = b.dataset.species;
    paint();
  });
  areaSel.addEventListener('change', () => { state.area = areaSel.value; paint(); });
  $('#f-all-status').addEventListener('change', (e) => { state.allStatus = e.target.checked; paint(); });
  panel.addEventListener('change', paint);
  $('#f-more').addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    $('#f-more').setAttribute('aria-expanded', String(!panel.hidden));
  });
  function clearAll() {
    Object.assign(state, { species: 'all', area: '', allStatus: false });
    areaSel.value = '';
    $('#f-all-status').checked = false;
    $$('input', panel).forEach((i) => { i.checked = false; });
    paint();
    $('#f-species .seg__btn').focus();   // the clear button hid
  }
  $('#f-clear').addEventListener('click', clearAll);
  $('#a-grid').addEventListener('click', (e) => { if (e.target.closest('[data-clear]')) clearAll(); });
  layoutToggle($('#a-view'), $('#a-grid'), 'adopt');
  if (AQS.get('removed')) showToast('Đã gỡ tin của bạn.');   // just removed a post on the detail page (paint() drops ?removed)
  paint();
}

/* 3. Detail (adopt-detail.html?id=). Draws once the store says whether the user already applied (mine);
   on a failed read it draws without that, and the apply page checks again. */
if (ADOPT_PAGE === 'detail') {
  const p = adoptPet(AQS.get('id'));
  (p ? AdoptApps.activeFor(p.id) : Promise.resolve(undefined)).then((mine) => setupDetail(p, mine), () => {
    showToast('Chưa tải được đơn nhận nuôi của bạn. Tải lại trang để thử lại.');
    setupDetail(p, undefined);
  });
}
function setupDetail(p, mine) {
  if (!p) {
    $('#d-missing').hidden = false;
    $('#d-crumb').textContent = 'Không tìm thấy';
  } else {
    const st = aStatus(p);
    const poster = ADOPT_POSTERS[p.poster];
    document.title = `Nhận nuôi ${p.name} – MyPet`;
    $('#d-crumb').textContent = p.name;
    $('#d-page').hidden = false;

    // Apply button, 5 cases: own post · not ready · already applied · logged out · can apply
    const cta = (() => {
      if (p.mine) return {
        btn: html`<button type="button" class="btn btn--outline btn--block" data-unpost>Gỡ tin</button>`,
        note: `Đây là tin bạn đăng ngày ${vnDay(p.createdAt)}. Đơn của người xin nhận nuôi sẽ hiện ở đây.`
      };
      if (p.status !== 'ready') return {
        btn: html`<button type="button" class="btn btn--primary btn--block" disabled>Nộp đơn nhận nuôi</button>`,
        note: html`${p.name} ${p.status === 'adopted' ? 'đã có chủ mới.' : 'đang điều trị, bên cho nuôi chưa nhận đơn.'} <a href="adopt.html">Xem các bé khác →</a>`
      };
      if (mine) return {
        btn: html`<a class="btn btn--primary btn--block" href="account.html?section=adoptions">Xem đơn của bạn</a>`,
        note: `Bạn đã nộp đơn cho ${p.name} ngày ${vnDay(mine.createdAt)}.`
      };
      if (!Account.loggedIn()) return {
        btn: html`<a class="btn btn--primary btn--block" href="${loginUrl(applyUrl(p))}">Nộp đơn nhận nuôi</a>`,
        note: 'Cần đăng nhập bằng số điện thoại đã xác minh.'
      };
      return { btn: html`<a class="btn btn--primary btn--block" href="${applyUrl(p)}">Nộp đơn nhận nuôi</a>`, note: '' };
    })();
    const applicants = p.applicants + (mine ? 1 : 0);

    $('#d-title').textContent = `Nhận nuôi ${p.name}`;   // page title for screen readers; the visible name is in the overview tab

    // Placeholders for now; the real gallery swaps the main photo on thumbnail click
    $('#d-gallery').innerHTML = html`
      <div class="agallery__main ph" style="background:${p.bg}">Ảnh ${p.name}<span class="ast ast--${st.cls} ast--lg">${st.label}</span></div>
      <div class="agallery__thumbs">${['Ảnh 2', 'Ảnh 3', 'Ảnh 4', '▶ Video'].map((t) => html`<span class="ph" style="background:${p.bg}">${t}</span>`)}</div>`;

    // The 6 tab panels (ids match tp-… in adopt-detail.html)
    const fit = (k) => ADOPT_TEMPER[p.temper[k]];
    const TABS = {
      'tong-quan': html`
        <h2 class="ainfo__name">${p.name}</h2>
        <p class="ainfo__kind">${p.kind} · ${p.sex} · ${p.age} · ${p.weight}</p>
        <p class="ainfo__area">${icon('i-pin', 'icon icon--sm')}${aArea(p)}</p>
        <ul class="ainfo__ticks">
          <li class="${p.vaccinated ? 'is-ok' : ''}">${p.vaccinated ? '✓ Đã tiêm phòng' : '○ Chưa tiêm phòng'}</li>
          <li class="${p.neutered ? 'is-ok' : ''}">${p.neutered ? '✓ Đã triệt sản' : '○ Chưa triệt sản'}</li>
          <li class="${p.petid ? 'is-ok' : ''}">${p.petid ? '✓ Có PetID: sổ tiêm chuyển theo bé' : '○ Chưa có PetID: chủ mới tạo sau khi đón bé'}</li>
        </ul>
        <div class="poster">
          <span class="poster__logo" aria-hidden="true">${icon('i-paw')}</span>
          <span class="poster__text">
            <span class="muted">Đăng bởi · ${poster.kind}</span>
            <strong>${poster.name}${poster.verified && html` <span class="a-ok">✓ Đã xác minh</span>`}</strong>
            ${poster.rehomed > 0 && html`<span class="muted">${poster.rehomed} bé đã tìm được chủ</span>`}
          </span>
        </div>`,
      'costs': html`
        <table class="cost">
          <tbody>${p.monthly.map(([k, v]) => html`<tr><th scope="row">${k}</th><td>${v}</td></tr>`)}</tbody>
          <tfoot><tr><th scope="row">Tổng khoảng</th><td>${p.monthlyTotal} / tháng</td></tr></tfoot>
        </table>
        <p class="know__note">Chưa gồm chi phí khám chữa khi bé ốm.</p>`,
      'y-te': html`
        <ul class="know__list">${p.medical.map((m) => html`<li>${m}</li>`)}</ul>
        <p class="fee"><strong>${p.fee ? `Phí hỗ trợ đề xuất: ${money(p.fee)}` : 'Không có phí hỗ trợ'}</strong>${p.fee > 0 && html`<span>Gồm: ${p.feeNote}</span>`}</p>
        ${p.fee > 0 && html`<p class="know__note">Hai bên tự thỏa thuận khi trao đổi; MyPet không thu hộ khoản này. Nên nhận biên nhận khi thanh toán.</p>`}`,
      'toilet': html`
        <dl class="know__dl">
          <dt>Rụng lông</dt><dd><span class="dots" aria-hidden="true">${'●'.repeat(p.care.shed)}${'○'.repeat(3 - p.care.shed)}</span> ${ADOPT_SHED[p.care.shed]}</dd>
          <dt>Chải lông / tắm</dt><dd>${p.care.groom}</dd>
          <dt>Đi vệ sinh</dt><dd>${p.care.toilet}</dd>
          <dt>Vận động</dt><dd>${p.care.move}</dd>
        </dl>`,
      'personality': html`
        <p>${p.temper.note}</p>
        <dl class="know__dl">
          <dt>Hợp trẻ nhỏ</dt><dd>${fit('kids')}</dd>
          <dt>Hợp mèo khác</dt><dd>${fit('cats')}</dd>
          <dt>Hợp chó khác</dt><dd>${fit('dogs')}</dd>
          <dt>Ăn uống / thuốc riêng</dt><dd>${p.temper.diet}</dd>
        </dl>`,
      'story': html`<p class="astory">${p.story}</p>`
    };
    Object.entries(TABS).forEach(([k, markup]) => { $(`#tp-${k}`).innerHTML = markup; });

    $('#d-dock').innerHTML = html`
      <div class="adock__row">
        ${cta.btn}
        <button type="button" class="a-act" id="d-save" aria-pressed="false">${icon('i-heart', 'icon icon--sm')}<span>Lưu</span></button>
        <button type="button" class="a-act" id="d-share">Chia sẻ</button>
      </div>
      <p class="muted">${applicants ? `${applicants} người đã nộp đơn` : 'Chưa có ai nộp đơn'}</p>
      ${cta.note && html`<p class="muted">${cta.note}</p>`}`;

    // Click, or arrow / Home / End keys on the tab row
    const tabBar = $('.atabs');
    const tabs = $$('[role="tab"]', tabBar);
    // When the tab row is narrower than its 6 tabs, fade the edge that still hides tabs
    const paintEdges = () => {
      tabBar.classList.toggle('fade-l', tabBar.scrollLeft > 2);
      tabBar.classList.toggle('fade-r', tabBar.scrollLeft + tabBar.clientWidth < tabBar.scrollWidth - 2);
    };
    tabBar.addEventListener('scroll', paintEdges);
    window.addEventListener('resize', paintEdges);
    paintEdges();
    function selectTab(tab, focus) {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        $(`#${t.getAttribute('aria-controls')}`).classList.toggle('is-on', on);
      });
      if (focus) tab.focus({ preventScroll: true });
      // Scroll the tab row (horizontally only) so the chosen tab and part of the next one show
      const left = tab.offsetLeft - tabBar.offsetLeft;
      const right = left + tab.offsetWidth;
      if (left < tabBar.scrollLeft + 40) tabBar.scrollLeft = left - 40;
      else if (right > tabBar.scrollLeft + tabBar.clientWidth - 40) tabBar.scrollLeft = right - tabBar.clientWidth + 40;
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => selectTab(t));
      t.addEventListener('keydown', (e) => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        selectTab(tabs[(to + tabs.length) % tabs.length], true);
      });
    });

    // Phones: sticky bottom button bar (CSS shows it at ≤ 760px only)
    const bar = $('#d-cta-bar');
    bar.innerHTML = html`<span class="cta-bar__name"><strong>${p.name}</strong>${aBadge(p)}</span>${cta.btn}`;
    bar.hidden = false;
    document.body.classList.add('has-cta-bar');

    // Save (demo: kept in the browser) and Share (copies the link)
    const SAVED = 'mypet_adopt_saved';
    const getSaved = () => readList(SAVED);
    const saveBtn = $('#d-save');
    const paintSave = () => {
      const on = getSaved().includes(p.id);
      saveBtn.setAttribute('aria-pressed', String(on));
      $('span', saveBtn).textContent = on ? 'Đã lưu' : 'Lưu';
    };
    saveBtn.addEventListener('click', () => {
      const list = getSaved();
      const on = !list.includes(p.id);
      writeJSON(SAVED, on ? [...list, p.id] : list.filter((x) => x !== p.id));
      paintSave();
      showToast(on ? `Đã lưu tin của ${p.name}.` : 'Đã bỏ lưu.');
    });
    paintSave();
    $('#d-share').addEventListener('click', () => {
      (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject())
        .then(() => showToast('Đã sao chép link tin này.'))
        .catch(() => showToast('Không sao chép được, bạn copy link trên thanh địa chỉ nhé.'));
    });

    // Own post: "Gỡ tin" button (under the tabs and in the phone bar). BACKEND: docs/api.md#adoption
    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-unpost]')) return;
      askConfirm(`Gỡ tin cho nuôi ${p.name}? Tin sẽ không còn hiện trong danh sách Nhận nuôi.`, { ok: 'Gỡ tin', danger: true }).then((ok) => {
        if (!ok) return;
        if (!AdoptPosts.remove(p.id)) { showToast('Chưa gỡ được tin: trình duyệt không cho lưu.'); return; }
        location.href = 'adopt.html?removed=1';
      });
    });
  }
}

/* 4. Application form (adopt-apply.html?id=…) */
// Builds once the store says whether the user already applied for this pet (mine).
if (ADOPT_PAGE === 'apply') {
  const p = adoptPet(AQS.get('id'));
  (p ? AdoptApps.activeFor(p.id) : Promise.resolve(undefined)).then((mine) => openApply(p, mine), () => {
    const gate = $('#ap-gate');
    gate.innerHTML = html`<h1 class="a-h2">Chưa tải được đơn nhận nuôi của bạn</h1><p>Tải lại trang để thử lại.</p>`;
    gate.hidden = false;
  });
}
function openApply(p, mine) {
  const gate = $('#ap-gate');
  const showGate = (markup) => { gate.innerHTML = markup; gate.hidden = false; };
  if (p) {
    $('#ap-crumb-pet').textContent = p.name;
    $('#ap-crumb-pet').href = detailUrl(p);
    document.title = `Nộp đơn nhận nuôi ${p.name} – MyPet`;
  } else {
    $('#ap-crumb-pet').textContent = 'Không tìm thấy';
  }

  if (!p) {
    showGate(html`<h1 class="a-h2">Không tìm thấy bé này</h1><p>Tin có thể đã bị gỡ hoặc đường link bị sai.</p>
      <a class="btn btn--primary btn--sm" href="adopt.html">Xem các bé đang chờ nhận nuôi</a>`);
  } else if (!Account.loggedIn()) {
    showGate(html`<h1 class="a-h2">Đăng nhập để nộp đơn nhận nuôi ${p.name}</h1>
      <p>Bên cho nuôi cần liên hệ được với bạn, nên MyPet chỉ nhận đơn từ tài khoản có số điện thoại đã xác minh.</p>
      <a class="btn btn--primary btn--sm" href="${loginUrl(applyUrl(p))}">Đăng nhập</a>
      <p class="muted demo-only">Bản demo: nhập số điện thoại đúng định dạng và mật khẩu bất kỳ, xong sẽ quay lại trang này.</p>`);
  } else if (p.mine) {
    showGate(html`<h1 class="a-h2">Đây là tin bạn đăng</h1><p>Bạn không cần nộp đơn nhận nuôi ${p.name}. Người xin sẽ nộp đơn vào tin này.</p>
      <a class="btn btn--primary btn--sm" href="${detailUrl(p)}">Xem tin của ${p.name}</a>`);
  } else if (p.status !== 'ready') {
    showGate(html`<h1 class="a-h2">${p.name} chưa nhận đơn</h1><p>Trạng thái hiện tại: <strong>${aStatus(p).label}</strong>.</p>
      <a class="btn btn--primary btn--sm" href="adopt.html">Xem các bé khác</a>`);
  } else if (mine) {
    showGate(html`<h1 class="a-h2">Bạn đã nộp đơn cho ${p.name}</h1><p>Nộp ngày ${vnDay(mine.createdAt)}, mã đơn ${mine.id}. Mỗi bé chỉ cần 1 đơn.</p>
      <a class="btn btn--primary btn--sm" href="account.html?section=adoptions">Xem đơn của bạn</a>`);
  } else {
    setupApply(p);
  }
}

function setupApply(p) {
  const form = $('#ap-form');
  const steps = $$('.rstep', form);
  const poster = ADOPT_POSTERS[p.poster];
  let current = 0;
  let media = [];   // names of the picked photo / video files

  $('#ap-page').hidden = false;
  $('#ap-title').textContent = `Nộp đơn nhận nuôi ${p.name}`;

  /* 4a. Right column: pet card and required conditions (sticky) */
  $('#ap-pet').innerHTML = html`
    <span class="preview__img ph" style="background:${p.bg}">Ảnh ${p.name}${aBadge(p)}</span>
    <h2 class="preview__name">${p.name}</h2>
    <p class="muted">${p.kind} · ${p.sex} · ${p.age} · ${aArea(p)}</p>
    <div class="req-mini"><strong>Điều kiện bắt buộc</strong><ul>${p.reqs.map((r) => html`<li>${REQ[r].text}</li>`)}</ul></div>
    <dl>
      <dt>Chi phí</dt><dd>≈ ${p.monthlyTotal} / tháng</dd>
      <dt>Phí hỗ trợ</dt><dd>${p.fee ? `${money(p.fee)} (hai bên thỏa thuận)` : 'Không có'}</dd>
      <dt>Đăng bởi</dt><dd>${poster.name}</dd>
    </dl>
    <a class="a-link" href="${detailUrl(p)}">Xem lại tin của ${p.name} →</a>`;

  /* 4b. Parts that depend on the pet */
  $('#sc-list').innerHTML = html`${p.reqs.map((r) => html`<label class="check check--a"><input type="checkbox" name="req-${r}"><span>${REQ[r].self}</span></label>`)}`;
  $('#ap-cost-hint').textContent = `(chi phí của ${p.name} ≈ ${p.monthlyTotal})`;
  $('#ap-safety-q').textContent = {
    cat: 'Ban công / cửa sổ có lưới an toàn',
    dog: 'Cổng / sân rào kín, bé không bị thả rông',
    other: 'Chuồng / lồng chắc chắn, an toàn cho bé'
  }[p.species];
  $('#ap-neuter').hidden = p.neutered;   // a neutered pet needs no neutering promise
  $('#ap-poster').textContent = poster.name;
  $('#ap-fee-note').innerHTML = html`${icon('i-shield', 'icon icon--sm')}<span>${p.fee
    ? html`Phí hỗ trợ của ${p.name}: <strong>${money(p.fee)}</strong> (bên cho nuôi đề xuất, gồm ${p.feeNote}). Hai bên tự thỏa thuận khi trao đổi, MyPet không thu hộ. Nên nhận biên nhận khi thanh toán.`
    : `${p.name} không có phí hỗ trợ.`}</span>`;
  // Attach PetIDs from the account's pets (ACCOUNT_PETS; every pet has one, deleted pets are gone)
  const withId = ACCOUNT_PETS.filter((x) => x.petId);
  $('#ap-petids').innerHTML = html`${withId.map((x) => html`<label class="opt"><input type="checkbox" name="petids" value="${x.id}"><span>${x.name} · ${[x.speciesLabel, x.breed, x.age].filter(Boolean).join(' · ')}</span></label>`)}`;
  $('#ap-petid-wrap').hidden = !withId.length;

  // Prefill from the owner profile
  const me = Account.get();
  const pre = { fullName: me.ownerName, birthYear: (me.ownerBirthday || '').slice(0, 4), phone: me.ownerPhone, province: me.ownerProvince, ward: me.ownerWard };
  let filled = 0;
  Object.entries(pre).forEach(([k, v]) => { if (v) { form.elements[k].value = v; filled += 1; } });
  $('#ap-prefill').hidden = !filled;

  // Renting shows the extra "Chủ nhà / ban quản lý đã đồng ý" field
  $$('input[name="owner"]', form).forEach((r) => r.addEventListener('change', () => {
    $('#ap-landlord').hidden = form.elements.owner.value !== 'Đi thuê';
  }));

  // Home photos / videos: up to 3; the demo only shows file names. BACKEND: upload on submit.
  $('#ap-media').addEventListener('change', (e) => {
    const files = [...e.target.files];
    if (files.length > 3) showToast('Chỉ nhận tối đa 3 ảnh / video, đã lấy 3 file đầu.');
    media = files.slice(0, 3).map((f) => f.name);
    $('#ap-media-list').innerHTML = html`${media.map((n) => html`<li>${n}</li>`)}`;
  });

  /* 4c. Per-question checks (qSetup in section 1, shared with the rehoming form) */
  const Q = qSetup(form, 'ap');
  const stepOk = () => Q.stepOk(steps[current]);

  /* 4d. Steps */
  function showStep(i, focus = true) {
    current = i;
    paintSteps(i, { steps, stepper: '#ap-stepper', back: '#ap-back', next: '#ap-next', submit: '#ap-submit' });
    if (i === steps.length - 1) paintSummary();
    if (focus) {
      const legend = $(':scope > legend', steps[i]);
      legend.tabIndex = -1;
      legend.focus();   // screen readers read the new step name; the page scrolls to the step
    }
  }
  const next = () => { if (stepOk()) showStep(current + 1); };
  $('#ap-next').addEventListener('click', next);
  $('#ap-back').addEventListener('click', () => showStep(current - 1));

  // Last step: summary to review before sending
  const val = (k) => (form.elements[k] ? String(form.elements[k].value || '').trim() : '');
  function paintSummary() {
    const rows = [
      ['Họ tên', `${val('fullName')} · sinh năm ${val('birthYear')}`],
      ['Liên hệ', `${val('phone')} · ${val('ward')}, ${val('province')}`],
      ['Công việc', val('job')],
      ['Chi mỗi tháng', val('budget')],
      ['Khi bé ốm', val('vetBudget')],
      ['Chỗ ở', `${val('home')} · ${val('owner')}${val('owner') === 'Đi thuê' ? ' (chủ nhà đã đồng ý)' : ''}`],
      ['An toàn', `${$('#ap-safety-q').textContent}: ${val('safety')}`],
      ['Ở nhà một mình', val('alone')],
      ['Khi vắng nhà', val('away')],
      ['Ảnh / video', media.length ? `${media.length} file` : 'Chưa gửi'],
      ['PetID đính kèm', $$('input[name="petids"]:checked', form).map((i) => accountPet(i.value).name).join(', ') || 'Không']
    ];
    $('#ap-summary').innerHTML = html`${rows.map(([k, v]) => html`<dt>${k}</dt><dd>${v || '—'}</dd>`)}`;
  }
  // The optional PetID part shares the summary step, so ticking redraws the summary
  form.addEventListener('change', () => { if (current === steps.length - 1) paintSummary(); });

  /* 4e. Submit */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (current !== steps.length - 1) { next(); return; }   // Enter on steps 1–2 means "Tiếp tục"
    if (!stepOk()) return;
    const answers = {};
    ['fullName', 'birthYear', 'phone', 'province', 'ward', 'job', 'budget', 'vetBudget', 'home', 'owner', 'safety',
      'alone', 'away', 'behavior', 'experience', 'pastPets', 'social', 'message'].forEach((k) => { answers[k] = val(k); });
    answers.petids = $$('input[name="petids"]:checked', form).map((i) => i.value);
    answers.media = media;
    const app = {
      id: `NN-${Date.now().toString(36).slice(-6).toUpperCase()}`,
      petId: p.id, status: 'in-review', createdAt: new Date().toISOString(), answers
    };
    // BACKEND: docs/api.md#adoption
    if (!AdoptApps.add(app)) { showToast('Chưa gửi được đơn: trình duyệt không cho lưu.'); return; }

    form.hidden = true;
    const done = $('#ap-done');
    done.innerHTML = html`
      <span class="done-icon">${icon('i-check', 'icon icon--lg')}</span>
      <h1 id="ap-done-title">Đã gửi đơn nhận nuôi ${p.name}</h1>
      <p>Mã đơn <strong>${app.id}</strong> · Trạng thái: <span class="st-pill">${ADOPT_APP_STEPS[0].label}</span></p>
      <p>${poster.name} sẽ đọc đơn và liên hệ bạn qua số ${answers.phone}. Bạn theo dõi trạng thái đơn trong trang Tài khoản.</p>
      <div class="btn-row">
        <a class="btn btn--primary" href="account.html?section=adoptions">Xem đơn của tôi</a>
        <a class="btn btn--outline" href="adopt.html">Xem thêm bé khác</a>
      </div>`;
    done.hidden = false;
    done.focus();
  });

  showStep(0, false);
}

/* 5. Rehoming post form (adopt-post.html, 3 steps: pet & area → care & personality → conditions & fee). Species, breed, age, weight and PetID come from the chosen ACCOUNT_PETS entry. On submit the post goes into AdoptPosts and shows first on the adoption list, marked "Tin của bạn". ?pet=milo preselects a pet.
   BACKEND: docs/api.md#adoption */
if (ADOPT_PAGE === 'post') {
  if (!Account.loggedIn()) {
    const gate = $('#po-gate');
    gate.innerHTML = html`<h1 class="a-h2">Đăng nhập để đăng tin cho nuôi</h1>
      <p>Tin cho nuôi gắn với hồ sơ thú cưng trong tài khoản của bạn, nên cần đăng nhập trước.</p>
      <a class="btn btn--primary btn--sm" href="${loginUrl('adopt-post.html' + location.search)}">Đăng nhập</a>
      <p class="muted demo-only">Bản demo: nhập số điện thoại đúng định dạng và mật khẩu bất kỳ, xong sẽ quay lại trang này.</p>`;
    gate.hidden = false;
  } else {
    AdoptPosts.list().then(setupPost, () => {
      const gate = $('#po-gate');
      gate.innerHTML = html`<h1 class="a-h2">Chưa tải được tin bạn đang đăng</h1><p>Tải lại trang để thử lại.</p>`;
      gate.hidden = false;
    });
  }
}

// myPosts: the user's own posts (AdoptPosts.list()), one per pet
function setupPost(myPosts) {
  const byPet = (id) => myPosts.find((x) => x.fromPet === id);
  const form = $('#po-form');
  const F = form.elements;
  const steps = $$('.rstep', form);
  const me = Account.get();
  let current = 0;
  $('#po-page').hidden = false;

  /* 5a. Pet cards. A pet with a post is locked (one post per pet), with a link to it. */
  const posted = ACCOUNT_PETS.map((x) => byPet(x.id)).filter(Boolean);
  $('#po-pets').innerHTML = html`${ACCOUNT_PETS.map((x) => {
    const has = byPet(x.id);
    return html`
      <label class="choice choice--text po-pet">
        <input type="radio" name="pet" value="${x.id}"${!!has && html` disabled`}>
        ${petPic(x, 'po-pet__img')}
        <span><strong>${x.name}</strong><em>${x.speciesLabel} · ${x.breed} · ${x.age}</em>
          ${!!has && html`<em class="po-pet__note">Đang có tin đăng</em>`}</span>
      </label>`;
  })}`;
  if (posted.length) {
    $('#po-pets').insertAdjacentHTML('afterend', html`<p class="muted">Tin bạn đang đăng: ${html.join(posted.map((p) => html`<a href="${detailUrl(p)}">${p.name}</a>`), ', ')}.
      ${posted.length === ACCOUNT_PETS.length ? 'Tất cả các bé đều đã có tin; gỡ tin cũ ở trang chi tiết nếu muốn đăng lại.' : ''}</p>`);
  }
  const want = accountPet(AQS.get('pet'));
  if (want && !byPet(want.id)) $(`#po-pets input[value="${want.id}"]`).checked = true;

  // Prefill the area from the owner profile
  if ([...F.province.options].some((o) => o.value && o.value === me.ownerProvince)) F.province.value = me.ownerProvince;
  if (me.ownerWard) F.ward.value = me.ownerWard;

  /* 5b. Required conditions: pick from the shared list (REQ), plus "Chỉ
     giao trong <tỉnh>" for the chosen province, plus up to 3 custom lines */
  const BASE_REQS = ['consent', 'screens', 'fence', 'vaccinatedPets', 'someoneHome'];
  $('#po-reqs').innerHTML = html`${BASE_REQS.map((k) => html`<label class="check check--a"><input type="checkbox" name="reqs" value="${k}"${k === 'consent' && html` checked`}><span>${REQ[k].text}</span></label>`)}
    <label class="check check--a"><input type="checkbox" name="areaReq" checked><span id="po-area-text"></span></label>`;
  const lines = (v, max) => v.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, max);
  const feeValue = () => { const v = F.fee.value.replace(/[.,\s]/g, ''); return /^\d+$/.test(v) ? Math.min(Number(v), 5000000) : 0; };
  function reqTexts() {
    const area = ADOPT_AREA_REQ[F.province.value];
    return [
      ...$$('input[name="reqs"]:checked', form).map((i) => REQ[i.value].text),
      ...(area && F.areaReq.checked ? [REQ[area].text] : []),
      ...lines(F.otherReqs.value, 3)
    ];
  }

  // Species hints for the toilet / exercise fields
  const HINTS = {
    cat: ['VD: Đã dùng khay cát', 'VD: Chủ yếu trong nhà'],
    dog: ['VD: Đi vệ sinh khi được dắt ra ngoài', 'VD: Cần dắt đi dạo 2 lần mỗi ngày'],
    other: ['VD: Đã dùng khay trong chuồng', 'VD: Thả chơi ngoài chuồng 2–3 giờ mỗi ngày']
  };

  /* 5c. Build one post, in the same shape as an ADOPT_PETS entry */
  function build() {
    const x = accountPet(F.pet.value);
    if (!x) return null;
    const id = `mine-${x.id}`;
    const area = ADOPT_AREA_REQ[F.province.value];
    const custom = lines(F.otherReqs.value, 3).map((text, i) => ({ key: `${id}-${i}`, text: text.slice(0, 120) }));
    const vacc = F.vaccinated.value === 'yes';
    const neut = F.neutered.value === 'yes';
    const fee = feeValue();
    return {
      id, fromPet: x.id, name: x.name, species: x.species, kind: `${x.speciesLabel} ${x.breed}`,
      sex: x.sex, age: x.age, ageMonths: x.ageMonths, weight: x.weight,
      status: 'ready', province: F.province.value || '[Tỉnh / thành]', ward: F.ward.value.trim() || '[Phường / xã]', bg: x.bg,
      vaccinated: vacc, neutered: neut, petid: !!x.petId,
      medical: [F.vaccinated.value ? (vacc ? 'Đã tiêm phòng đủ theo tuổi' : 'Chưa tiêm phòng đủ') : '', F.neutered.value ? (neut ? 'Đã triệt sản' : 'Chưa triệt sản') : '', ...lines(F.medical.value, 6)].filter(Boolean),
      // "Thức ăn hạt – 200–250k" → ['Thức ăn hạt', '200–250k'] (split on a spaced dash or a colon)
      monthly: lines(F.monthly.value, 6).map((l) => { const [k, ...v] = l.split(/\s+[–-]\s+|:\s*/); return [k, v.join(' – ') || '—']; }),
      monthlyTotal: F.monthlyTotal.value.trim() || '…',
      fee, feeNote: fee ? F.feeNote.value.trim() : '',
      care: { shed: Number(F.shed.value) || 2, groom: F.groom.value.trim() || 'Chưa ghi', toilet: F.toilet.value.trim() || 'Chưa ghi', move: F.move.value.trim() || 'Chưa ghi' },
      temper: { note: F.temper.value.trim(), kids: F.kids.value, cats: F.cats.value, dogs: F.dogs.value, diet: F.diet.value.trim() || 'Không' },
      reqs: [...$$('input[name="reqs"]:checked', form).map((i) => i.value), ...(area && F.areaReq.checked ? [area] : []), ...custom.map((r) => r.key)],
      customReqs: custom,
      story: F.story.value.trim(),
      createdAt: new Date().toISOString()
    };
  }

  /* 5d. Right column: preview card (as in the list) and required conditions */
  function paint() {
    const area = ADOPT_AREA_REQ[F.province.value];
    $('#po-area-text').textContent = area ? REQ[area].text : 'Chỉ giao trong tỉnh / thành đã chọn ở bước 1';
    $('#po-fee-note').hidden = !feeValue();
    const p = build();
    if (p) {
      F.toilet.placeholder = HINTS[p.species][0];
      F.move.placeholder = HINTS[p.species][1];
    }
    $('#po-card').innerHTML = p ? aCard({ ...p, mine: true }, true) : html`<div class="po-empty ph">Chọn bé ở bước 1 để xem trước tin</div>`;
    const texts = reqTexts();
    $('#po-req-mini').innerHTML = html`<strong>Điều kiện bắt buộc</strong>${texts.length ? html`<ul>${texts.map((t) => html`<li>${t}</li>`)}</ul>` : html`<p>Chưa chọn điều kiện nào.</p>`}`;
  }
  form.addEventListener('input', paint);
  form.addEventListener('change', paint);

  /* 5e. Checks (qSetup in section 1) and steps */
  const Q = qSetup(form, 'po');
  function showStep(i, focus = true) {
    current = i;
    paintSteps(i, { steps, stepper: '#po-stepper', back: '#po-back', next: '#po-next', submit: '#po-submit' });
    if (focus) {
      const legend = $(':scope > legend', steps[i]);
      legend.tabIndex = -1;
      legend.focus();   // screen readers read the new step name; the page scrolls to the step
    }
  }
  const next = () => { if (Q.stepOk(steps[current])) showStep(current + 1); };
  $('#po-next').addEventListener('click', next);
  $('#po-back').addEventListener('click', () => showStep(current - 1));

  /* 5f. Submit */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (current !== steps.length - 1) { next(); return; }   // Enter on steps 1–2 means "Tiếp tục"
    if (!Q.stepOk(steps[current])) return;
    const post = build();
    if (!AdoptPosts.add(post)) { showToast('Chưa đăng được tin: trình duyệt không cho lưu.'); return; }   // BACKEND: docs/api.md#adoption
    form.hidden = true;
    $('#po-aside').hidden = true;
    const done = $('#po-done');
    done.innerHTML = html`
      <span class="done-icon">${icon('i-check', 'icon icon--lg')}</span>
      <h1 id="po-done-title">Đã đăng tin cho ${post.name}</h1>
      <p>Tin hiện ở đầu danh sách Nhận nuôi với nhãn <strong>Tin của bạn</strong>. Người xin đọc điều kiện, tự kiểm tra rồi mới nộp đơn; bạn đọc đơn và trao đổi trước khi bàn giao.</p>
      <p class="muted">MyPet kiểm duyệt tin trước khi hiện công khai.<span class="demo-only"> Bản demo: tin chỉ lưu trong trình duyệt này.</span></p>
      <div class="btn-row">
        <a class="btn btn--primary" href="${detailUrl(post)}">Xem tin</a>
        <a class="btn btn--outline" href="adopt.html">Về trang Nhận nuôi</a>
      </div>`;
    done.hidden = false;
    done.focus();
  });

  paint();
  showStep(0, false);
}
