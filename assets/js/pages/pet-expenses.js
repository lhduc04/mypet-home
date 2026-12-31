/* Pet expenses (pet-expenses.html). Data and sums live in pet-care-data.js section 3 (Expenses store, sumByCat…); money() is in util.js. Pets come from ACCOUNT_PETS.
   Expenses.list() is a Promise: the page paints once it resolves, filters repaint from the loaded data, and a save reloads.
   1 State and URL · 2 Month bar, pet filter · 3 Render · 4 Add / edit dialog */
import { isoDay, html, money } from '../core/util.js';
import { accountPet, ACCOUNT_PETS } from '../data/account-pets.js';
import { $, petPic, showToast } from '../core/layout.js';
import {
  monthKey, shiftMonth, monthLabel, sumOf, sumByCat, catSlot, expenseCat, careDate, Expenses, EXPENSE_CATS, careId
} from '../data/pet-care-data.js';

if ($('[data-profile="expenses"]')) {
  /* 1. State (written to the URL so reload and sharing keep it) */
  const CURRENT = monthKey(isoDay());
  const q = new URLSearchParams(location.search);
  const state = {
    month: /^\d{4}-\d{2}$/.test(q.get('month') || '') && q.get('month') <= CURRENT ? q.get('month') : CURRENT,
    all: q.get('month') === 'all',
    pet: accountPet(q.get('pet')) ? q.get('pet') : 'all'
  };
  const OLDEST = shiftMonth(CURRENT, -23);   // at most 2 years back
  function writeUrl() {
    const p = new URLSearchParams();
    if (state.pet !== 'all') p.set('pet', state.pet);
    if (state.all) p.set('month', 'all'); else if (state.month !== CURRENT) p.set('month', state.month);
    const s = p.toString();
    try { history.replaceState(null, '', s ? `?${s}` : location.pathname); } catch (e) { /* some browsers block it on file:// */ }
  }
  const petName = (id) => (accountPet(id) || { name: '?' }).name;
  const firstChar = (s) => Array.from(s)[0] || '?';
  const pct = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

  /* 2. Month bar and pet filter */
  function paintBar() {
    // 3 consecutive months with the chosen one in the middle (the current month sits last; no future months)
    const end = state.month === CURRENT ? CURRENT : shiftMonth(state.month, 1);
    const months = [-2, -1, 0].map((n) => shiftMonth(end, n));
    $('#ex-month-list').innerHTML = html`${months.map((m) => html`
      <button type="button" class="ex-months__btn" data-month="${m}" aria-pressed="${String(!state.all && m === state.month)}">${monthLabel(m)}</button>`)}`;
    $('#ex-prev').disabled = state.all || state.month <= OLDEST;
    $('#ex-next').disabled = state.all || state.month >= CURRENT;
    $('#ex-month-list').classList.toggle('is-off', state.all);
    $('#ex-all').setAttribute('aria-pressed', String(state.all));
    $('#ex-pets').innerHTML = html`<button type="button" class="chip" data-pet="all" aria-pressed="${String(state.pet === 'all')}">Tất cả bé</button>${ACCOUNT_PETS.map((p) => html`
        <button type="button" class="chip ex-pet-chip" data-pet="${p.id}" aria-pressed="${String(state.pet === p.id)}">${petPic(p, 'ex-dot')}${p.name}</button>`)}`;
  }
  $('#ex-month-list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-month]');
    if (!b) return;
    Object.assign(state, { month: b.dataset.month, all: false });
    update();
    $(`#ex-month-list [data-month="${state.month}"]`).focus();
  });
  $('#ex-prev').addEventListener('click', () => { state.month = shiftMonth(state.month, -1); update(); });
  $('#ex-next').addEventListener('click', () => { state.month = shiftMonth(state.month, 1); update(); if ($('#ex-next').disabled) $('#ex-prev').focus(); });
  $('#ex-all').addEventListener('click', () => { state.all = !state.all; update(); });
  $('#ex-pets').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pet]');
    if (!b) return;
    state.pet = b.dataset.pet;
    update();
    $(`#ex-pets [data-pet="${state.pet}"]`).focus();
  });

  /* 3. Render. data = the last Expenses.list() result; empty until the first load. */
  let data = { own: [], hidden: new Set(), all: [] };
  const ofPet = (items) => (state.pet === 'all' ? items : items.filter((x) => x.pet === state.pet));
  const ofPeriod = (items) => (state.all ? items : items.filter((x) => monthKey(x.date) === state.month));

  function paintSummary(period, petItems) {
    const total = sumOf(period);
    const who = state.pet === 'all' ? '' : ` cho ${petName(state.pet)}`;
    $('#ex-total-label').textContent = state.all ? `Tổng chi toàn bộ thời gian${who}` : `Tổng chi ${monthLabel(state.month, true).toLowerCase()}${who}`;
    $('#ex-total').textContent = money(total);
    if (state.all) {
      const months = new Set(petItems.map((x) => monthKey(x.date))).size;
      $('#ex-delta').textContent = months ? `Trung bình ${money(total / months)} / tháng · ${months} tháng có ghi chép` : '';
    } else {
      const prev = sumOf(petItems.filter((x) => monthKey(x.date) === shiftMonth(state.month, -1)));
      const d = prev ? Math.round(((total - prev) / prev) * 100) : null;
      $('#ex-delta').innerHTML = d === null ? 'Tháng trước chưa có khoản chi để so sánh'
        : total === prev ? 'Bằng tháng trước'
        : d === 0 ? `Gần bằng tháng trước (${money(prev)})`
          : html`<span class="ex-arrow" aria-hidden="true">${d > 0 ? '▲' : '▼'}</span> ${d > 0 ? 'Tăng' : 'Giảm'} ${Math.abs(d)}% so với tháng trước (${money(prev)})`;
    }
    const cats = sumByCat(period);
    $('#ex-seg').innerHTML = html`${cats.map((c) => html`<i style="flex-grow:${c.total};background:var(--cat-${catSlot(c.cat)})"></i>`)}`;
    $('#ex-seg').hidden = !cats.length;
    $('#ex-cats').innerHTML = cats.length ? html`${cats.map((c) => html`
      <li><i style="background:var(--cat-${catSlot(c.cat)})" aria-hidden="true"></i><span>${expenseCat(c.cat).label}</span><em>${pct(c.total, total)}%</em><strong>${money(c.total)}</strong></li>`)}`
      : html`<li class="pp-empty">Chưa có khoản chi nào trong khoảng này.</li>`;
  }

  // Monthly bars: one colour, the viewed month darker (the rest is context). The amount shows on the viewed
  // bar; hovering or tabbing to another bar shows its amount under the chart. Each bar is a labelled button.
  function paintTrend(petItems) {
    const end = state.all || state.month >= shiftMonth(CURRENT, -5) ? CURRENT : shiftMonth(state.month, 5);
    const months = [-5, -4, -3, -2, -1, 0].map((n) => shiftMonth(end, n));
    const sums = months.map((m) => sumOf(petItems.filter((x) => monthKey(x.date) === m)));
    const max = Math.max(...sums, 1);
    $('#ex-trend').innerHTML = html`<div class="ex-cols">${months.map((m, i) => {
      const sel = !state.all && m === state.month;
      return html`
      <button type="button" class="ex-col${sel ? ' is-sel' : ''}" data-col="${m}" aria-pressed="${String(sel)}" aria-label="${monthLabel(m, true)}: ${sums[i].toLocaleString('vi-VN')} đồng">
        <span class="ex-col__val"${sel ? '' : html` aria-hidden="true"`}>${sel ? money(sums[i]).replace('đ', '') : ''}</span>
        <span class="ex-col__bar" style="height:${sums[i] ? Math.max(2, Math.round((sums[i] / max) * 100)) : 0}%"></span>
      </button>`;
    })}</div>
      <div class="ex-cols__labels" aria-hidden="true">${months.map((m) => html`<span>${monthLabel(m).replace(/\/\d{4}$/, '')}</span>`)}</div>`;
    $('#ex-tip').textContent = '';
  }
  const showTip = (el) => { $('#ex-tip').textContent = el ? el.getAttribute('aria-label') : ''; };
  $('#ex-trend').addEventListener('mouseover', (e) => showTip(e.target.closest('[data-col]')));
  $('#ex-trend').addEventListener('mouseleave', () => showTip(null));
  $('#ex-trend').addEventListener('focusin', (e) => showTip(e.target.closest('[data-col]')));
  $('#ex-trend').addEventListener('focusout', () => showTip(null));
  $('#ex-trend').addEventListener('click', (e) => {
    const b = e.target.closest('[data-col]');
    if (!b) return;
    Object.assign(state, { month: b.dataset.col, all: false });
    update();
    $(`#ex-trend [data-col="${state.month}"]`).focus();
  });

  // By pet (only with "Tất cả bé"): one row per pet with name,
  // bar and amount, largest first. Click to filter by that pet.
  function paintByPet(period) {
    $('#ex-bypet-card').hidden = state.pet !== 'all';
    if (state.pet !== 'all') return;
    const total = sumOf(period);
    const rows = ACCOUNT_PETS.map((p) => ({ p, sum: sumOf(period.filter((x) => x.pet === p.id)) })).sort((a, b) => b.sum - a.sum);
    const max = Math.max(...rows.map((r) => r.sum), 1);
    $('#ex-bypet').innerHTML = html`${rows.map(({ p, sum }) => html`
      <li><button type="button" class="ex-meter" data-pet="${p.id}">
        ${petPic(p, 'ex-dot')}
        <span class="ex-meter__name">${p.name}</span>
        <span class="ex-meter__track" aria-hidden="true"><i style="width:${sum ? Math.max(1, Math.round((sum / max) * 100)) : 0}%"></i></span>
        <span class="ex-meter__pct">${pct(sum, total)}%</span>
        <strong>${sum.toLocaleString('vi-VN')}</strong><span class="visually-hidden"> đồng, bấm để xem riêng ${p.name}</span>
      </button></li>`)}`;   // the name comes from the visible text, so voice control can say what it sees (WCAG 2.5.3)
  }
  $('#ex-bypet').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pet]');
    if (!b) return;
    state.pet = b.dataset.pet;
    update();
    $(`#ex-pets [data-pet="${state.pet}"]`).focus();
  });

  // Expense list: newest first, one row each, EX_PAGE per page. Changing month / pet / "Toàn
  // bộ" goes to page 1; add / edit / delete keep the page (or step back if it empties).
  const EX_PAGE = 10;
  let page = 0;
  let pageKey = '';
  function pageNums(n, cur) {   // 1 … 4 5 6 … 12 (all pages when ≤ 7)
    if (n <= 7) return Array.from({ length: n }, (_, i) => i);
    const set = [...new Set([0, n - 1, cur - 1, cur, cur + 1].filter((i) => i >= 0 && i < n))].sort((a, b) => a - b);
    return set.flatMap((i, k) => (k && i - set[k - 1] > 1 ? ['…', i] : [i]));
  }
  function paintList(period) {
    const q = $('#ex-q').value.trim().toLowerCase();
    const all = period.slice().sort((a, b) => b.date.localeCompare(a.date) || b.amount - a.amount);
    // Search: title, note, category, pet name (case-insensitive)
    const list = q ? all.filter((x) => [x.title, x.note, expenseCat(x.cat).label, petName(x.pet)].join(' ').toLowerCase().includes(q)) : all;
    const key = `${state.pet}|${state.all ? 'all' : state.month}|${q}`;
    if (key !== pageKey) { pageKey = key; page = 0; }
    const pages = Math.max(1, Math.ceil(list.length / EX_PAGE));
    page = Math.min(page, pages - 1);
    $('#ex-count').textContent = q ? `${list.length} / ${all.length} khoản` : `${list.length} khoản`;
    $('#ex-pager').hidden = pages < 2;
    if (q && !list.length) {
      $('#ex-items').innerHTML = html`<p class="pp-empty">Không có khoản nào khớp "${q}". <button type="button" class="btn-link" data-ex-clear-q>Xóa ô tìm</button></p>`;
      return;
    }
    if (!list.length) {
      $('#ex-items').innerHTML = html`<p class="pp-empty">Chưa có khoản chi nào${state.all ? '' : ` trong ${monthLabel(state.month, true).toLowerCase()}`}. <button type="button" class="btn-link" data-proxy="#ex-add">+ Thêm khoản chi</button></p>`;
      return;
    }
    const shown = list.slice(page * EX_PAGE, (page + 1) * EX_PAGE);
    // Each row shows its date; a row with the same date as
    // the one above shows it faded, so days group visually
    $('#ex-items').innerHTML = html`<ul class="ex-rows">${shown.map((x, i) => html`
        <li class="ex-row">
          <time class="ex-row__date${i && shown[i - 1].date === x.date ? ' is-same' : ''}" datetime="${x.date}">${state.all ? careDate(x.date) : careDate(x.date).replace(/\/\d{4}$/, '')}</time>
          <i class="ex-row__sw" style="background:var(--cat-${catSlot(x.cat)})" aria-hidden="true"></i>
          <span class="ex-row__text">
            <span class="ex-row__title"><strong>${x.title}</strong></span>
            <span class="ex-row__meta">${expenseCat(x.cat).label} · ${petName(x.pet)}${x.note ? ` · ${x.note}` : ''}</span>
          </span>
          <strong class="ex-row__amount">${money(x.amount)}</strong>
          <button type="button" class="btn-link" data-edit="${x.id}" aria-label="Sửa khoản: ${x.title}">Sửa</button>
        </li>`)}</ul>`;
    if (pages < 2) return;
    const from = page * EX_PAGE + 1;
    const to = from + shown.length - 1;
    $('#ex-pager').innerHTML = html`
      <span class="ex-pager__info">${from}–${to} / ${list.length}</span>
      <button type="button" class="ex-pager__btn" data-page="${page - 1}" aria-label="Trang trước"${page ? '' : html` disabled`}>‹</button>
      ${pageNums(pages, page).map((i) => (i === '…' ? html`<span class="ex-pager__gap" aria-hidden="true">…</span>`
        : html`<button type="button" class="ex-pager__btn" data-page="${i}" aria-label="Trang ${i + 1}"${i === page ? html` aria-current="page"` : ''}>${i + 1}</button>`))}
      <button type="button" class="ex-pager__btn" data-page="${page + 1}" aria-label="Trang sau"${page < pages - 1 ? '' : html` disabled`}>›</button>`;
  }
  $('#ex-q').addEventListener('input', () => paintList(ofPeriod(ofPet(data.all))));
  $('#ex-items').addEventListener('click', (e) => {
    if (!e.target.closest('[data-ex-clear-q]')) return;
    $('#ex-q').value = '';
    paintList(ofPeriod(ofPet(data.all)));
    $('#ex-q').focus();
  });

  // CSV export: exactly the rows in view (month / all, pet, search), newest first. A BOM lets Excel read
  // Vietnamese. Cells starting with = + - @ get a leading ' so Excel does not run them as formulas.
  const csvCell = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  $('#ex-csv').addEventListener('click', () => {
    const q = $('#ex-q').value.trim().toLowerCase();
    const rows = ofPeriod(ofPet(data.all)).slice().sort((a, b) => b.date.localeCompare(a.date) || b.amount - a.amount)
      .filter((x) => !q || [x.title, x.note, expenseCat(x.cat).label, petName(x.pet)].join(' ').toLowerCase().includes(q));
    if (!rows.length) { showToast('Không có khoản chi nào để xuất.'); return; }
    // Two date columns: dd/mm/yyyy to read, yyyy-mm-dd (ISO 8601) so other tools parse it without guessing.
    const lines = [['Ngày', 'Ngày (yyyy-mm-dd)', 'Nội dung', 'Hạng mục', 'Bé', 'Số tiền (đ)', 'Ghi chú']]
      .concat(rows.map((x) => [careDate(x.date), x.date, x.title, expenseCat(x.cat).label, petName(x.pet), x.amount, x.note || '']));
    const csv = '\ufeff' + lines.map((r) => r.map(csvCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses-${state.all ? 'all' : state.month}${state.pet === 'all' ? '' : `-${state.pet}`}.csv`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Đã xuất ${rows.length} khoản chi.`);
  });
  $('#ex-pager').addEventListener('click', (e) => {
    const b = e.target.closest('[data-page]');
    if (!b || b.disabled) return;
    page = Number(b.dataset.page);
    paintList(ofPeriod(ofPet(data.all)));
    ($('#ex-pager [aria-current="page"]') || $('#ex-pager')).focus();
    const head = $('#h-ex-list');
    if (head.getBoundingClientRect().top < 0) head.scrollIntoView({ block: 'start' });
  });

  // Repaint from the loaded data (filters, month, pet). reload() fetches first.
  function update() {
    const petItems = ofPet(data.all);
    const period = ofPeriod(petItems);
    writeUrl();
    paintBar();
    paintSummary(period, petItems);
    paintTrend(petItems);
    paintByPet(ofPeriod(data.all));
    paintList(period);
  }
  // Fetch, then repaint. A later reload wins over an earlier one that resolves after it (loadSeq).
  const root = $('[data-profile="expenses"]');
  let loadSeq = 0;
  function reload() {
    const seq = ++loadSeq;
    root.setAttribute('aria-busy', 'true');
    return Expenses.list().then((d) => {
      if (seq !== loadSeq) return false;
      data = d;
      update();
      return true;
    }, () => {
      if (seq === loadSeq) showToast('Chưa tải được chi phí. Tải lại trang để thử lại.');
      return false;
    }).finally(() => { if (seq === loadSeq) root.removeAttribute('aria-busy'); });
  }

  /* 4. Add / edit dialog */
  // Sample entries: edit = hide the sample and create your own copy;
  // delete = hide. BACKEND: docs/api.md#expenses
  const dlg = $('#ex-dlg');
  const F = $('#ex-form').elements;
  let editing = null;
  $('#ex-cat').innerHTML = html`${EXPENSE_CATS.map((c) => html`<option value="${c.id}">${c.label}</option>`)}`;
  $('#ex-pet').innerHTML = html`${ACCOUNT_PETS.map((p) => html`<option value="${p.id}">${p.name}</option>`)}`;
  const parseAmount = (v) => Number(String(v).replace(/\D/g, '')) || 0;
  F.amount.addEventListener('input', () => {   // add thousands dots while typing: 250000 → 250.000
    const n = parseAmount(F.amount.value);
    F.amount.value = n ? n.toLocaleString('vi-VN') : '';
  });
  const RULES = {
    amount: () => { const n = parseAmount(F.amount.value); return !n ? 'Nhập số tiền, VD: 250.000' : n < 1000 ? 'Số tiền tối thiểu 1.000 đ.' : n > 100000000 ? 'Số tiền tối đa 100.000.000 đ.' : ''; },
    title: () => (F.title.value.trim() ? '' : 'Nhập nội dung, VD: Hạt khô túi 8 kg.'),
    date: () => (!F.date.value ? 'Chọn ngày chi.' : F.date.value > isoDay() ? 'Ngày chi không được sau hôm nay.' : F.date.value < '2000-01-01' ? 'Ngày chưa đúng, bạn kiểm tra lại năm.' : '')
  };
  const setErr = (k, msg) => { $(`#ex-err-${k}`).textContent = msg; F[k].setAttribute('aria-invalid', msg ? 'true' : 'false'); };
  $('#ex-form').addEventListener('input', (e) => { const k = e.target.name; if (RULES[k] && e.target.getAttribute('aria-invalid') === 'true') setErr(k, RULES[k]()); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });

  function openForm(item = null) {
    if (!dlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp thêm khoản chi.'); return; }
    editing = item;
    $('#ex-form').reset();
    $('#ex-dlg-title').textContent = item ? 'Sửa khoản chi' : 'Thêm khoản chi';
    $('#ex-delete').hidden = !item;
    $('#ex-repeat').hidden = !item;
    F.amount.value = item ? item.amount.toLocaleString('vi-VN') : '';
    F.title.value = item ? item.title : '';
    F.cat.value = item ? item.cat : EXPENSE_CATS[0].id;
    F.pet.value = item ? item.pet : (state.pet !== 'all' ? state.pet : ACCOUNT_PETS[0].id);
    F.date.value = item ? item.date : isoDay();
    F.date.max = isoDay();
    F.note.value = item ? item.note || '' : '';
    Object.keys(RULES).forEach((k) => setErr(k, ''));
    dlg.showModal();
    F.amount.focus();
  }
  function persist(own, hidden, msg, toastOpts) {
    if (!Expenses.save(own, hidden)) { showToast('Trình duyệt không cho lưu. Bạn thử xóa bớt dữ liệu cũ.'); return false; }
    dlg.close();
    reload();
    showToast(msg, toastOpts);
    return true;
  }
  $('#ex-add').addEventListener('click', () => openForm());
  // Recurring costs (food, litter, medicine…): "Ghi lại hôm nay" turns the
  // edit dialog into a new entry, keeping amount, title, category and pet
  $('#ex-repeat').addEventListener('click', () => {
    editing = null;
    $('#ex-dlg-title').textContent = 'Thêm khoản chi';
    $('#ex-delete').hidden = true;
    $('#ex-repeat').hidden = true;
    F.date.value = isoDay();
    setErr('date', '');
    F.amount.focus();
    F.amount.select();
  });
  $('#ex-items').addEventListener('click', (e) => {
    const b = e.target.closest('[data-edit]');
    if (b) openForm(data.all.find((x) => x.id === b.dataset.edit) || null);
  });
  $('#ex-form').addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    Object.keys(RULES).forEach((k) => { const m = RULES[k](); setErr(k, m); if (m && !first) first = k; });
    if (first) { F[first].focus(); return; }
    const item = { pet: F.pet.value, date: F.date.value, cat: F.cat.value, amount: parseAmount(F.amount.value), title: F.title.value.trim(), note: F.note.value.trim() };
    const own = data.own.slice();
    const hidden = new Set(data.hidden);
    const at = editing && !editing.sample ? own.findIndex((x) => x.id === editing.id) : -1;
    if (at >= 0) own.splice(at, 1, Object.assign({ id: editing.id }, item));
    else {
      if (editing) hidden.add(editing.id);
      own.push(Object.assign({ id: careId('e') }, item));
    }
    const moved = !state.all && monthKey(item.date) !== state.month;
    if (moved) state.month = monthKey(item.date);   // entry moved to another month: switch to it so it shows
    persist(own, hidden, `${editing ? 'Đã lưu' : 'Đã thêm'} ${money(item.amount)} cho ${petName(item.pet)}${moved ? ` · đang xem ${monthLabel(state.month, true).toLowerCase()}` : ''}.`);
    $('#ex-add').focus();
  });
  $('#ex-delete').addEventListener('click', () => {
    if (!editing) return;
    const gone = editing;
    const at = data.own.findIndex((x) => x.id === gone.id);
    const raw = data.own[at];   // stored record (data is re-read after the delete)
    const hidden = new Set(data.hidden);
    const own = data.own.filter((x) => x.id !== gone.id);
    if (gone.sample) hidden.add(gone.id);
    // Delete at once with no prompt; Undo re-reads the latest data and
    // puts the entry back in place (without overwriting later entries)
    const undo = () => Expenses.list().then((now) => {
      const back = new Set(now.hidden);
      const mine = now.own.slice();
      if (gone.sample) back.delete(gone.id);
      else if (raw && !mine.some((x) => x.id === gone.id)) mine.splice(Math.min(at, mine.length), 0, raw);
      if (persist(mine, back, `Đã khôi phục "${gone.title}".`)) $('#ex-add').focus();
    }, () => showToast('Chưa khôi phục được. Tải lại trang để thử lại.'));
    if (persist(own, hidden, `Đã xóa "${gone.title}" (${money(gone.amount)}).`, { undo })) $('#ex-add').focus();
  });

  // First paint waits for the data, so the empty state ("Chưa có khoản chi") never flashes before the list
  reload().then(() => { if (q.get('add') === '1') openForm(); });
}
