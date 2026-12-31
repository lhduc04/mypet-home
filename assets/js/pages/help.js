/* Help centre (help.html).
   1 Topics and questions (HELP_TOPICS) · 2 Search box: text filter ignoring diacritics (?q= in the URL) · 3 #<question id> opens that question and scrolls to it */
import { html, foldText } from '../core/util.js';
import { $, icon, $$ } from '../core/layout.js';
import { HELP_TOPICS } from '../data/help-data.js';

if ($('#help-groups')) {
  const groups = $('#help-groups');
  const input = $('#help-q');
  // "Đổi lịch" and "doi lich" find the same question (foldText in util.js)

  // Questions without an answer or a page to go to wait for MyPet's text
  const TOPICS = HELP_TOPICS.map((t) => ({ ...t, items: t.items.filter((it) => it.a || it.link) })).filter((t) => t.items.length);

  /* 1. Render */
  $('#help-topics').innerHTML = html`${TOPICS.map((t) => html`<a class="chip" href="#topic-${t.id}">${t.label}</a>`)}`;
  groups.innerHTML = html`${TOPICS.map((t) => html`
    <section class="help-group" id="topic-${t.id}" aria-labelledby="h-${t.id}">
      <h2 class="help-group__title" id="h-${t.id}">${t.label}</h2>
      ${t.items.map((it) => html`
      <details class="help-item" id="${it.id}" data-text="${foldText(`${it.q} ${t.label}`)}">
        <summary>${it.q}${icon('i-chev', 'icon icon--sm')}</summary>
        <div class="help-item__body">
          ${it.a && html`<p>${it.a}</p>`}
          ${it.link ? html`<a class="link-strong" href="${it.link.href}">${it.link.label} →</a>` : ''}
        </div>
      </details>`)}
    </section>`)}
    <div class="empty-state" id="help-empty" hidden>
      <strong>Không tìm thấy câu hỏi phù hợp</strong>
      <p class="muted">Thử từ khóa ngắn hơn, hoặc liên hệ MyPet ở khung "Vẫn cần hỗ trợ?".</p>
      <button type="button" class="btn btn--outline btn--sm" id="help-clear">Xóa tìm kiếm</button>
    </div>`;
  const items = $$('.help-item', groups);

  /* 2. Filter */
  // Matches when the question has EVERY typed word, in any order: "doi lich" finds "Đổi hoặc hủy lịch hẹn"
  function filter() {
    const q = foldText(input.value);
    const words = q.split(/\s+/).filter(Boolean);
    let shown = 0;
    $$('.help-group', groups).forEach((g) => {
      let n = 0;
      $$('.help-item', g).forEach((d) => {
        const hit = words.every((w) => d.dataset.text.includes(w));
        d.hidden = !hit;
        if (hit) n += 1;
      });
      g.hidden = !n;
      shown += n;
    });
    $('#help-empty').hidden = !!shown;
    $('#help-topics').hidden = !!q;   // while searching some topics are hidden, so the topic bar hides too
    $('#help-count').textContent = q ? `${shown} câu hỏi khớp "${input.value.trim()}"` : '';
    // Write ?q= to the URL so reload and shared links keep the result. Keeps any #…
    const url = new URL(location.href);
    if (q) url.searchParams.set('q', input.value.trim()); else url.searchParams.delete('q');
    try { history.replaceState(null, '', url); } catch (e) { /* some browsers block it on file:// */ }
  }
  input.addEventListener('input', filter);
  $('#help-search').addEventListener('submit', (e) => e.preventDefault());
  $('#help-clear').addEventListener('click', () => { input.value = ''; filter(); input.focus(); });

  /* 3. Open a question by #id. Opening one by hand also writes its #id, for sharing */
  function openFromHash() {
    const d = items.find((x) => `#${x.id}` === location.hash);
    if (!d) return;
    if (d.hidden) { input.value = ''; filter(); }   // hidden by the current search: clear it
    d.open = true;
    d.scrollIntoView({ block: 'start', behavior: UIPrefs.scroll() });
    $('summary', d).focus({ preventScroll: true });
  }
  items.forEach((d) => d.addEventListener('toggle', () => {
    if (!d.open || location.hash === `#${d.id}`) return;
    try { history.replaceState(null, '', `${location.pathname}${location.search}#${d.id}`); } catch (e) { }
  }));
  window.addEventListener('hashchange', openFromHash);

  input.value = new URLSearchParams(location.search).get('q') || '';
  filter();
  // Wait for the browser's own scroll to #… on load, then open and focus, otherwise it scrolls over us
  window.addEventListener('load', () => setTimeout(openFromHash, 0), { once: true });
}
