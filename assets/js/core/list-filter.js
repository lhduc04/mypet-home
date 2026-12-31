/* Filter bar of the list pages (vets, adopt, lost, knowledge-list, petshop-list). Every page uses the same markup:
   .lbar      quick chips of the page, then #lf-open, the result count, #lf-active and the view buttons
   #lf-dialog the other filters, a <dialog>: side panel on wide screens, bottom sheet on phones (style.css, section 6b)
   Filters apply at once, so closing the dialog keeps them. knowledge-list has no dialog. */
import { html } from './util.js';
import { $, $$ } from './layout.js';

/* listFilter({ onClear }) wires the bar and returns paint({ items, done, canClear }), called after every change:
   items: filters not already visible as a chip or select, [{ label, drop(), keyword? }]; each shows as a removable chip and
   counts on the "Bộ lọc" button (keyword: shown, not counted) · done: text of the button that closes the dialog ·
   canClear: show "Xóa bộ lọc" in the bar. drop() and onClear() change the page's state and repaint. */
export function listFilter({ onClear }) {
  const openBtn = $('#lf-open');
  const dialog = $('#lf-dialog');
  const active = $('#lf-active');
  let items = [];
  const focusBar = () => (openBtn && !openBtn.hidden ? openBtn : $('.lbar__chips .chip')).focus();

  if (dialog) {
    openBtn.addEventListener('click', () => dialog.showModal());   // the browser gives focus back to the button on close
    dialog.addEventListener('click', (e) => {
      if (e.target.closest('[data-lf-clear]')) onClear();
      else if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
    });
  }
  active.addEventListener('click', (e) => {
    if (e.target.closest('[data-lf-clear]')) { onClear(); focusBar(); return; }
    const b = e.target.closest('[data-drop]');
    if (!b) return;
    const i = Number(b.dataset.drop);
    items[i].drop();
    // Focus the chip now in the same place, or the bar when none is left
    const left = $$('[data-drop]', active);
    if (left.length) left[Math.min(i, left.length - 1)].focus(); else focusBar();
  });

  return function paint({ items: next, done = '', canClear = false }) {
    items = next;
    active.innerHTML = items.length || canClear
      ? html`${items.map((x, i) => html`<button type="button" class="fchip fchip--x" data-drop="${i}" aria-label="Bỏ lọc ${x.label}">${x.label} <span aria-hidden="true">×</span></button>`)}${canClear && html`<button type="button" class="lbar__clear" data-lf-clear>Xóa bộ lọc</button>`}`
      : '';
    if (!dialog) return;
    const n = items.filter((x) => !x.keyword).length;
    $('#lf-count').hidden = n === 0;
    $('#lf-count').textContent = n;
    $('#lf-done').textContent = done;
  };
}

/* foldChips(box): keeps the quick chips on one row; the ones that do not fit go behind a "Thêm" button at the end of
   the box, which opens the other rows. The picked chip always shows. Phones keep every chip in their swipe row.
   Returns fit(), to call after the picked chip or a chip's text changes. */
export function foldChips(box) {
  const phone = matchMedia('(max-width: 760px)');
  const chips = $$('.chip', box);
  box.insertAdjacentHTML('beforeend', html`<button type="button" class="chip lbar__more" aria-expanded="false" hidden></button>`);
  const more = $('.lbar__more', box);
  let open = false;
  let ready = false;   // no layout reads while the page starts, the observer makes the first call
  function fit() {
    if (!ready) return;
    chips.forEach((c) => { c.hidden = false; });
    const gap = parseFloat(getComputedStyle(box).columnGap) || 0;
    const widths = chips.map((c) => c.getBoundingClientRect().width + gap);
    const room = box.clientWidth + gap;
    const folds = !phone.matches && widths.reduce((a, b) => a + b, 0) > room;
    more.hidden = !folds;
    if (!folds) return;
    more.setAttribute('aria-expanded', String(open));
    if (open) { more.textContent = 'Thu gọn'; return; }
    more.textContent = `Thêm ${chips.length}`;   // widest label, for measuring
    // The picked chip, and the focused one so the keyboard position is not lost, get their room first
    const keep = (c) => c.getAttribute('aria-pressed') === 'true' || c === document.activeElement;
    let left = room - more.getBoundingClientRect().width - gap - chips.reduce((sum, c, i) => sum + (keep(c) ? widths[i] : 0), 0);
    let full = false;
    let folded = 0;
    chips.forEach((c, i) => {
      if (keep(c)) return;
      if (!full && widths[i] <= left) { left -= widths[i]; return; }
      full = true;   // later, shorter chips do not jump the queue
      c.hidden = true;
      folded += 1;
    });
    more.textContent = `Thêm ${folded}`;
  }
  more.addEventListener('click', () => { open = !open; fit(); });
  new ResizeObserver(() => { ready = true; fit(); }).observe(box);
  document.fonts.ready.then(fit);
  return fit;
}
