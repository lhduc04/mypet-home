/* Documents tab: identity (colour and marks are on the overview), documents, profile history. */
import { html } from '../../core/util.js';
import { PetRules } from '../../data/pet-rules.js';
import { $, $$ } from '../../core/layout.js';
import { pet, sample, vnDate, rec, stamp } from './current-pet.js';
import { definePanel } from './tabs.js';
import { addFact } from './edit.js';

const uploads = {};   // documents uploaded during this visit (demo, not saved)
const row = (k, v) => html`<dt>${k}</dt><dd>${v}</dd>`;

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

// Profile history (collapsed box at the end of the documents tab): your changes (newest on top) + sample history
function paintLog() {
  const own = rec.log.map((l) => html`<li><time datetime="${l.at}">${stamp(l.at)}</time><span>${l.text}</span></li>`);
  const old = sample().log.map(([at, text]) => html`<li><time datetime="${at}">${vnDate(at)}</time><span>${text}</span></li>`);
  const all = own.concat(old);
  $('#pp-log').innerHTML = all.length ? html`${all}` : html`<li class="pp-empty">Chưa có thay đổi nào.</li>`;
}
definePanel('p-docs', () => { paintDocs(); paintLog(); });
