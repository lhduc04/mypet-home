/* Chi phí tab: what this pet cost this month. */
import { html, money } from '../../core/util.js';
import { $ } from '../../core/layout.js';
import { monthLabel, monthKey, catSlot, expenseCat } from '../../data/pet-care-data.js';
import { PetData } from '../../data/pet-data.js';
import { pet, today } from './current-pet.js';
import { definePanel } from './tabs.js';

// This month for this pet, from the pet's summary (PetData; same expenses as pet-expenses.html).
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
definePanel('p-cost', paintCost);
