/* Pet chips above the profile and switching to another pet. */
import { html } from '../../core/util.js';
import { ACCOUNT_PETS, accountPet } from '../../data/account-pets.js';
import { $, petPic, $$, showToast } from '../../core/layout.js';
import { PetData } from '../../data/pet-data.js';
import { pet, setOpenPet, rememberPet } from './current-pet.js';
import { refreshAllPanels } from './tabs.js';
import { setMenu, setShare, paintHead } from './header.js';

// Pet chips above the profile, the only pet switcher on the page: same pets and order as everywhere.
// Picking one switches the profile without a reload and sets ?pet=…. Shows PP_RAIL_MAX pets; past that the
// open pet takes the last slot when it would be cut, and "Tất cả (N)" links to the full list with search
// (account.html?section=pets, account.js 7a). With one pet there is nothing to switch:
// the row hides and "Thêm bé" moves to the "⋯" menu.
const PP_RAIL_MAX = 5;
export function paintRail() {
  $('#pp-rail').hidden = ACCOUNT_PETS.length < 2;
  $('#pp-add-item').hidden = ACCOUNT_PETS.length > 1;
  let shown = ACCOUNT_PETS.slice(0, PP_RAIL_MAX);
  if (!shown.includes(pet)) shown = shown.slice(0, -1).concat(pet);
  const more = ACCOUNT_PETS.length > PP_RAIL_MAX;
  $('#pp-rail-list').innerHTML = html`${shown.map((p) => html`
    <li><a class="pp-rail__pet" href="pet-profile.html?pet=${p.id}" data-pet="${p.id}"${p.id === pet.id ? html` aria-current="page"` : ''}>
      ${petPic(p, 'pp-rail__img')}<span class="pp-rail__name">${p.name}</span></a></li>`)}${more ? html`<li><a class="pp-rail__pet pp-rail__more" href="account.html?section=pets"><span class="pp-rail__name">Tất cả (${ACCOUNT_PETS.length})</span></a></li>` : ''}<li><a class="link-strong pp-rail__add" href="add-pet.html" title="Thêm bé"><span aria-hidden="true">+</span><span class="pp-rail__add-text">Thêm bé</span></a></li>`;
}
// Loading a pet: record and care come through PetData (cached, so a pet seen before shows at once).
// pet, rec and care change together only once both have arrived: a click during the wait still acts on the
// pet on screen, and a slow answer for an earlier pick never replaces a later one (loadSeq). Returns a Promise.
let loadSeq = 0;
const ppMain = $('.pp-main');
const panels = $$('#pet-tabs ~ .tab-panel');
panels.forEach((p) => { p.inert = true; });   // nothing to act on before the first load
export function selectPet(id) {
  const next = accountPet(id) || ACCOUNT_PETS[0];
  const seq = ++loadSeq;
  ppMain.setAttribute('aria-busy', 'true');
  return Promise.all([PetData.get(next.id, 'record'), PetData.get(next.id, 'care')]).then(([r, c]) => {
    if (seq !== loadSeq) return;
    setOpenPet(next, r, c);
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

export function paintPet() {
  document.title = `Hồ sơ ${pet.name} – MyPet`;
  $('#pp-crumb').textContent = pet.name;
  paintHead();
  refreshAllPanels();
}
