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
