/* 7. Care calendar (pet-calendar.html). Week / month view of every pet's tasks (careEvents
   in data/pet-tasks-data.js 3b), filtered by pet; clicking a day shows its details on the right. ?view=week|month ·
   ?day=yyyy-mm-dd · ?pet=milo. View only: tasks are added and edited on each pet's profile. */
import { isoDay, html } from '../core/util.js';
import { accountPet, ACCOUNT_PETS } from '../data/account-pets.js';
import { $, $$, petPic } from '../core/layout.js';
import { ISO_DAY } from '../data/pet-care-data.js';
import { careEvents, dmy, dueText, daysFromToday, ddmm } from '../data/pet-tasks-data.js';
import { KIND, todoRow } from './pet-common.js';

if ($('[data-profile="calendar"]')) {
  const DOW = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const DOW_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return isoDay(d); };
  const monday = (s) => addDays(s, -((parse(s).getDay() + 6) % 7));
  const validDay = (s) => ISO_DAY.test(s || '') && isoDay(parse(s)) === s;
  const TODAY = isoDay();
  const ORDER = { late: 0, todo: 1, info: 2, done: 3 };

  const q = new URLSearchParams(location.search);
  const st = {
    view: q.get('view') === 'week' ? 'week' : 'month',
    day: validDay(q.get('day')) ? q.get('day') : TODAY,
    pet: accountPet(q.get('pet')) ? q.get('pet') : 'all'
  };
  // View only, so events are computed once on load
  const ALL = ACCOUNT_PETS.flatMap((p) => careEvents(p.id))
    .sort((a, b) => a.date.localeCompare(b.date) || (ORDER[a.state] - ORDER[b.state]) || a.time.localeCompare(b.time));
  const petOf = (id) => accountPet(id) || { name: id, bg: 'var(--surface-2)' };
  const shown = () => ALL.filter((e) => st.pet === 'all' || e.pet === st.pet);

  function range() {
    if (st.view === 'week') { const s = monday(st.day); return [s, addDays(s, 6)]; }
    const f = parse(`${st.day.slice(0, 7)}-01`);
    const last = isoDay(new Date(f.getFullYear(), f.getMonth() + 1, 0));   // day 0 of next month = last day of this month
    return [monday(isoDay(f)), addDays(monday(last), 6)];
  }
  function label() {
    if (st.view === 'month') return `Tháng ${Number(st.day.slice(5, 7))}/${st.day.slice(0, 4)}`;
    const [s, e] = range();
    return s.slice(0, 7) === e.slice(0, 7) ? `${Number(s.slice(8))} – ${dmy(e)}` : `${dmy(s).slice(0, 5)} – ${dmy(e)}`;
  }
  function writeUrl() {
    const p = new URLSearchParams();
    if (st.view === 'week') p.set('view', 'week');
    if (st.day !== TODAY) p.set('day', st.day);
    if (st.pet !== 'all') p.set('pet', st.pet);
    try { history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname); } catch (e) { /* some browsers block it on file:// */ }
  }

  function paintBar() {
    $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === st.view)));
    const unit = st.view === 'week' ? 'Tuần' : 'Tháng';
    $('#cal-prev').setAttribute('aria-label', `${unit} trước`);
    $('#cal-next').setAttribute('aria-label', `${unit} sau`);
    $('#cal-label').textContent = label();
    $('#cal-pets').innerHTML = html`<button type="button" class="chip" data-pet="all" aria-pressed="${String(st.pet === 'all')}">Tất cả bé</button>${ACCOUNT_PETS.map((p) => html`
        <button type="button" class="chip ex-pet-chip" data-pet="${p.id}" aria-pressed="${String(st.pet === p.id)}">${petPic(p, 'ex-dot')}${p.name}</button>`)}`;
  }

  function chip(e) {
    const { bg, fg } = KIND[e.kind] || KIND.visit;
    const p = petOf(e.pet);
    return html`<span class="cal-chip cal-chip--${e.state}" style="--k-bg:${bg};--k-fg:${fg}">${petPic(p, 'cal-chip__pet')}${e.title}</span>`;
  }
  function paintGrid() {
    const [s, e] = range();
    const evs = shown();
    const max = st.view === 'week' ? 6 : 2;
    const month = st.day.slice(0, 7);
    const cells = [];
    for (let d = s; d <= e; d = addDays(d, 1)) {
      const list = evs.filter((x) => x.date === d);
      const late = list.filter((x) => x.state === 'late').length;
      const todo = list.filter((x) => x.state === 'todo').length;
      const dt = parse(d);
      // The button's name comes from what it shows (day number, task titles) plus hidden context, so voice
      // control users can say any visible word (WCAG 2.5.3 label in name): "5, tháng 12, Thứ Bảy, Tẩy giun, 1 mục"
      const when = [`tháng ${dt.getMonth() + 1}`, DOW[dt.getDay()], d === TODAY ? 'hôm nay' : ''].filter(Boolean).join(', ');
      const sum = list.length ? `${list.length} mục${todo ? `, ${todo} cần làm` : ''}${late ? `, ${late} quá hạn` : ''}` : 'không có việc';
      cells.push(html`
        <button type="button" class="cal-day${st.view === 'month' && d.slice(0, 7) !== month ? ' is-out' : ''}${d === TODAY ? ' is-today' : ''}" data-day="${d}"
          aria-pressed="${String(d === st.day)}" tabindex="${d === st.day ? 0 : -1}">
          <span class="cal-day__n">${st.view === 'week' ? html`<small aria-hidden="true">${DOW_SHORT[dt.getDay()]}</small>` : ''}${dt.getDate()}</span>
          <span class="visually-hidden">, ${when},</span>
          <span class="cal-day__chips">${list.slice(0, max).map((x) => chip(x))}${list.length > max ? html`<span class="cal-more">+${list.length - max}</span>` : ''}</span>
          <span class="visually-hidden">, ${sum}</span>
          <span class="cal-day__dots" aria-hidden="true">${list.slice(0, 4).map((x) => html`<i class="cal-key cal-key--${x.state === 'info' ? 'done' : x.state}"></i>`)}</span>
        </button>`);
    }
    const grid = $('#cal-grid');
    grid.className = `cal-grid cal-grid--${st.view}`;
    grid.innerHTML = html`${cells}`;
  }

  function row(e, withDate) {
    const p = petOf(e.pet);
    const [due, level] = e.state === 'late' ? ['Quá hạn', 'urgent']
      : e.state === 'todo' ? dueText(daysFromToday(e.date))
      : e.state === 'done' ? [e.date > TODAY ? 'Đã xong' : 'Đã làm', 'later']
      : [e.date < TODAY ? 'Đã qua' : 'Sắp tới', 'later'];
    return todoRow({
      kind: KIND[e.kind] ? e.kind : 'visit', title: e.title, due, level, done: false,
      meta: [withDate ? `${DOW_SHORT[parse(e.date).getDay()]} ${ddmm(e.date)}` : '',
        st.pet === 'all' ? p.name : '', e.time, e.sub].filter(Boolean).join(' · '),
      act: html`<a class="todo-item__act" href="${e.href}">${e.act || 'Xem'}</a>`
    });
  }
  function paintAgenda() {
    const dt = parse(st.day);
    const evs = shown();
    const day = evs.filter((e) => e.date === st.day);
    $('#cal-day-h').textContent = `${DOW[dt.getDay()]}, ${dmy(st.day)}${st.day === TODAY ? ' · Hôm nay' : ''}`;
    $('#cal-day-n').textContent = day.length ? `${day.length} mục` : '';
    // New reminder for the selected day (never a past day): opens
    // the filtered pet's profile, or the first pet for "Tất cả bé"
    const remindPet = st.pet !== 'all' ? st.pet : ACCOUNT_PETS[0].id;
    $('#cal-remind').hidden = st.day < TODAY;
    $('#cal-remind').href = `pet-profile.html?pet=${remindPet}&remind=${st.day}`;
    $('#cal-remind').textContent = st.pet !== 'all' ? `+ Nhắc nhở cho ${petOf(st.pet).name}` : '+ Nhắc nhở ngày này';
    $('#cal-day').innerHTML = day.length ? html`${day.map((e) => row(e, false))}`
      : html`<li class="pp-empty">Không có việc nào trong ngày này.</li>`;
    const [s, e] = range();
    const rest = evs.filter((x) => x.date >= s && x.date <= e && x.date !== st.day && (x.state === 'todo' || x.state === 'late'));
    $('#cal-rest-h').textContent = `Việc cần làm khác trong ${st.view === 'week' ? 'tuần' : 'tháng'}`;
    $('#cal-rest').innerHTML = rest.length ? html`${rest.map((x) => row(x, true))}`
      : html`<li class="pp-empty">Không còn việc cần làm nào khác trong ${st.view === 'week' ? 'tuần' : 'tháng'} này.</li>`;
  }
  function paint() { paintBar(); paintGrid(); paintAgenda(); writeUrl(); }

  function selectDay(d, focus) {
    const [s, e] = range();
    const out = st.view === 'month' ? d.slice(0, 7) !== st.day.slice(0, 7) : d < s || d > e;
    st.day = d;
    if (out) paint();
    else {
      $$('#cal-grid [data-day]').forEach((b) => { const on = b.dataset.day === d; b.setAttribute('aria-pressed', String(on)); b.tabIndex = on ? 0 : -1; });
      paintAgenda();
      writeUrl();
    }
    if (focus) $(`#cal-grid [data-day="${d}"]`).focus();
  }
  $('#cal-grid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-day]');
    if (b) selectDay(b.dataset.day, true);
  });
  $('#cal-grid').addEventListener('keydown', (e) => {
    const b = e.target.closest('[data-day]');
    if (!b) return;
    const d = b.dataset.day;
    const wd = (parse(d).getDay() + 6) % 7;
    const to = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -wd, End: 6 - wd }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    selectDay(addDays(d, to), true);
  });
  $('.cal-view').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (!b || b.dataset.view === st.view) return;
    st.view = b.dataset.view;
    paint();
  });
  function shift(n) {
    if (st.view === 'week') st.day = addDays(st.day, 7 * n);
    else {
      const d = parse(`${st.day.slice(0, 7)}-01`);
      const first = isoDay(new Date(d.getFullYear(), d.getMonth() + n, 1));
      st.day = first.slice(0, 7) === TODAY.slice(0, 7) ? TODAY : first;   // back to this month selects today
    }
    paint();
  }
  $('#cal-prev').addEventListener('click', () => shift(-1));
  $('#cal-next').addEventListener('click', () => shift(1));
  $('#cal-today').addEventListener('click', () => { st.day = TODAY; paint(); $(`#cal-grid [data-day="${TODAY}"]`).focus(); });
  $('#cal-pets').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pet]');
    if (!b) return;
    st.pet = b.dataset.pet;
    paint();
    $(`#cal-pets [data-pet="${st.pet}"]`).focus();
  });
  paint();
}
