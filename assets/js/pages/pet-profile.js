/* 4. Profile page (pet-profile.html?pet=…). Needs login: every way in (header button, breadcrumbs, old
   my-pets.html links, a typed URL) goes to login.html, which comes back here with the same ?pet=…. */
if ($('[data-profile="detail"]') && !Account.loggedIn()) {
  $('main').hidden = true;   // nothing of the sample pets shows while the browser leaves
  location.replace(loginUrl(`pet-profile.html${location.search}`));
}
if ($('[data-profile="detail"]') && Account.loggedIn()) {
  // Selected pet: ?pet=… in the URL, else the last viewed pet (mypet_last_pet), else the first one
  const LAST_PET_KEY = 'mypet_last_pet';
  const lastPet = () => { try { return localStorage.getItem(LAST_PET_KEY); } catch (e) { return null; } };
  const rememberPet = (id) => { try { localStorage.setItem(LAST_PET_KEY, id); } catch (e) { /* storage blocked: ignore */ } };
  let pet = accountPet(new URLSearchParams(location.search).get('pet')) || accountPet(lastPet()) || ACCOUNT_PETS[0];
  rememberPet(pet.id);
  // The open pet's data, loaded through PetData by selectPet (4a). null until the first load; the tab panels
  // stay inert until then. rec = shots, weights, history, ticked tasks · care = diary, reminders, visit / medicine / test records.
  let rec = null;
  let care = null;
  const uploads = {};   // documents uploaded during this visit (demo, not saved)
  const sample = () => PET_SAMPLE[pet.id] || { vaccines: [], visits: [], weights: [], docs: [], log: [] };

  // Device-time dates: isoDay in util.js
  const pad = (n) => String(n).padStart(2, '0');
  const today = () => isoDay();
  const vnDate = (iso) => iso.split('-').reverse().join('/');
  const vnNum = (n) => String(n).replace('.', ',');
  const stamp = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : `${vnDate(isoDay(d))} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const parseKg = PetRules.kg;   // data.js: '28,2' → 28.2, bad input → 0
  const firstChar = (s) => Array.from(s)[0] || '?';
  const row = (k, v) => html`<dt>${k}</dt><dd>${v}</dd>`;
  // An empty fact (overview, identity) shows "+ Thêm": it opens Sửa hồ sơ with that field focused (data-edit-field = form field name)
  const addFact = (field, what) => html`<button type="button" class="btn-link pp-fact__add" data-edit-field="${field}" aria-label="Thêm ${what}">+ Thêm</button>`;
  const PIC_CAM = html`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>`;
  const copyText = (text, okMsg) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
    .then(() => showToast(okMsg)).catch(() => showToast(text));

  function addLog(text) {
    rec.log.unshift({ at: new Date().toISOString(), text });
    rec.log = rec.log.slice(0, 50);
  }
  // Every save may change the most urgent task, so the strip under the name follows (paintNext, 4b)
  const saveRec = () => { const ok = PetData.save(pet.id, 'record', rec); paintNext(); return ok; };
  const saveCare = () => { const ok = PetData.save(pet.id, 'care', care); if (ok) paintNext(); return ok; };   // false = browser refused to store (full…)
  // Deleting own entries is immediate, with an Undo toast (no prompt). After
  // switching pets, rec / care belong to the other pet, so Undo is refused.
  function undoToast(msg, restore) {
    const id = pet.id;
    showToast(msg, { undo: () => (pet.id === id ? restore() : showToast('Đã chuyển sang bé khác nên không hoàn tác được.')) });
  }
  const putBack = (list, item, at) => { if (!list.some((x) => x.id === item.id)) list.splice(Math.min(Math.max(at, 0), list.length), 0, item); return list; };

  // 4a. Pet chips above the profile, the only pet switcher on the page: same pets and order as everywhere.
  // Picking one switches the profile without a reload and sets ?pet=…. Shows PP_RAIL_MAX pets; past that the
  // open pet takes the last slot when it would be cut, and "Tất cả (N)" links to the full list with search
  // (account.html?section=pets, account.js 7a). With one pet there is nothing to switch:
  // the row hides and "Thêm bé" moves to the "⋯" menu.
  const PP_RAIL_MAX = 5;
  function paintRail() {
    $('#pp-rail').hidden = ACCOUNT_PETS.length < 2;
    $('#pp-add-item').hidden = ACCOUNT_PETS.length > 1;
    $$('[data-sort-open]').forEach((b) => { b.hidden = ACCOUNT_PETS.length < 2; });
    let shown = ACCOUNT_PETS.slice(0, PP_RAIL_MAX);
    if (!shown.includes(pet)) shown = shown.slice(0, -1).concat(pet);
    const more = ACCOUNT_PETS.length > PP_RAIL_MAX;
    $('#pp-rail-list').innerHTML = html`${shown.map((p) => html`
      <li><a class="pp-rail__pet" href="pet-profile.html?pet=${p.id}" data-pet="${p.id}"${p.id === pet.id ? html` aria-current="page"` : ''}>
        ${petPic(p, 'pp-rail__img')}<span class="pp-rail__name">${p.name}</span></a></li>`)}${more ? html`<li><a class="pp-rail__pet pp-rail__more" href="account.html?section=pets"><span class="pp-rail__name">Tất cả (${ACCOUNT_PETS.length})</span></a></li>` : ''}<li><a class="link-strong pp-rail__add" href="add-pet.html" title="Thêm bé"><span aria-hidden="true">+</span><span class="pp-rail__add-text">Thêm bé</span></a></li>`;
  }
  // 4a'. Reorder pets (a dialog, so it also works when the list is a phone row): drag ⠿ with mouse or
  // finger, or ↑ ↓ buttons for keyboards. Saved in mypet_pet_order; data.js applies the order on every page.
  const sortDlg = $('#pp-sort-dlg');
  const sortList = $('#pp-sort-list');
  let sortIds = [];
  let drag = null;
  function paintSort(focusId, dir) {
    sortList.innerHTML = html`${sortIds.map((id, i) => {
      const p = accountPet(id);
      return html`
      <li class="sort-item" data-id="${id}">
        <span class="sort-item__grip" aria-hidden="true" title="Kéo để đổi chỗ">⠿</span>
        ${petPic(p, 'sort-item__img')}
        <span class="sort-item__name"><strong>${p.name}</strong><span>${p.speciesLabel} · ${p.breed}</span></span>
        <button type="button" class="sort-item__btn" data-move="-1" aria-label="Đưa ${p.name} lên"${i === 0 ? html` disabled` : ''}>↑</button>
        <button type="button" class="sort-item__btn" data-move="1" aria-label="Đưa ${p.name} xuống"${i === sortIds.length - 1 ? html` disabled` : ''}>↓</button>
      </li>`;
    })}`;
    if (!focusId) return;
    const li = sortList.querySelector(`[data-id="${focusId}"]`);   // id came through accountPet(), so it is a real pet id
    (li.querySelector(`[data-move="${dir}"]:not([disabled])`) || li.querySelector('[data-move]:not([disabled])')).focus();
  }
  const sayPlace = (id) => { $('#pp-sort-live').textContent = `${accountPet(id).name}: vị trí ${sortIds.indexOf(id) + 1} / ${sortIds.length}.`; };
  $$('[data-sort-open]').forEach((b) => b.addEventListener('click', () => {
    setMenu(false);
    sortIds = ACCOUNT_PETS.map((p) => p.id);
    $('#pp-sort-live').textContent = '';
    paintSort();
    sortDlg.showModal();
  }));
  sortList.addEventListener('click', (e) => {
    const b = e.target.closest('[data-move]');
    if (!b) return;
    const id = b.closest('li').dataset.id;
    const i = sortIds.indexOf(id);
    const j = i + Number(b.dataset.move);
    if (j < 0 || j >= sortIds.length) return;
    [sortIds[i], sortIds[j]] = [sortIds[j], sortIds[i]];
    paintSort(id, b.dataset.move);
    sayPlace(id);
  });
  sortList.addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('.sort-item__grip');
    if (!grip || e.button > 0) return;
    e.preventDefault();
    drag = grip.closest('li');
    drag.classList.add('is-dragging');
  });
  // Listen on document: the dragged row moves in the DOM, and releasing outside the list still ends the drag.
  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const over = [...sortList.children].find((li) => {
      const r = li.getBoundingClientRect();
      return li !== drag && e.clientY >= r.top && e.clientY <= r.bottom;
    });
    if (!over) return;
    const r = over.getBoundingClientRect();
    sortList.insertBefore(drag, e.clientY < r.top + r.height / 2 ? over : over.nextSibling);
  });
  const endDrag = () => {
    if (!drag) return;
    const id = drag.dataset.id;
    drag = null;
    sortIds = [...sortList.children].map((li) => li.dataset.id);
    paintSort();
    sayPlace(id);
  };
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);
  sortDlg.addEventListener('close', () => moreBtn.focus());   // its opener sits in the closed "⋯" menu
  $('#pp-sort-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!writeJSON(PET_ORDER_KEY, sortIds)) { showToast('Trình duyệt không cho lưu. Bạn thử xóa bớt dữ liệu cũ.'); return; }   // BACKEND: docs/api.md#pets
    applyPetOrder(sortIds);
    paintRail();
    sortDlg.close();
    showToast('Đã lưu thứ tự các bé.');
  });

  // Loading a pet: record and care come through PetData (cached, so a pet seen before shows at once).
  // pet, rec and care change together only once both have arrived: a click during the wait still acts on the
  // pet on screen, and a slow answer for an earlier pick never replaces a later one (loadSeq). Returns a Promise.
  let loadSeq = 0;
  const ppMain = $('.pp-main');
  const panels = $$('#pet-tabs ~ .tab-panel');
  panels.forEach((p) => { p.inert = true; });   // nothing to act on before the first load
  function selectPet(id) {
    const next = accountPet(id) || ACCOUNT_PETS[0];
    const seq = ++loadSeq;
    ppMain.setAttribute('aria-busy', 'true');
    return Promise.all([PetData.get(next.id, 'record'), PetData.get(next.id, 'care')]).then(([r, c]) => {
      if (seq !== loadSeq) return;
      pet = next; rec = r; care = c;
      rememberPet(pet.id);
      // The rail is redrawn (past PP_RAIL_MAX its set of pets can change); keep focus on the picked pet
      const inRail = !!document.activeElement?.closest?.('#pp-rail');
      paintRail();
      if (inRail) $(`#pp-rail [data-pet="${pet.id}"]`)?.focus();   // pet.id came through accountPet()
      setMenu(false);
      setShare(false);
      paintPet();
      panels.forEach((p) => { p.inert = false; });
      ppMain.removeAttribute('aria-busy');
    }, () => {
      if (seq !== loadSeq) return;
      ppMain.removeAttribute('aria-busy');
      showToast(`Chưa tải được hồ sơ ${next.name}. Bạn thử lại sau.`);
    });
  }
  // Picking a pet on the rail: switch without a reload
  $('#pp-rail').addEventListener('click', (e) => {
    const a = e.target.closest('[data-pet]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;   // Ctrl + click opens a new tab like a normal link
    e.preventDefault();
    if (a.dataset.pet !== pet.id) {
      try { history.pushState(null, '', `?pet=${a.dataset.pet}`); } catch (err) { location.href = a.href; return; }   // some browsers block it on file://: reload instead
      selectPet(a.dataset.pet);
    }
  });
  window.addEventListener('popstate', () => selectPet(new URLSearchParams(location.search).get('pet')));

  // 4b. Profile header: photo, name, species · breed · age, PetID. The last update shows on the history box (documents tab).
  // Pending transfer: one line with the new owner and a cancel button. Drawn when Transfers.list()
  // resolves, only if the same pet is still open; on a failed read the bar stays hidden.
  let shownTransfer = null;
  function paintTransferBar() {
    const p = pet;
    return Transfers.list().then((all) => {
      if (p !== pet) return;
      shownTransfer = all.find((t) => t.pet === p.id) || null;
      const tr = shownTransfer;
      const bar = $('#pp-transfer-bar');
      bar.hidden = !tr;
      bar.innerHTML = tr ? html`<span>Đang chuyển ${p.name} cho <strong>${tr.name || 'chủ mới'}</strong>, chờ xác nhận</span>
        <button type="button" class="btn-link" data-tr-cancel>Hủy yêu cầu</button>` : '';
    }, () => { if (p === pet) { shownTransfer = null; $('#pp-transfer-bar').hidden = true; } });
  }
  function paintHead() {
    const photo = $('#pp-photo');
    photo.innerHTML = html`${petPic(pet, 'pp-head__pic')}<span class="pp-head__cam" aria-hidden="true">${PIC_CAM}</span>`;
    photo.setAttribute('aria-label', `Đổi ảnh của ${pet.name}`);
    $('#pp-name').textContent = pet.name;
    $('#pp-kind').innerHTML = html.join([pet.speciesLabel, pet.breed, html`<span>${pet.age}</span>`], ' · ');   // the age span never breaks mid-phrase
    // Last update: the newest own change, else the newest sample history entry
    const lastDay = rec.log[0] ? isoDay(new Date(rec.log[0].at)) : (sample().log[0] || [''])[0];
    const ago = lastDay ? Math.round((new Date(today()) - new Date(lastDay)) / 864e5) : 0;
    $('#pp-updated').textContent = lastDay ? `Cập nhật ${ago <= 0 ? 'hôm nay' : ago === 1 ? 'hôm qua' : ago <= 60 ? `${ago} ngày trước` : vnDate(lastDay)}` : '';
    paintTransferBar();
    paintNext();
    $('#pp-id').innerHTML = html`<span>Mã PetID</span><span class="pp-code" title="${pet.petId}">${shortPetId(pet.petId)}</span><button type="button" class="btn-link" data-copy-id aria-label="Sao chép mã PetID đầy đủ">Sao chép</button>`;
    $('#pp-transfer').href = `pet-transfer.html?pet=${pet.id}`;
    $('#pp-lost').href = `lost-report.html?pet=${pet.id}`;
    $('#pp-adopt').href = `adopt-post.html?pet=${pet.id}`;
    $('#pp-cost-link').href = `pet-expenses.html?pet=${pet.id}`;
    $('#pp-cost-add').href = `pet-expenses.html?pet=${pet.id}&add=1`;
    $('#pp-cal-link').href = `pet-calendar.html?pet=${pet.id}`;
  }
  // Strip under the name: the most urgent open task (due within 7 days, today or overdue), on every tab.
  // nextCare() = the same pick as the home card and the care calendar, from the record and care already loaded.
  function paintNext() {
    const t = nextCare(pet.id, rec, care);
    const box = $('#pp-next');
    box.hidden = !t || t.level !== 'urgent';
    if (box.hidden) { box.innerHTML = ''; return; }
    const type = SHOT_TYPES.find((x) => HEALTH_TYPES[x].kind === t.kind);
    const act = t.kind === 'vaccine' || t.kind === 'visit' ? html`<a class="btn btn--primary btn--sm" href="vet-booking.html?pet=${pet.id}">Đặt lịch</a>`
      : type ? html`<button type="button" class="btn btn--primary btn--sm" data-log-shot="${type}">Ghi lại</button>`
      : html`<button type="button" class="btn btn--outline btn--sm" data-show-todo>Xem việc</button>`;
    box.innerHTML = html`${icon('i-bell', 'icon')}<p><strong>${t.title}</strong><span>Hạn ${ddmm(t.date)} · ${t.due}</span></p>${act}`;
  }
  ppMain.addEventListener('click', (e) => {
    const b = e.target.closest('[data-log-shot]');
    if (b) { selectTab($('#t-health'), false); openRec(b.dataset.logShot, b.dataset.shotName || ''); }
    if (e.target.closest('[data-show-todo]')) { selectTab($('#t-ov'), false); $('#h-todo').focus(); }
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-copy-id]')) copyText(pet.petId, 'Đã sao chép mã PetID.');
  });
  $('#pp-transfer-bar').addEventListener('click', (e) => {
    const tr = e.target.closest('[data-tr-cancel]') && shownTransfer;
    if (!tr) return;
    const p = pet;
    cancelTransfer(tr, p.name).then((ok) => {
      if (!ok) return;
      showToast(`Đã hủy yêu cầu chuyển. ${p.name} vẫn ở trong hồ sơ của bạn.`);
      return paintTransferBar().then(() => $('#pp-name').focus());
    });
  });

  // 4c. Tabs (arrow keys, Home, End)
  const tabs = $$('#pet-tabs [role="tab"]');
  function selectTab(tab, focus = true) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    const open = tab.getAttribute('aria-controls');
    if (stalePanels.has(open)) refreshPanels(open);   // drawn only now that it shows (4i)
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1 + tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      selectTab(tabs[to % tabs.length]);
    });
  });

  // 4d. Overview tab: pet facts, upcoming tasks. Chi phí tab: cost of the month (paintCost).
  // Shots and upcoming tasks come from pet-common.js section 3 (shared with the care calendar).
  const vacList = () => petVaccines(pet.id, rec);
  const todoList = () => petTodos(pet.id, rec);

  // Own reminders: due by device time → due label and urgency (same colours as upcoming tasks)
  function remindDue(at) {
    const ms = new Date(at) - new Date();
    const day = at.slice(0, 10);
    const tmr = new Date(); tmr.setDate(tmr.getDate() + 1);
    if (ms < 0) return ['Quá hạn', 'urgent'];
    if (day === today()) return [`Hôm nay ${at.slice(11, 16)}`, 'urgent'];
    if (day === isoDay(tmr)) return [`Ngày mai ${at.slice(11, 16)}`, 'soon'];
    const days = Math.round((new Date(day) - new Date(today())) / 864e5);
    return [`Còn ${days} ngày`, days <= 7 ? 'soon' : 'ok'];
  }
  const remindersSorted = () => care.reminders.slice().sort((a, b) => (a.done - b.done) || a.at.localeCompare(b.at));
  function remindHTML(r) {
    const [due, level] = r.done ? ['Đã xong', 'later'] : remindDue(r.at);
    return todoRow({
      kind: 'remind', title: r.title, done: r.done, due, level,
      meta: careStamp(r.at) + (r.note ? ` · ${r.note}` : ''),
      check: html`<input type="checkbox" data-rid="${r.id}" ${r.done ? html`checked` : ''} aria-label="Đánh dấu xong: ${r.title}">`,
      act: html`<button type="button" class="todo-item__act" data-remind-edit="${r.id}">Sửa</button>`
    });
  }
  const leftCount = () => todoList().filter((t) => !t.done).length + care.reminders.filter((r) => !r.done).length;

  // "Chi phí" tab: this month for this pet, from the pet's summary (PetData; same expenses as pet-expenses.html).
  // Loads only when the tab opens. A pet switch during the wait drops the answer.
  function paintCost() {
    const id = pet.id;
    $('#h-pp-cost').textContent = `Chi phí ${monthLabel(monthKey(today()), true).toLowerCase()}`;
    $('#pp-cost').innerHTML = html`<p class="pp-empty" role="status">Đang tải…</p>`;
    PetData.get(id, 'summary').then(({ cost }) => { if (pet.id === id) paintCostBox(cost); },
      () => { if (pet.id === id) $('#pp-cost').innerHTML = html`<p class="pp-empty" role="status">Chưa tải được chi phí. <button type="button" class="btn-link" data-cost-retry>Thử lại</button></p>`; });
  }
  $('#pp-cost').addEventListener('click', (e) => { if (e.target.closest('[data-cost-retry]')) paintCost(); });
  function paintCostBox({ total, prev, byCat: cats }) {
    if (!total) {
      $('#pp-cost').innerHTML = html`<p class="pp-empty">Chưa ghi khoản chi nào cho ${pet.name} trong tháng này.</p>`;   // "+ Thêm khoản chi" sits in the card head
      return;
    }
    const diff = prev ? Math.round(((total - prev) / prev) * 100) : null;
    const diffText = diff === null ? 'Tháng trước chưa ghi' : total === prev ? 'Bằng tháng trước' : diff === 0 ? 'Gần bằng tháng trước' : `${diff > 0 ? 'Tăng' : 'Giảm'} ${Math.abs(diff)}% so với tháng trước`;
    $('#pp-cost').innerHTML = html`
      <p class="pp-cost__total"><strong>${money(total)}</strong><span>${diffText}</span></p>
      <div class="seg-bar" aria-hidden="true">${cats.map((c) => html`<i style="flex-grow:${c.total};background:var(--cat-${catSlot(c.cat)})"></i>`)}</div>
      <ul class="cost-legend">${cats.map((c) => html`
        <li><i style="background:var(--cat-${catSlot(c.cat)})" aria-hidden="true"></i><span>${expenseCat(c.cat).label}</span><strong>${money(c.total)}</strong></li>`)}</ul>`;
  }

  // Open tasks: own reminders (by time), then suggested tasks
  // (nearest due first). Done tasks collapse into "Đã xong (N)".
  let showDone = false;
  function paintTodos() {
    const todos = todoList().sort((a, b) => (a.dueIn ?? 1e9) - (b.dueIn ?? 1e9));
    const reminders = remindersSorted();
    const open = reminders.filter((r) => !r.done).map(remindHTML).concat(todos.filter((t) => !t.done).map(todoHTML));
    const done = reminders.filter((r) => r.done).map(remindHTML).concat(todos.filter((t) => t.done).map(todoHTML));
    $('#todo-list').innerHTML = html`${open.length ? open : done.length ? html`<li class="pp-empty">Đã xong hết việc sắp tới.</li>`
      : html`<li class="pp-empty">Chưa có việc nào sắp tới. <button type="button" class="btn-link" data-proxy="[data-remind-new]">+ Tạo nhắc nhở</button></li>`}${
      done.length ? html`<li class="todo-more"><button type="button" class="btn-link" data-todo-more aria-expanded="${String(showDone)}">${showDone ? 'Ẩn' : 'Xem'} việc đã xong (${done.length})</button></li>${
        showDone ? done : ''}` : ''}`;
  }
  $('#todo-list').addEventListener('click', (e) => {
    if (!e.target.closest('[data-todo-more]')) return;
    showDone = !showDone;
    paintTodos();
    $('#todo-list [data-todo-more]').focus();
  });

  // Facts grid: species, breed and age are already in the header. wide = full row (long text). Empty → addFact.
  const fact = (k, v, wide = false) => html`<div class="pp-fact${wide ? ' pp-fact--wide' : ''}"><dt>${k}</dt><dd>${v}</dd></div>`;
  function paintOverview() {
    $('#pp-info').innerHTML = html`${[
      fact('Giới tính', pet.sex),
      fact('Ngày sinh', pet.birth ? vnDate(pet.birth) : pet.ageMonths == null ? addFact('birth', 'ngày sinh') : `Chưa ghi · khoảng ${pet.age}`),   // ageMonths null: created pet without a birth date
      fact('Triệt sản', PetRules.NEUTERED[pet.neutered] || addFact('neutered', 'tình trạng triệt sản')),
      fact('Màu lông', pet.color || addFact('color', 'màu lông')),
      fact('Đặc điểm nhận dạng', pet.marks || addFact('marks', 'đặc điểm nhận dạng')),
      fact('Dị ứng, bệnh nền, thuốc', pet.health ? html.join(pet.health.split('\n'), html`<br>`) : addFact('health', 'dị ứng, bệnh nền, thuốc'), true)
    ]}`;
    paintWeightCard();
    paintTodos();
    $('#todo-left').textContent = leftCount();
  }
  // Weight card: latest value, change since the time before, line of the last 6 weighings. The log is in the health book.
  function paintWeightCard() {
    const ws = allWeights();
    const last = ws.at(-1);
    const recent = ws.slice(-6);
    if (!last) {   // created pets may have no weight
      $('#ov-weight').innerHTML = html`<p class="pp-empty">${pet.weightKg ? html`<strong>${pet.weight}</strong> · chưa có lần cân nào trong sổ.` : 'Chưa có lần cân nào.'}</p>`;
      return;
    }
    const kgs = recent.map((w) => w.kg);
    const min = Math.min(...kgs);
    const span = Math.max(...kgs) - min || 1;
    const pts = recent.map((w, i) => `${4 + (i * 132) / Math.max(recent.length - 1, 1)},${38 - ((w.kg - min) / span) * 30}`).join(' ');
    $('#ov-weight').innerHTML = html`
      <div class="wt-now"><strong>${kgText(last.kg)}</strong> <span>cân ngày ${vnDate(last.date)}</span>${weightDiff(ws)}</div>
      ${recent.length > 1 ? html`<svg class="ov-weight__line" viewBox="0 0 140 44" role="img" aria-label="${recent.length} lần cân gần nhất: từ ${kgText(kgs[0])} đến ${kgText(last.kg)}"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''}`;
  }
  $('[data-wt-new]').addEventListener('click', () => { selectTab($('#t-health'), false); openWeightForm(null); });
  $('[data-wt-log]').addEventListener('click', () => { selectTab($('#t-health'), false); $('#h-pp-weight').focus(); });
  // Tick / untick in place (no list redraw, focus stays on the box)
  $('#todo-list').addEventListener('change', (e) => {
    const rid = e.target.dataset.rid;
    if (rid) {   // own reminder. BACKEND: docs/api.md#pet-care
      const r = care.reminders.find((x) => x.id === rid);
      if (!r) return;
      r.done = e.target.checked;
      saveCare();
      const due = e.target.closest('.todo-item').querySelector('.todo-item__due');
      const [text, level] = r.done ? ['Đã xong', 'later'] : remindDue(r.at);
      due.textContent = text;
      due.style.color = DUE[level][1];
    } else {
      const id = Number(e.target.dataset.id);
      if (!id) return;
      rec.done[id] = e.target.checked;   // BACKEND: docs/api.md#pet-care
      saveRec();
    }
    e.target.closest('.todo-item').classList.toggle('is-done', e.target.checked);
    $('#todo-left').textContent = leftCount();
  });
  // "Ghi lại" (deworming…) opens the health book tab and "Thêm
  // vào sổ" (vaccination) prefilled · "Sửa" on a reminder
  $('#todo-list').addEventListener('click', (e) => {
    const r = e.target.closest('[data-remind-edit]');
    if (r) { openRemind(r.dataset.remindEdit); return; }
    const b = e.target.closest('[data-todo-vac]');
    if (!b) return;
    const t = TODOS.find((x) => x.id === Number(b.dataset.todoVac));
    selectTab($('#t-health'), false);
    openRec(shotType({ name: t.vac }), t.vac, t.id);
  });

  // 4e. Health book tab: status board (one line per kind of shot) · history by month, filterable · weight. Every
  // history record has one shape: { type, title, date (display), iso (sort), sample, lines[], status?, verified?, del? }
  const medOn = (h) => !h.end || h.end >= today();
  function healthItems() {
    const vac = vacList().map((v) => ({
      type: v.type, title: v.name, date: v.date, iso: v.iso, sample: !v.own, verified: v.verified,
      lines: [v.place, v.next !== '—' ? `Nhắc lại: ${v.next}` : ''],
      del: v.own ? html`data-del-vac="${v.id}"` : ''
    }));
    const visits = sample().visits.map((v) => ({ type: 'visit', title: v.title, date: vnDate(v.date), iso: v.date, sample: true, lines: [v.place, v.note], file: v.file }));
    const others = care.health.concat(careSample(pet.id).health).map((h) => ({
      type: h.type, title: h.title, iso: h.date, sample: h.id.startsWith('s-'),
      date: h.type === 'medicine' ? `${vnDate(h.date)} → ${h.end ? vnDate(h.end) : 'chưa đặt ngày kết thúc'}` : vnDate(h.date),
      lines: h.type === 'medicine' ? [h.dose, h.note] : [h.place, h.type === 'lab-test' && h.note ? `Kết quả: ${h.note}` : h.note],
      status: h.type === 'medicine' && medOn(h) ? ['Đang dùng', 'tag--mint'] : null,
      del: h.id.startsWith('s-') ? '' : html`data-del-hb="${h.id}"`
    }));
    // Newest first (own and sample entries sorted together by date; own first on the same day)
    return vac.concat(visits, others).sort((a, b) => b.iso.localeCompare(a.iso) || (a.sample - b.sample));
  }
  let hbFilter = 'all';
  const BOARD_STATUS = { ...VAC_STATUS, done: ['Chưa đặt hạn', 'tag--grey'], none: ['Chưa ghi', 'tag--grey'] };
  function paintBoard() {
    const lines = shotLines(pet.species, vacList());
    $('#hb-board-empty').hidden = lines.length > 0;
    $('#hb-board').hidden = !lines.length;
    $('#hb-board').innerHTML = html`${lines.map(({ label, type, last, status }) => {
      const [text, cls] = BOARD_STATUS[status];
      const due = status === 'late' || status === 'soon';
      return html`
      <li class="hb-line">
        <div class="hb-line__top"><strong>${label}</strong><span class="tag ${cls}">${text}</span></div>
        <p>${!last ? 'Chưa có trong sổ' : last.nextIso ? `Hạn ${last.next}` : `Gần nhất ${last.date}`}</p>
        ${due && type === 'vaccination' ? html`<a class="link-strong" href="vet-booking.html?pet=${pet.id}" aria-label="Đặt lịch: ${label}">Đặt lịch →</a>`
          : due || !last ? html`<button type="button" class="btn-link" data-log-shot="${type}" data-shot-name="${type === 'vaccination' ? label : ''}" aria-label="${last ? 'Ghi lại' : 'Ghi'}: ${label}">${last ? 'Ghi lại' : '+ Ghi'}</button>` : ''}
      </li>`;
    })}`;
  }
  function paintHealthBook() {
    paintBoard();
    const all = healthItems();
    const count = (t) => all.filter((x) => t === 'all' || x.type === t).length;
    if (!count(hbFilter)) hbFilter = 'all';   // the pet has none of this type (switched pet, deleted the last one)
    const types = Object.keys(HEALTH_TYPES).filter(count);   // no chip for a type without records
    $('#hb-filter').innerHTML = !types.length ? '' : html`${[['all', 'Tất cả']].concat(types.map((t) => [t, HEALTH_TYPES[t].label]))
      .map(([t, label]) => html`<button type="button" class="chip" data-hb="${t}" aria-pressed="${String(hbFilter === t)}">${label} <span class="hb-filter__n">${count(t)}</span></button>`)}`;
    const list = all.filter((x) => hbFilter === 'all' || x.type === hbFilter);
    const months = [...new Set(list.map((x) => monthKey(x.iso)))];
    $('#hb-list').innerHTML = list.length ? html`${months.map((m) => html`
      <section class="hb-month"><h3>${monthLabel(m, true)}</h3>
        <ul>${list.filter((x) => monthKey(x.iso) === m).map(recordRow)}</ul></section>`)}`
      : html`<p class="pp-empty">Sổ sức khỏe còn trống. <button type="button" class="btn-link" data-proxy="#hb-add">+ Thêm bản ghi</button></p>`;
  }
  // One record: a line with kind, title and day; the rest opens under it
  function recordRow(x) {
    const type = HEALTH_TYPES[x.type];
    const k = KIND[type.kind];
    return html`
      <li><details class="hb-row">
        <summary>
          <span class="todo-item__kind" style="background:${k.bg};color:${k.fg}" aria-hidden="true">${k.label}</span>
          <strong>${x.title}${x.verified ? html` <span class="ok-mark" title="Cơ sở thú y xác nhận" aria-hidden="true">✓</span><span class="visually-hidden">(cơ sở thú y xác nhận)</span>` : ''}</strong>
          ${x.status ? html`<span class="tag ${x.status[1]}">${x.status[0]}</span>` : ''}
          <time datetime="${x.iso}">${ddmm(x.iso)}</time>
          ${icon('i-chev', 'icon icon--sm hb-row__chev')}
        </summary>
        <div class="hb-row__body">
          <span class="hb-row__type">${type.label} · ${x.date}</span>
          ${x.lines.filter(Boolean).map((l) => html`<span>${l}</span>`)}
          ${x.file ? html`<a class="link-strong" href="#" data-demo="Chưa mở được tệp đính kèm trên web.">${x.file}</a>` : ''}
          ${x.del ? html`<button type="button" class="btn-link pp-del" ${x.del} aria-label="Xóa ${x.title} ngày ${x.date}">Xóa</button>` : ''}
        </div>
      </details></li>`;
  }
  $('#hb-filter').addEventListener('click', (e) => {
    const b = e.target.closest('[data-hb]');
    if (!b) return;
    hbFilter = b.dataset.hb;
    paintHealthBook();
    $(`#hb-filter [data-hb="${hbFilter}"]`).focus();
  });

  /* Weight (end of the health book tab): latest value and change, chart of the last 6,
     dated weight log. Sample weights (PET_SAMPLE: one per month on the 15th, never after
     today) can be edited / deleted: edit = hide the sample and add your own; delete = hide
     (rec.weightHidden). The profile weight always follows the newest dated weighing. */
  const WT_SHOW = 5;
  let wtEdit = null;   // id being edited; null = new entry
  let wtAll = false;   // "Xem tất cả" clicked
  const kgText = (kg) => `${vnNum(kg)} kg`;
  function allWeights() {
    const n = sample().weights.length;
    const samples = sample().weights.map((kg, i) => {
      const d = new Date(); d.setDate(15); d.setMonth(d.getMonth() - (n - 1 - i));
      const iso = isoDay(d);
      return { id: `s-${pet.id}-${i}`, date: iso > today() ? today() : iso, kg, sample: true };
    }).filter((w) => !rec.weightHidden.includes(w.id));
    return samples.concat(rec.weights).sort((a, b) => a.date.localeCompare(b.date));
  }
  function syncPetWeight() {
    const last = allWeights().at(-1);
    if (!last || last.kg === pet.weightKg) return;
    applyPetEdit(pet, { weightKg: last.kg });
    savePetEdit(pet.id, { weightKg: last.kg });
  }
  // "+0,4 kg so với lần trước": plain colour both ways, a change alone is neither good nor bad
  function weightDiff(ws) {
    if (ws.length < 2) return '';
    const diff = Math.round((ws.at(-1).kg - ws.at(-2).kg) * 100) / 100;
    return html`<span class="wt-diff">${diff > 0 ? '+' : ''}${diff ? kgText(diff) : 'Không đổi'} so với lần trước</span>`;
  }
  function paintWeights() {
    const ws = allWeights();
    const last = ws.at(-1);
    $('#wt-now').innerHTML = last
      ? html`<strong>${kgText(last.kg)}</strong> <span>cân ngày ${vnDate(last.date)}</span>${weightDiff(ws)}`
      : html`<span>Chưa có lần cân nào. <button type="button" class="btn-link" data-proxy="#wt-add">+ Ghi cân</button></span>`;
    const recent = ws.slice(-6);
    const max = Math.max(...recent.map((w) => w.kg), 0.1) * 1.15;
    $('#weight-bars').innerHTML = html`${recent.map((w, i) => html`
      <div class="bar ${i === recent.length - 1 ? 'is-last' : ''}" title="${vnDate(w.date)}: ${kgText(w.kg)}">
        <b>${vnNum(w.kg)}</b><i style="height:${Math.round((w.kg / max) * 85)}%"></i></div>`)}`;
    $('#weight-labels').innerHTML = html`${recent.map((w) => html`<span>${ddmm(w.date)}</span>`)}`;
    const rows = ws.slice().reverse();   // newest on top
    $('#wt-log').innerHTML = html`${(wtAll ? rows : rows.slice(0, WT_SHOW)).map((w) => html`
      <li${w.id === wtEdit ? html` class="is-editing"` : ''}><span>${vnDate(w.date)}</span>
        <strong>${kgText(w.kg)}</strong><button type="button" data-wt-edit="${w.id}" aria-label="Sửa lần cân ngày ${vnDate(w.date)}">Sửa</button></li>`)}`;
    const more = $('#wt-more');
    more.hidden = rows.length <= WT_SHOW;
    more.textContent = wtAll ? 'Thu gọn' : `Xem tất cả ${rows.length} lần cân`;
  }
  function closeWeightForm() { wtEdit = null; $('#weight-form').hidden = true; $('#wt-add').hidden = false; }
  function openWeightForm(id) {
    const w = id ? allWeights().find((x) => x.id === id) : null;
    wtEdit = w ? w.id : null;
    const f = $('#weight-form');
    f.hidden = false;
    $('#wt-add').hidden = true;
    $('#wt-date').max = today();
    if (pet.birth) $('#wt-date').min = pet.birth;
    $('#wt-date').value = w ? w.date : today();
    $('#weight-input').value = w ? vnNum(w.kg) : '';
    $('#wt-save').textContent = w ? 'Cập nhật' : 'Lưu';
    $('#wt-del').hidden = !w;
    $('#weight-msg').textContent = '';
    ['wt-date', 'weight-input'].forEach((x) => $(`#${x}`).removeAttribute('aria-invalid'));
    paintWeights();   // highlight the row being edited
    $('#weight-input').focus();
  }
  function weightChanged(text) {
    rec.weights = rec.weights.slice(-60);
    addLog(text);
    saveRec();
    syncPetWeight();
    closeWeightForm();
    paintWeights(); paintHead(); refreshPanels('p-ov', 'p-docs');
    $('#weight-msg').classList.remove('is-error');
    $('#weight-msg').textContent = text + '.';
    $('#wt-add').focus();
  }
  function paintHealth() { closeWeightForm(); wtAll = false; $('#weight-msg').textContent = ''; paintHealthBook(); paintWeights(); }

  $('#wt-add').addEventListener('click', () => openWeightForm(null));
  $('#wt-cancel').addEventListener('click', () => { closeWeightForm(); paintWeights(); $('#wt-add').focus(); });
  $('#wt-more').addEventListener('click', () => { wtAll = !wtAll; paintWeights(); });
  $('#wt-log').addEventListener('click', (e) => { const b = e.target.closest('[data-wt-edit]'); if (b) openWeightForm(b.dataset.wtEdit); });
  $('#weight-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = $('#weight-msg');
    const date = $('#wt-date').value;
    const kg = parseKg($('#weight-input').value);
    const bad = !date ? ['wt-date', 'Chọn ngày cân.'] : date > today() ? ['wt-date', 'Ngày cân không được sau hôm nay.']
      : pet.birth && date < pet.birth ? ['wt-date', `Ngày cân không được trước ngày sinh của ${pet.name}.`]
      : !kg ? ['weight-input', 'Nhập cân nặng hợp lệ (kg), VD: 28,2'] : null;
    ['wt-date', 'weight-input'].forEach((x) => $(`#${x}`).setAttribute('aria-invalid', bad && bad[0] === x ? 'true' : 'false'));
    if (bad) { msg.textContent = bad[1]; msg.classList.add('is-error'); $(`#${bad[0]}`).focus(); return; }
    const old = wtEdit ? allWeights().find((x) => x.id === wtEdit) : null;
    if (old) {
      if (old.sample) { rec.weightHidden.push(old.id); rec.weights.push({ id: `w-${Date.now().toString(36)}`, date, kg }); }
      else rec.weights = rec.weights.map((x) => (x.id === old.id ? { id: x.id, date, kg } : x));
      weightChanged(`Sửa lần cân ${vnDate(old.date)}: ${kgText(old.kg)} → ${kgText(kg)}${date !== old.date ? `, ngày ${vnDate(date)}` : ''}`);
    } else {
      rec.weights.push({ id: `w-${Date.now().toString(36)}`, date, kg });
      weightChanged(`Ghi cân nặng ngày ${vnDate(date)}: ${kgText(kg)}`);
    }
  });
  $('#wt-del').addEventListener('click', () => {
    const old = allWeights().find((x) => x.id === wtEdit);
    if (!old) return;
    const at = rec.weights.findIndex((x) => x.id === old.id);
    const raw = rec.weights[at];
    if (old.sample) rec.weightHidden.push(old.id); else rec.weights = rec.weights.filter((x) => x.id !== old.id);
    weightChanged(`Xóa lần cân ${vnDate(old.date)} (${kgText(old.kg)})`);
    undoToast(`Đã xóa lần cân ${vnDate(old.date)}.`, () => {
      if (old.sample) rec.weightHidden = rec.weightHidden.filter((x) => x !== old.id);
      else if (raw) putBack(rec.weights, raw, at);
      weightChanged(`Khôi phục lần cân ${vnDate(old.date)} (${kgText(old.kg)})`);
    });
  });

  // 4f. Documents tab: identity (colour and marks are on the overview), documents
  function paintDocs() {
    $('#pp-ident').innerHTML = html`${[
      row('Mã PetID', html`<span class="pp-code">${pet.petId}</span>`),
      row('Số microchip', pet.microchip ? html`<span class="pp-code">${pet.microchip}</span>` : addFact('microchip', 'số microchip')),
      row('Nơi đang nuôi', PetRules.placeText(pet) || addFact('placeProvince', 'nơi đang nuôi'))
    ]}`;
    $$('#doc-grid .doc').forEach((d) => d.remove());
    $('#doc-grid').insertAdjacentHTML('afterbegin', html`${sample().docs.map((d) => html`
      <a class="doc" href="#" data-demo="Chưa mở được giấy tờ trên web."><span class="doc__thumb" style="background:${d.bg}">${d.type}</span>
      <span class="doc__body"><strong>${d.name}</strong><span>${d.meta}${d.at ? ` ${vnDate(d.at)}` : ''}</span></span></a>`)}${
      (uploads[pet.id] || []).map((f) => html`
      <div class="doc"><span class="doc__thumb" style="background:#F2F6F9">${f.pdf ? 'PDF' : 'ẢNH'}</span>
      <span class="doc__body"><strong>${f.name}</strong><span>Vừa tải lên (demo, chưa lưu)</span></span></div>`)}`);
  }
  $('#doc-input').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    (uploads[pet.id] = uploads[pet.id] || []).push({ name: f.name, pdf: f.type === 'application/pdf' });   // BACKEND: docs/api.md#pet-care
    paintDocs();
    e.target.value = '';
  });

  // 4g. Profile history (collapsed box at the end of the documents tab): your changes (newest on top) + sample history
  function paintLog() {
    const own = rec.log.map((l) => html`<li><time datetime="${l.at}">${stamp(l.at)}</time><span>${l.text}</span></li>`);
    const old = sample().log.map(([at, text]) => html`<li><time datetime="${at}">${vnDate(at)}</time><span>${text}</span></li>`);
    const all = own.concat(old);
    $('#pp-log').innerHTML = all.length ? html`${all}` : html`<li class="pp-empty">Chưa có thay đổi nào.</li>`;
  }

  // 4i. Panels draw when they show. refreshPanels(ids) draws the open one now and marks hidden ones stale;
  // selectTab draws a stale panel as it opens. A pet switch marks every panel; a save marks the panels it touched.
  // With a server this is also when a tab's data would load (today only the Chi phí tab loads its own: the summary).
  const PANELS = {
    'p-ov': () => paintOverview(),
    'p-health': () => paintHealth(),
    'p-diary': () => paintDiary(),
    'p-cost': () => paintCost(),
    'p-docs': () => { paintDocs(); paintLog(); }
  };
  const stalePanels = new Set();
  function refreshPanels(...ids) {
    ids.forEach((id) => {
      if ($('#' + id).hidden) { stalePanels.add(id); return; }
      stalePanels.delete(id);
      PANELS[id]();
    });
  }
  function paintPet() {
    document.title = `Hồ sơ ${pet.name} – MyPet`;
    $('#pp-crumb').textContent = pet.name;
    paintHead();
    refreshPanels(...Object.keys(PANELS));
  }

  // 4h. Shared dialogs: ×, Hủy and backdrop click close them (the browser handles Esc)
  $$('.pp-dialog').forEach((dlg) => {
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  });
  // A field with an error is re-checked as the user types
  function dialogForm(form, prefix, rules) {
    const F = form.elements;
    const setErr = (k, msg) => {
      $(`#${prefix}-err-${k}`).textContent = msg;
      F[k].setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    form.addEventListener('input', (e) => {
      const k = e.target.name;
      if (rules[k] && e.target.getAttribute('aria-invalid') === 'true') setErr(k, rules[k]());
    });
    return {
      F,
      clear: () => Object.keys(rules).forEach((k) => setErr(k, '')),
      ok: () => {   // check all, focus the first error
        let first = null;
        Object.keys(rules).forEach((k) => { const m = rules[k](); setErr(k, m); if (m && !first) first = k; });
        if (first) F[first].focus();
        return !first;
      }
    };
  }

  // 4i. "Sửa hồ sơ" dialog
  const editDlg = $('#pp-edit');
  const EF = $('#pp-edit-form').elements;
  // Rules and messages: PetRules in data.js (shared with the add-pet form)
  const EDIT = dialogForm($('#pp-edit-form'), 'pe', {
    name: () => PetRules.msg.name(EF.name.value),
    breed: () => PetRules.msg.breed(EF.breed.value),
    birth: () => PetRules.msg.birth(EF.birth.value),
    // A pet that never had a weight (created on add-pet.html)
    // may stay empty; once it has one, it cannot be cleared here
    weightKg: () => PetRules.msg.weight(EF.weightKg.value, !!pet.weightKg),
    microchip: () => PetRules.msg.microchip(EF.microchip.value)
  });
  PetRules.limit({ name: EF.name, breed: EF.breed, color: EF.color, microchip: EF.microchip, marks: EF.marks, health: EF.health,
    placeWard: EF.placeWard, placeAddress: EF.placeAddress });
  EF.placeProvince.insertAdjacentHTML('beforeend', html`${VN_PROVINCES.map((v) => html`<option>${v}</option>`)}`);
  EF.placeKind.insertAdjacentHTML('beforeend', html`${PetRules.PLACE_KINDS.map((v) => html`<option>${v}</option>`)}`);
  EF.neutered.insertAdjacentHTML('beforeend', neuteredOptions());
  // Breed field: list by the pet's fine species code (pet.animal, same
  // keys as BREEDS). Species without a list (reptiles…) get a plain input.
  if (typeof BREEDS !== 'undefined') breedPicker($('#pe-breed'), () => (BREEDS[pet.animal] ? pet.animal : ''));
  const FIELD_LABEL = { breed: 'giống', sex: 'giới tính', birth: 'ngày sinh', color: 'màu lông', microchip: 'số microchip', marks: 'đặc điểm nhận dạng', health: 'dị ứng / bệnh nền / thuốc', neutered: 'triệt sản' };
  PetRules.PLACE.forEach((k) => { FIELD_LABEL[k] = 'nơi đang nuôi'; });   // the 4 place fields share one label and one history entry
  // focus = a form field name ("+ Thêm" on an empty fact); default the name field
  function openEdit(focus = 'name') {
    if (!editDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp sửa nhanh.'); return; }
    $('#pp-edit-title').textContent = `Sửa hồ sơ ${pet.name}`;
    EF.name.value = pet.name;
    EF.breed.value = pet.breed;
    EF.sex.value = pet.sex;
    EF.birth.value = pet.birth || '';
    EF.birth.max = today();
    EF.weightKg.value = pet.weightKg ? vnNum(pet.weightKg) : '';   // created pets may have no weight
    $('#pe-weight-req').hidden = !pet.weightKg;
    $('#pe-weight-opt').hidden = !!pet.weightKg;
    EF.color.value = pet.color || '';
    EF.microchip.value = pet.microchip || '';
    EF.marks.value = pet.marks || '';
    EF.health.value = pet.health || '';
    EF.neutered.value = pet.neutered || '';
    PetRules.PLACE.forEach((k) => { EF[k].value = pet[k] || ''; });   // sample pets have none: empty
    EDIT.clear();
    editDlg.showModal();
    (EF[focus] || EF.name).focus();
  }
  $('#pp-edit-open').addEventListener('click', () => openEdit());
  ['#pp-info', '#pp-ident'].forEach((s) => $(s).addEventListener('click', (e) => {
    const b = e.target.closest('[data-edit-field]');
    if (b) openEdit(b.dataset.editField);
  }));
  $('#pp-edit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!EDIT.ok()) return;
    const next = {
      name: EF.name.value.trim(), breed: EF.breed.value.trim(), sex: EF.sex.value, birth: EF.birth.value,
      weightKg: parseKg(EF.weightKg.value) || null,   // null = still no weight (only when the pet had none)
      color: EF.color.value.trim(), microchip: PetRules.chip(EF.microchip.value),
      marks: EF.marks.value.trim(), health: EF.health.value.trim(), neutered: EF.neutered.value,
      placeProvince: EF.placeProvince.value, placeWard: EF.placeWard.value.trim(),
      placeAddress: EF.placeAddress.value.trim(), placeKind: EF.placeKind.value
    };
    const asText = (v) => (v == null ? '' : String(v));
    const changed = PET_EDIT_FIELDS.filter((k) => asText(next[k]) !== asText(pet[k]));
    editDlg.close();
    $('#pp-edit-open').focus();
    if (!changed.length) { showToast('Chưa có thay đổi nào.'); return; }
    const words = [...new Set(changed.filter((k) => FIELD_LABEL[k]).map((k) => FIELD_LABEL[k]))];
    const parts = [];
    if (changed.includes('name')) parts.push(`Đổi tên: ${pet.name} → ${next.name}`);
    if (changed.includes('weightKg')) parts.push(`Cân nặng: ${pet.weight} → ${vnNum(next.weightKg)} kg`);
    if (words.length) parts.push(`Sửa ${words.join(', ')}`);
    addLog(parts.join(' · '));
    if (changed.includes('weightKg')) {
      // A weight edited here is also today's weighing in the health
      // book (replaces one on the same day, sample ones too)
      const d = today();
      allWeights().filter((w) => w.sample && w.date === d).forEach((w) => rec.weightHidden.push(w.id));
      rec.weights = rec.weights.filter((w) => w.date !== d).concat({ id: `w-${Date.now().toString(36)}`, date: d, kg: next.weightKg }).slice(-60);
    }
    saveRec();
    const fields = {};
    changed.forEach((k) => { fields[k] = next[k]; });
    savePetEdit(pet.id, fields);
    applyPetEdit(pet, next);
    paintRail();
    paintPet();
    showToast(`Đã lưu hồ sơ ${pet.name}.`);
  });

  // 4i'. "Ảnh của bé" dialog (click the header photo): upload or pick a built-in image (same
  // species first); "Bỏ ảnh" goes back to the colour box. Saved in mypet_pet_edits[id].photo;
  // data.js re-checks it on read (petPhotoOk), so every page drawing with petPic() sees it.
  const picDlg = $('#pp-pic');
  let picDraft = '';
  function paintPicDraft() {
    // No id passed, so petPic does not fall back to the saved photo while the draft is "no photo"
    $('#pic-preview').innerHTML = petPic({ name: pet.name, bg: pet.bg, photo: picDraft }, 'pic-now__img');
    $('#pic-clear').hidden = !picDraft;
    $('#pic-up-text').textContent = picDraft ? 'Tải ảnh khác' : 'Tải ảnh lên';
    $$('#pic-grid input').forEach((i) => { i.checked = PET_STOCK.some((s) => s.id === i.value && s.src === picDraft); });
  }
  $('#pp-photo').addEventListener('click', () => {
    if (!picDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp đổi ảnh.'); return; }
    picDraft = pet.photo || '';
    $('#pp-pic-title').textContent = `Ảnh của ${pet.name}`;
    const stock = PET_STOCK.slice().sort((a, b) => (b.species === pet.species) - (a.species === pet.species));
    $('#pic-grid').innerHTML = html`${stock.map((s) => html`
      <label class="pic-opt" title="${s.label}"><input type="radio" name="stock" value="${s.id}" class="visually-hidden"><img src="${s.src}" alt="${s.label}" width="320" height="320" loading="lazy"></label>`)}`;
    paintPicDraft();
    picDlg.showModal();
    $('#pic-file').focus();
  });
  picDlg.addEventListener('click', (e) => { if (e.target === picDlg || e.target.closest('[data-close]')) picDlg.close(); });
  $('#pic-grid').addEventListener('change', (e) => {
    const s = PET_STOCK.find((x) => x.id === e.target.value);
    if (s) { picDraft = s.src; paintPicDraft(); }
  });
  $('#pic-file').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { showToast('Chọn ảnh JPG, PNG hoặc WebP.'); e.target.value = ''; return; }
    if (f.size > 15 * 1024 * 1024) { showToast('Ảnh lớn hơn 15 MB, bạn chọn ảnh nhỏ hơn.'); e.target.value = ''; return; }
    $('#pic-up-text').textContent = 'Đang xử lý ảnh…';
    squareJpeg(f, 320).then((url) => { picDraft = url; paintPicDraft(); })
      .catch(() => { showToast('Không đọc được ảnh này, bạn thử ảnh khác.'); paintPicDraft(); })
      .finally(() => { e.target.value = ''; });
  });
  $('#pic-clear').addEventListener('click', () => { picDraft = ''; paintPicDraft(); $('#pic-file').focus(); });
  $('#pp-pic-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (picDraft === (pet.photo || '')) { picDlg.close(); $('#pp-photo').focus(); showToast('Chưa có thay đổi nào.'); return; }
    if (picDraft && !petPhotoOk(picDraft)) { showToast('Ảnh này quá lớn, bạn thử ảnh khác.'); return; }
    savePetEdit(pet.id, { photo: picDraft });
    if ((readObj(PET_EDITS_KEY)[pet.id] || {}).photo !== picDraft) { showToast('Bộ nhớ trình duyệt đã đầy, chưa lưu được ảnh.'); return; }
    applyPetEdit(pet, { photo: picDraft });
    addLog(picDraft ? 'Đổi ảnh đại diện' : 'Bỏ ảnh đại diện');
    saveRec();
    picDlg.close();
    paintRail();
    paintPet();
    $('#pp-photo').focus();
    showToast(picDraft ? `Đã đổi ảnh của ${pet.name}.` : `Đã bỏ ảnh của ${pet.name}.`);
  });

  // 4j. "Thêm vào sổ sức khỏe" dialog: 6 types share one form.
  // Vaccination / deworming / flea and tick → rec.vaccines · visit / medicine / test → care.health
  const REC_FORM = {
    vaccination: { title: 'Thêm mũi tiêm', name: 'Loại mũi', ph: 'VD: Vắc xin dại', date: 'Ngày thực hiện', next: 'Hạn nhắc lại' },
    deworming: { title: 'Thêm lần tẩy giun', name: 'Tên thuốc hoặc cách làm', ph: 'VD: Tẩy giun', date: 'Ngày thực hiện', next: 'Hạn nhắc lại' },
    'flea-tick': { title: 'Thêm lần phòng ve, rận', name: 'Tên thuốc hoặc cách làm', ph: 'VD: Phòng ve, rận', date: 'Ngày thực hiện', next: 'Hạn nhắc lại' },
    visit: { title: 'Thêm lần khám', name: 'Lý do khám', ph: 'VD: Khám tổng quát, khám da', date: 'Ngày khám', note: 'Kết luận, chỉ định' },
    medicine: { title: 'Thêm thuốc đang / đã dùng', name: 'Tên thuốc', ph: 'VD: Thuốc nhỏ tai', date: 'Ngày bắt đầu', next: 'Ngày kết thúc', note: 'Ghi chú' },
    'lab-test': { title: 'Thêm kết quả xét nghiệm', name: 'Tên xét nghiệm', ph: 'VD: Xét nghiệm máu tổng quát', date: 'Ngày xét nghiệm', note: 'Kết quả' }
  };
  const isShot = (t) => !!HEALTH_TYPES[t].shot;
  const SHOT_NAME = { deworming: 'Tẩy giun', 'flea-tick': 'Phòng ve, rận' };   // filled in for the owner, can be replaced by a drug name
  const recDlg = $('#pp-rec');
  const RF = $('#pp-rec-form').elements;
  let recTodo = null;   // opened from a task's "Ghi lại": saving ticks that task
  const recType = () => RF.type.value;
  const REC = dialogForm($('#pp-rec-form'), 'pr', {
    name: () => (RF.name.value.trim() ? '' : `Nhập ${REC_FORM[recType()].name.toLowerCase()}.`),
    date: () => {
      const v = RF.date.value;
      if (!v) return `Chọn ${REC_FORM[recType()].date.toLowerCase()}.`;
      if (v > today()) return isShot(recType()) ? 'Ngày thực hiện không được sau hôm nay. Lịch sắp tới ghi ở ô Hạn nhắc lại.' : 'Ngày không được sau hôm nay. Việc sắp tới hãy tạo nhắc nhở.';
      return '';
    },
    next: () => {
      const t = recType();
      if (!RF.next.value || !RF.date.value || (!isShot(t) && t !== 'medicine')) return '';
      if (isShot(t) && RF.next.value <= RF.date.value) return 'Hạn nhắc lại phải sau ngày thực hiện.';
      if (t === 'medicine' && RF.next.value < RF.date.value) return 'Ngày kết thúc không được trước ngày bắt đầu.';
      return '';
    }
  });
  function setRecType(t) {
    const f = REC_FORM[t];
    $('#pp-rec-title').textContent = `${f.title} · ${pet.name}`;
    $$('[data-rec-for]', recDlg).forEach((el) => { el.hidden = !el.dataset.recFor.split(' ').includes(t); });
    ['name', 'date', 'next', 'note'].forEach((k) => { const el = $(`[data-rec-label="${k}"]`, recDlg); if (el && f[k]) el.textContent = f[k]; });
    RF.name.placeholder = f.ph;
    if (!RF.name.value.trim() || Object.values(SHOT_NAME).includes(RF.name.value)) RF.name.value = SHOT_NAME[t] || '';
    if (t === 'vaccination') RF.name.setAttribute('list', 'vac-kinds'); else RF.name.removeAttribute('list');
    REC.clear();
  }
  $('#pp-rec-form').addEventListener('change', (e) => { if (e.target.name === 'type') setRecType(e.target.value); });
  function openRec(type = hbFilter === 'all' ? 'vaccination' : hbFilter, name = '', todoId = null) {
    if (!recDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp thêm bản ghi.'); return; }
    recTodo = todoId;
    $('#pp-rec-form').reset();
    RF.type.value = type;
    RF.name.value = name;
    setRecType(type);
    RF.date.value = today();
    RF.date.max = today();
    recDlg.showModal();
    (name ? RF.date : RF.name).focus();
  }
  $('#hb-add').addEventListener('click', () => openRec());
  $('#pp-rec-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!REC.ok()) return;
    const name = RF.name.value.trim();
    // "Tẩy giun" typed under Tiêm chủng is still deworming
    const t = recType() === 'vaccination' ? shotType({ name }) : recType();
    if (isShot(t)) {
      // Newest of its line: it also answers the open task for that shot, whichever button opened the form
      const shot = { type: t, name };
      if (!vacList().some((v) => v.iso > RF.date.value && shotCovers(v, shot))) {
        todoList().filter((x) => !x.done && x.kind === HEALTH_TYPES[t].kind && shotCovers(shot, { type: t, name: x.title }))
          .forEach((x) => { rec.done[x.id] = true; });
      }
      rec.vaccines.unshift({ id: 'v' + Date.now().toString(36), type: t, name, date: RF.date.value, next: RF.next.value, place: RF.place.value.trim() });
      if (recTodo) rec.done[recTodo] = true;
    } else {
      const h = { id: careId('h'), type: t, title: name, date: RF.date.value, note: RF.note.value.trim() };
      if (t === 'medicine') Object.assign(h, { end: RF.next.value, dose: RF.dose.value.trim() });
      else h.place = RF.place.value.trim();
      care.health.unshift(h);
      if (!saveCare()) { care.health.shift(); showToast('Trình duyệt không cho lưu thêm. Bạn thử xóa bớt dữ liệu cũ.'); return; }
    }
    addLog(`Thêm vào sổ sức khỏe (${HEALTH_TYPES[t].label.toLowerCase()}): ${name} (${vnDate(RF.date.value)})`);
    saveRec();
    recDlg.close();
    if (hbFilter !== 'all' && hbFilter !== t) hbFilter = t;   // filtered to another type: switch to the new one so it shows
    paintHead(); refreshPanels('p-health', 'p-ov', 'p-docs');
    $('#hb-add').focus();
    showToast(`Đã ghi "${name}" vào sổ sức khỏe của ${pet.name}.`);
  });
  $('#hb-list').addEventListener('click', (e) => {
    const bv = e.target.closest('[data-del-vac]');
    const bh = e.target.closest('[data-del-hb]');
    const repaint = () => { saveRec(); paintHead(); refreshPanels('p-health', 'p-ov', 'p-docs'); $('#hb-add').focus(); };
    if (bv) {
      const v = rec.vaccines.find((x) => x.id === bv.dataset.delVac);
      if (!v) return;
      const at = rec.vaccines.indexOf(v);
      rec.vaccines = rec.vaccines.filter((x) => x !== v);
      addLog(`Xóa mũi: ${v.name} (${vnDate(v.date)})`);
      repaint();
      undoToast(`Đã xóa "${v.name}".`, () => {
        putBack(rec.vaccines, v, at);
        addLog(`Khôi phục mũi: ${v.name} (${vnDate(v.date)})`);
        repaint();
        showToast(`Đã khôi phục "${v.name}".`);
      });
    } else if (bh) {
      const h = care.health.find((x) => x.id === bh.dataset.delHb);
      if (!h) return;
      const at = care.health.indexOf(h);
      care.health = care.health.filter((x) => x !== h);
      saveCare();
      addLog(`Xóa khỏi sổ sức khỏe: ${h.title} (${vnDate(h.date)})`);
      repaint();
      undoToast(`Đã xóa "${h.title}".`, () => {
        putBack(care.health, h, at);
        saveCare();
        addLog(`Khôi phục vào sổ sức khỏe: ${h.title} (${vnDate(h.date)})`);
        repaint();
        showToast(`Đã khôi phục "${h.title}".`);
      });
    }
  });

  // 4l. Own reminders: shown in the overview tasks. The demo only shows
  // them on the page; real SMS / email / app alerts need the backend (per the "Nhắc lịch qua" switches).
  const remDlg = $('#pp-remind');
  const MF = $('#pp-remind-form').elements;
  let remEditing = null;   // null = new
  const REM = dialogForm($('#pp-remind-form'), 'pm', {
    at: () => {
      if (!ISO_MIN.test(MF.at.value)) return 'Chọn ngày và giờ nhắc.';
      const unchanged = remEditing && remEditing.at === MF.at.value;   // editing an overdue reminder without changing its time is still allowed
      if (!unchanged && MF.at.value < careNow()) return 'Thời gian nhắc phải sau bây giờ.';
      return '';
    },
    title: () => (MF.title.value.trim() ? '' : 'Nhập việc cần nhắc, VD: Cho uống thuốc.')
  });
  const CHANNEL = { remindSms: 'SMS', remindEmail: 'Email', remindApp: 'Thông báo trong app' };   // Account.remindChannels() keys
  // day = 'yyyy-mm-dd' (from the care calendar): a new
  // reminder starts at 9:00 that day (in one hour if today)
  function openRemind(id = null, day = '') {
    if (!remDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp tạo nhắc nhở.'); return; }
    remEditing = id ? care.reminders.find((r) => r.id === id) || null : null;
    $('#pp-remind-form').reset();
    $('#pp-remind-title').textContent = remEditing ? 'Sửa nhắc nhở' : `Tạo nhắc nhở cho ${pet.name}`;
    $('#pm-submit').textContent = remEditing ? 'Lưu thay đổi' : 'Tạo nhắc nhở';
    $('#pm-delete').hidden = !remEditing;
    const soon = new Date(Date.now() + 36e5);   // default: one hour from now, whole minutes
    MF.at.value = remEditing ? remEditing.at : (day && day > today() ? `${day}T09:00` : careNow(soon));
    MF.at.min = careNow();
    MF.title.value = remEditing ? remEditing.title : '';
    MF.note.value = remEditing ? remEditing.note : '';
    const ch = Account.remindChannels();   // one setting for every pet (Tài khoản › Cài đặt chung)
    const on = Object.keys(CHANNEL).filter((k) => ch[k]).map((k) => CHANNEL[k]);
    // The link opens a new tab, so a half-written reminder is not lost
    $('#pm-channels').innerHTML = html`${on.length
      ? html`Hiện trong Việc sắp tới, nhắc qua <strong>${on.join(', ')}</strong>.`
      : 'Bạn đang tắt mọi cách nhắc: nhắc nhở chỉ hiện trong Việc sắp tới.'} <a class="link-strong" href="account.html?section=settings#remind-channels" target="_blank" rel="noopener">Đổi cách nhắc trong Tài khoản ↗</a>`;
    REM.clear();
    remDlg.showModal();
    MF.title.focus();
  }
  $$('[data-remind-new]').forEach((b) => b.addEventListener('click', () => openRemind()));
  // pet-profile.html?pet=…&remind=yyyy-mm-dd ("+ Nhắc nhở ngày này" on the care
  // calendar) opens a new reminder for that day, then drops ?nhac from the URL
  const askDay = new URLSearchParams(location.search).get('remind');
  if (ISO_DAY.test(askDay || '') && askDay >= today()) {
    setTimeout(() => openRemind(null, askDay));
    try { history.replaceState(null, '', `?pet=${pet.id}`); } catch (e) { /* some browsers block it on file:// */ }
  }
  $('#pp-remind-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!REM.ok()) return;
    const data = { at: MF.at.value, title: MF.title.value.trim(), note: MF.note.value.trim() };
    if (remEditing) Object.assign(remEditing, data, { done: remEditing.at === data.at ? remEditing.done : false });
    else care.reminders.push(Object.assign({ id: careId('r'), done: false }, data));
    saveCare();
    addLog(`${remEditing ? 'Sửa' : 'Tạo'} nhắc nhở: ${data.title} (${careStamp(data.at)})`);
    saveRec();
    remDlg.close();
    refreshPanels('p-ov', 'p-docs');
    showToast(remEditing ? 'Đã lưu nhắc nhở.' : `Đã tạo nhắc nhở lúc ${careStamp(data.at)}.`);
  });
  $('#pm-delete').addEventListener('click', () => {
    if (!remEditing) return;
    const r = remEditing;
    const at = care.reminders.indexOf(r);
    const repaint = () => { saveCare(); saveRec(); refreshPanels('p-ov', 'p-docs'); };
    care.reminders = care.reminders.filter((x) => x !== r);
    addLog(`Xóa nhắc nhở: ${r.title}`);
    remDlg.close();
    repaint();
    undoToast(`Đã xóa nhắc nhở "${r.title}".`, () => {
      putBack(care.reminders, r, at);
      addLog(`Khôi phục nhắc nhở: ${r.title}`);
      repaint();
      showToast(`Đã khôi phục nhắc nhở "${r.title}".`);
    });
  });

  // 4m. Diary: own posts (editable) and sample posts, newest on top.
  // Photos are cropped to 520 × 520 JPEG and stored with the post.
  function paintDiary() {
    $('#h-diary').textContent = `Nhật ký của ${pet.name}`;
    const own = care.diary.map((d) => Object.assign({ own: true }, d));
    const list = own.concat(careSample(pet.id).diary).sort((a, b) => b.at.localeCompare(a.at));
    $('#diary-list').innerHTML = list.length ? html`${list.map((d) => html`
      <li class="diary-item${d.photo ? ' has-photo' : ''}">
        ${d.photo ? html`<img class="diary-item__photo" src="${d.photo}" alt="Ảnh trong nhật ký: ${d.title}" width="520" height="520" loading="lazy">` : ''}
        <div class="diary-item__body">
          <div class="diary-item__head">
            <time datetime="${d.at}">${careStamp(d.at)}</time>
            ${d.own ? html`<button type="button" class="btn-link" data-diary-edit="${d.id}" aria-label="Sửa bài: ${d.title}">Sửa</button>` : ''}
          </div>
          <h3>${d.title}</h3>
          ${d.body ? html`<p>${d.body}</p>` : ''}
        </div>
      </li>`)}` : html`<li class="pp-empty">Chưa có bài nhật ký nào. Ghi lại khoảnh khắc đầu tiên của ${pet.name}: <button type="button" class="btn-link" data-proxy="#diary-add">+ Viết nhật ký</button></li>`;
  }
  const diaryDlg = $('#pp-diary');
  const DF = $('#pp-diary-form').elements;
  let diaryEditing = null;
  let diaryPhoto = '';   // data URL of the photo picked in the dialog
  const DIARY = dialogForm($('#pp-diary-form'), 'pd', {
    at: () => {
      if (!ISO_MIN.test(DF.at.value)) return 'Chọn ngày và giờ.';
      if (DF.at.value > careNow()) return 'Nhật ký ghi lại việc đã xảy ra: chọn thời gian trước bây giờ.';
      return '';
    },
    title: () => (DF.title.value.trim() ? '' : 'Nhập tiêu đề, VD: Đi dạo công viên.')
  });
  function showDiaryPhoto() {
    const thumb = $('#pd-thumb');
    thumb.innerHTML = diaryPhoto ? html`<img src="${diaryPhoto}" alt="">` : html`<svg class="icon" aria-hidden="true"><use href="#i-paw"/></svg>`;
    $('#pd-photo-text').textContent = diaryPhoto ? 'Đổi ảnh khác' : 'Thêm ảnh';
    $('#pd-photo-del').hidden = !diaryPhoto;
  }
  function openDiary(id = null) {
    if (!diaryDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp viết nhật ký.'); return; }
    diaryEditing = id ? care.diary.find((d) => d.id === id) || null : null;
    $('#pp-diary-form').reset();
    $('#pp-diary-title').textContent = diaryEditing ? 'Sửa nhật ký' : `Viết nhật ký cho ${pet.name}`;
    $('#pd-delete').hidden = !diaryEditing;
    DF.at.value = diaryEditing ? diaryEditing.at : careNow();
    DF.at.max = careNow();
    DF.title.value = diaryEditing ? diaryEditing.title : '';
    DF.body.value = diaryEditing ? diaryEditing.body : '';
    diaryPhoto = diaryEditing ? diaryEditing.photo || '' : '';
    showDiaryPhoto();
    DIARY.clear();
    diaryDlg.showModal();
    DF.title.focus();
  }
  DF.photo.addEventListener('change', () => {
    const f = DF.photo.files[0];
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { showToast('Chọn ảnh JPG, PNG hoặc WebP.'); DF.photo.value = ''; return; }
    if (f.size > 15 * 1024 * 1024) { showToast('Ảnh lớn hơn 15 MB, bạn chọn ảnh nhỏ hơn.'); DF.photo.value = ''; return; }
    $('#pd-photo-text').textContent = 'Đang xử lý ảnh…';
    squareJpeg(f).then((url) => { diaryPhoto = url; showDiaryPhoto(); })
      .catch(() => { showToast('Không đọc được ảnh này, bạn thử ảnh khác.'); showDiaryPhoto(); })
      .finally(() => { DF.photo.value = ''; });
  });
  $('#pd-photo-del').addEventListener('click', () => { diaryPhoto = ''; showDiaryPhoto(); DF.photo.focus(); });
  $('#diary-add').addEventListener('click', () => openDiary());
  $('#diary-list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-diary-edit]');
    if (b) openDiary(b.dataset.diaryEdit);
  });
  $('#pp-diary-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!DIARY.ok()) return;
    const data = { at: DF.at.value, title: DF.title.value.trim(), body: DF.body.value.trim(), photo: diaryPhoto };
    const before = care.diary.slice();
    if (diaryEditing) care.diary = care.diary.map((d) => (d === diaryEditing ? Object.assign({}, d, data) : d));
    else care.diary.push(Object.assign({ id: careId('d') }, data));
    if (!saveCare()) {   // usually the photo: browser storage (~5 MB) is full
      care.diary = before;
      showToast(data.photo ? 'Bộ nhớ trình duyệt đã đầy, chưa lưu được ảnh. Bạn thử bỏ ảnh hoặc xóa bớt bài cũ.' : 'Trình duyệt không cho lưu. Bạn thử xóa bớt bài cũ.');
      return;
    }
    addLog(`${diaryEditing ? 'Sửa' : 'Viết'} nhật ký: ${data.title}`);
    saveRec();
    diaryDlg.close();
    refreshPanels('p-diary', 'p-docs');
    $('#diary-add').focus();
    showToast(diaryEditing ? 'Đã lưu bài nhật ký.' : 'Đã thêm vào nhật ký.');
  });
  $('#pd-delete').addEventListener('click', () => {
    if (!diaryEditing) return;
    const d = diaryEditing;
    const at = care.diary.indexOf(d);
    const repaint = () => { saveCare(); saveRec(); refreshPanels('p-diary', 'p-docs'); $('#diary-add').focus(); };
    care.diary = care.diary.filter((x) => x !== d);
    addLog(`Xóa nhật ký: ${d.title}`);
    diaryDlg.close();
    repaint();
    undoToast(`Đã xóa bài "${d.title}".`, () => {
      putBack(care.diary, d, at);
      addLog(`Khôi phục nhật ký: ${d.title}`);
      repaint();
      showToast(`Đã khôi phục bài "${d.title}".`);
    });
  });

  // 4n. PetID card: front = public info, back = QR that opens petid-lookup.html?code=…. The QR
  // is drawn in the browser with qrcode-generator (CDN); if the library fails, the back shows
  // only the code text. The QR is always dark on white (dark mode too) so scanners read it.
  const cardDlg = $('#pp-petcard');
  const lookupUrl = () => new URL(`petid-lookup.html?code=${encodeURIComponent(pet.petId)}`, location.href).href;
  // makeQr / qrSvg: util.js (shared with the home page)
  function setFlip(back) {
    $('#petcard').classList.toggle('is-flipped', back);
    $('#petcard-front').inert = back;
    $('#petcard-back').inert = !back;
    $('#petcard-front').setAttribute('aria-hidden', String(back));
    $('#petcard-back').setAttribute('aria-hidden', String(!back));
    const btn = $('#petcard-flip');
    btn.setAttribute('aria-pressed', String(back));
    btn.textContent = back ? 'Mặt trước' : 'Mặt sau';
  }
  function openCard() {
    if (!cardDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp xem thẻ.'); return; }
    const born = pet.birth ? vnDate(pet.birth) : pet.ageMonths == null ? 'Chưa rõ' : `${pet.age} (ước tính)`;
    $('#pp-petcard-title').textContent = `Thẻ PetID · ${pet.name}`;
    $('#petcard-front').innerHTML = html`
      <div class="petcard__top"><span class="petcard__brand"><svg class="icon icon--sm" aria-hidden="true"><use href="#i-paw"/></svg>MyPet</span><span class="petcard__kind">Thẻ định danh</span></div>
      <div class="petcard__main">
        ${petPic(pet, 'petcard__photo')}
        <div class="petcard__info">
          <strong class="petcard__name">${pet.name}</strong>
          <dl>
            <div><dt>Giới tính</dt><dd>${pet.sex}</dd></div>
            <div><dt>Ngày sinh</dt><dd>${born}</dd></div>
            <div class="petcard__wide"><dt>Giống / loài</dt><dd>${pet.breed} · ${pet.speciesLabel}</dd></div>
          </dl>
        </div>
      </div>
      <div class="petcard__foot"><span><span class="petcard__label">Mã PetID</span><code>${pet.petId}</code></span><span class="petcard__status">✓ Đã kích hoạt</span></div>`;
    const q = makeQr(lookupUrl());
    $('#petcard-back').innerHTML = html`
      <div class="petcard__qr">${q ? qrSvg(q, `Mã QR tra cứu PetID của ${pet.name}`) : html`<span class="petcard__noqr">Không tải được thư viện tạo mã QR. Kiểm tra kết nối mạng rồi mở lại.</span>`}</div>
      <div class="petcard__scan">
        <strong>Quét để xem thông tin của ${pet.name}</strong>
        <span>Người nhặt được bé quét mã bằng camera điện thoại, hoặc nhập mã tại trang Tra cứu PetID.</span>
        <span class="petcard__label">Mã PetID</span><code>${pet.petId}</code>
      </div>`;
    $('#petcard-png').disabled = !q;
    setFlip(false);
    cardDlg.showModal();
    $('#petcard-flip').focus();
  }
  $('#pp-card-open').addEventListener('click', openCard);
  $('[data-card-open]').addEventListener('click', openCard);
  // pet-profile.html?pet=…&card=1 ("Thẻ PetID" on the home pet cards) opens the card, then drops ?card from the URL
  if (new URLSearchParams(location.search).get('card') === '1') {
    setTimeout(openCard);
    try { history.replaceState(null, '', `?pet=${pet.id}`); } catch (e) { /* some browsers block it on file:// */ }
  }
  $('#petcard-flip').addEventListener('click', () => setFlip(!$('#petcard').classList.contains('is-flipped')));
  $('#petcard-link').addEventListener('click', () => copyText(lookupUrl(), 'Đã sao chép link tra cứu PetID.'));
  $('#petcard-png').addEventListener('click', () => {
    const q = makeQr(lookupUrl());
    if (!q) return;
    const n = q.getModuleCount();
    const cell = 12;
    const c = document.createElement('canvas');
    c.width = c.height = (n + 8) * cell;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#0E2E5C';
    for (let r = 0; r < n; r += 1) for (let k = 0; k < n; k += 1) if (q.isDark(r, k)) g.fillRect((k + 4) * cell, (r + 4) * cell, cell, cell);
    const a = document.createElement('a');
    a.download = `PetID-${pet.name}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
    showToast('Đã tải mã QR. In ra và gắn lên vòng cổ của bé.');
  });

  // 4k. Share the profile with a vet + "Thêm" menu (transfer / gift, rehoming post)
  function setShare(open) {
    $('#share-box').hidden = !open;
    $('#share-toggle').setAttribute('aria-expanded', String(open));
  }
  $('#share-toggle').addEventListener('click', () => {   // inside the "Thêm" menu: close it and open the share box under the header
    const open = $('#share-box').hidden;
    setMenu(false);
    setShare(open);
    (open ? $('#share-copy') : moreBtn).focus();
  });
  $('#share-copy').addEventListener('click', () => {
    // BACKEND: docs/api.md#pet-care
    copyText(`${location.origin}${location.pathname}?share=${Math.random().toString(36).slice(2, 10)}`, `Đã sao chép link xem hồ sơ của ${pet.name} (24 giờ).`);
  });
  const moreBtn = $('#pp-more-btn');
  const moreMenu = $('#pp-more-menu');
  function setMenu(open) {
    moreMenu.hidden = !open;
    moreBtn.setAttribute('aria-expanded', String(open));
  }
  moreBtn.addEventListener('click', () => {
    const open = moreMenu.hidden;
    setMenu(open);
    if (open) $('a, button', moreMenu).focus();
  });
  document.addEventListener('click', (e) => { if (!moreMenu.hidden && !e.target.closest('.pp-more')) setMenu(false); });
  moreMenu.addEventListener('focusout', (e) => { if (!e.relatedTarget || !e.relatedTarget.closest('.pp-more')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !moreMenu.hidden) { setMenu(false); moreBtn.focus(); }
  });

  // 4l. Delete a pet ("Thêm" menu). Wipes the pet's own data and cannot be undone, so
  // askConfirm first. Blocked while the pet has open work involving other people (the
  // message says what to finish first), or when it is the only pet (calendar, expenses,
  // booking… need at least one). Sample pets are only hidden (PetsDeleted in data.js).
  // Resolves to the list of messages ([] = nothing blocks).
  const petBlockers = (p) => Promise.all([Transfers.list(), Appointments.list(), AdoptPosts.list(), LostMine.list()]).then(([transfers, appts, posts, mine]) => {
    const out = [];
    if (posts.some((x) => x.fromPet === p.id)) {
      out.push('Tin cho nuôi đang đăng: bấm "Gỡ tin" ở trang tin (mục Nhận nuôi).');
    }
    // Old lost posts without a pet id (fromPet): match by name
    if (mine.posts.some((x) => x.kind === 'lost' && x.status === 'lost' && (x.fromPet ? x.fromPet === p.id : x.name === p.name))) {
      out.push('Tin báo mất chưa đóng: bấm "Đã tìm thấy bé" hoặc "Gỡ tin" ở trang tin (mục Thất lạc).');
    }
    if (transfers.some((t) => t.pet === p.id)) {
      out.push('Yêu cầu chuyển chủ đang chờ: bấm "Hủy yêu cầu" ở trang Chuyển chủ.');
    }
    // Old appointments without petId: match the "Name · …" prefix
    const d = today();
    if (appts.some((a) => APPT_OPEN.includes(a.status) && a.date >= d
      && (a.petId ? a.petId === p.id : typeof a.pet === 'string' && a.pet.startsWith(`${p.name} · `)))) {
      out.push('Lịch hẹn thú y sắp tới: bấm "Hủy lịch" ở Tài khoản › Lịch hẹn thú y.');
    }
    return out;
  });
  // The pet's own data, stored by id. Posts, applications and
  // appointments are blocked above, so they need no wipe here.
  function wipePetData(id) {
    [PET_REC_KEY, CARE_KEY, PET_EDITS_KEY].forEach((key) => {
      const all = readObj(key);
      if (id in all) { delete all[id]; writeJSON(key, all); }
    });
    Expenses.dropPet(id);
    writeJSON(PET_ORDER_KEY, readList(PET_ORDER_KEY).filter((x) => x !== id));
    Members.dropPet(id);   // per-pet member permissions (data/member-data.js)
    if (lastPet() === id) { try { localStorage.removeItem(LAST_PET_KEY); } catch (e) { } }
  }
  $('#pp-delete').addEventListener('click', () => {
    setMenu(false);
    const p = pet;
    if (ACCOUNT_PETS.length < 2) {
      askConfirm(`${p.name} là bé duy nhất trong tài khoản nên chưa xóa được.`, { ok: 'Đã hiểu', cancel: null }).then(() => moreBtn.focus());
      return;
    }
    petBlockers(p).then((block) => {
      if (block.length) {
        askConfirm(`Chưa xóa được hồ sơ ${p.name}. Bạn xử lý xong những việc sau rồi xóa lại:\n• ${block.join('\n• ')}`, { ok: 'Đã hiểu', cancel: null }).then(() => moreBtn.focus());
        return;
      }
      confirmDelete(p);
    }, () => showToast('Chưa kiểm tra được việc đang mở của bé. Tải lại trang để thử lại.'));
  });
  function confirmDelete(p) {
    askConfirm(`Xóa hồ sơ ${p.name}?\nSổ sức khỏe, nhật ký, nhắc nhở, giấy tờ và chi phí của bé cũng bị xóa. Người quét mã QR PetID của bé sẽ không thấy hồ sơ nữa. Không hoàn tác được.`,
      { ok: 'Xóa hồ sơ', cancel: 'Giữ lại', danger: true }).then((ok) => {
      if (!ok) { moreBtn.focus(); return; }
      if (!PetsDeleted.add(p.id)) { showToast('Chưa xóa được: trình duyệt không cho lưu.'); return; }
      wipePetData(p.id);
      PetData.forget(p.id);
      ACCOUNT_PETS.splice(ACCOUNT_PETS.indexOf(p), 1);
      const next = ACCOUNT_PETS[0];
      try { history.replaceState(null, '', `?pet=${next.id}`); } catch (err) { /* some browsers block it on file:// */ }
      showToast(`Đã xóa hồ sơ ${p.name}.`);
      selectPet(next.id).then(() => $('#pp-name').focus());   // selectPet redraws the rail
    });
  }

  paintRail();
  selectPet(pet.id);
}
