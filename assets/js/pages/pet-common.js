/* Shared by the pet pages (pet-profile, add-pet, pet-transfer, pet-calendar): task and shot labels, transfer requests,
   pet edits, photo crop, task rows and the breed picker.
   Sample tasks, shots and visits, petRecord() and careEvents() live in data/pet-tasks-data.js (the home page reads them too).
   1 Labels · 2 Browser storage · 3 Upcoming task rows · Breed picker */
import { html, readList, writeJSON, readObj, isoDayIn, foldText } from '../core/util.js';
import { PetRules } from '../data/pet-rules.js';
import { PET_EDITS_KEY } from '../data/account-pets.js';
import { askConfirm, showToast, $, $$ } from '../core/layout.js';
import { dueText, ddmm } from '../data/pet-tasks-data.js';
import { BREEDS, BREED_EXTRA } from '../data/breed-data.js';

/* 1. Labels for tasks and shots */
// kind: the label on the left (text + colours) · level: urgency (due label colour).
// Colours use the style.css variables, so dark mode follows.
export const KIND = {
  vaccine: { label: 'TIÊM', bg: 'var(--orange-bg)', fg: 'var(--orange-text)' }, deworm: { label: 'GIUN', bg: 'var(--warn-bg)', fg: 'var(--warn-text)' },
  flea: { label: 'VE', bg: 'var(--warn-bg)', fg: 'var(--warn-text)' },
  buy: { label: 'MUA', bg: 'var(--mint)', fg: 'var(--green-darker)' }, visit: { label: 'KHÁM', bg: 'var(--tint)', fg: 'var(--navy)' },
  remind: { label: 'NHẮC', bg: 'var(--info-bg)', fg: 'var(--info-text)' }, medicine: { label: 'THUỐC', bg: 'var(--amber-bg)', fg: 'var(--amber-text)' },
  lab: { label: 'XN', bg: 'var(--surface-2)', fg: 'var(--text-2)' }
};
export const DUE = { urgent: ['var(--orange-bg)', 'var(--orange-text)'], soon: ['var(--warn-bg)', 'var(--warn-text)'], ok: ['var(--ok-bg)', 'var(--ok-darker)'], later: ['var(--surface-2)', 'var(--text-2)'] };
// <option>s for the neutered select (add-pet + edit dialog); the HTML holds "Chưa rõ" (value '')
export const neuteredOptions = () => html`${Object.entries(PetRules.NEUTERED).map(([v, t]) => html`<option value="${v}">${t}</option>`)}`;
export const VAC_STATUS = { late: ['Quá hạn', 'tag--orange'], soon: ['Sắp đến hạn', 'tag--orange'], ok: ['Còn hiệu lực', 'tag--mint'], done: ['Đã xong', 'tag--grey'] };

/* 2. Browser storage (demo, no server).
   mypet_pets_created: pets made on add-pet.html (PetsCreated in account-pets.js appends them to ACCOUNT_PETS)
   mypet_pet_edits: edited pet fields (name, breed, weight…), merged into ACCOUNT_PETS in account-pets.js
   mypet_pet_records: read by petRecord(), written by savePetRecord() (both data/pet-tasks-data.js, shape described there).
   The profile page reads and saves records and care through PetData (data/pet-data.js).
   BACKEND: docs/api.md#pet-care */
/* Transfers store: requests waiting for the new owner (mypet_transfers = [{ code, pet, name, phone, email,
   hasAccount, date, note, sentAt }]). Same pattern as PetData (data/pet-data.js): reads return a Promise,
   writes are still synchronous in the demo and return false when the browser refuses to store.
     Transfers.list()     → Promise<[request]>   pending requests the user sent
     Transfers.send(req)  → bool   one pending request per pet: replaces the pet's old one
     Transfers.cancel(code) → bool
   cancelTransfer(t, petName) asks first, because the new owner was already told, and resolves true once cancelled.
   BACKEND: docs/api.md#transfers */
const TRANSFER_KEY = 'mypet_transfers';
const readTransfers = () => readList(TRANSFER_KEY).filter((t) => t && typeof t.code === 'string' && typeof t.pet === 'string');
export const Transfers = {
  list: () => Promise.resolve().then(readTransfers),
  send: (req) => writeJSON(TRANSFER_KEY, readTransfers().filter((t) => t.pet !== req.pet).concat(req)),
  cancel: (code) => writeJSON(TRANSFER_KEY, readList(TRANSFER_KEY).filter((x) => !x || x.code !== code))
};
export function cancelTransfer(t, petName) {
  return askConfirm(`Hủy yêu cầu chuyển ${petName} cho ${t.name || 'chủ mới'} (${t.code})? ${petName} vẫn ở trong hồ sơ của bạn.`,
    { ok: 'Hủy yêu cầu', cancel: 'Giữ yêu cầu', danger: true }).then((ok) => {
    if (!ok) return false;
    if (Transfers.cancel(t.code)) return true;
    showToast('Chưa hủy được: trình duyệt không cho lưu.');
    return false;
  });
}
export function savePetEdit(id, fields) { const all = readObj(PET_EDITS_KEY); all[id] = Object.assign({}, all[id], fields); writeJSON(PET_EDITS_KEY, all); }
// Photo: centre square crop scaled to size × size (default 520), JPEG so it fits browser
// storage. Used for pet photos (320), diary photos (520) and the add-pet avatar.
export function squareJpeg(file, size = 520) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      c.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')); };
    img.src = url;
  });
}

/* 3. Upcoming tasks (selected pet). One compact row each: [checkbox] [kind
   label] title / "Hạn dd/mm · Còn N ngày" (coloured by urgency) [button]. Shared
   by the overview tasks, own reminders and the health book's upcoming list. */
function todoTiming(t) {
  if (typeof t.dueIn === 'number') { const [due, level] = dueText(t.dueIn); return { meta: `Hạn ${ddmm(isoDayIn(t.dueIn))}`, due, level }; }
  return { meta: t.lastBuy ? `Mua lần trước ${ddmm(isoDayIn(-t.lastBuy))}` : '', due: t.due || '', level: t.level || 'later' };
}
// o.check and o.act are html`` markup (or empty); every other field is text
export function todoRow(o) {
  const k = KIND[o.kind];
  return html`
    <li class="todo-item${o.done ? ' is-done' : ''}">
      ${o.check || ''}
      <span class="todo-item__kind" style="background:${k.bg};color:${k.fg}" aria-hidden="true">${k.label}</span>
      <span class="todo-item__text"><strong>${o.title}</strong><span class="todo-item__meta">${o.meta ? `${o.meta} · ` : ''}<b class="todo-item__due" style="color:${DUE[o.level][1]}">${o.due}</b></span></span>
      ${o.act || ''}
    </li>`;
}
export function todoHTML(t) {
  const act = t.vac
    ? html`<button type="button" class="todo-item__act" data-todo-vac="${t.id}">${t.action}</button>`
    : html`<a class="todo-item__act" href="${t.href}">${t.action}</a>`;
  return todoRow(Object.assign({
    kind: t.kind, title: t.title, done: t.done, act,
    check: html`<input type="checkbox" data-id="${t.id}" ${t.done ? html`checked` : ''} aria-label="Đánh dấu xong: ${t.title}">`
  }, todoTiming(t)));
}

/* Breed picker (searchable combobox). An input with role="combobox" and a role="listbox" list (ARIA
   "editable combobox with list autocomplete" pattern). Typing filters without diacritics ("phoc
   soc" → Phốc sóc; other names like "pomeranian" match too); ↓ ↑ move, Enter picks, Esc closes.
   Breeds outside the list can still be typed (the input value is what gets saved). speciesOf()
   returns the current species code ('dog', 'cat'…). Lists: BREEDS + BREED_EXTRA in breed-data.js. */
export function breedPicker(input, speciesOf) {
  const box = input.closest('.bp');
  const list = $('[role="listbox"]', box);
  let shown = [];   // options in view, in screen order
  let active = -1;

  const optionsFor = (sp) => (BREEDS[sp] || []).concat(BREED_EXTRA.map((b) => [b[0], b[1], b[2], null]));
  function render(query) {
    const q = foldText(query);
    const all = optionsFor(speciesOf());
    const hit = q ? all.filter(([name, , alias]) => foldText(name).includes(q) || foldText(alias || '').includes(q)) : all;
    const groups = q
      ? [['Kết quả', hit]]
      : [['Phổ biến ở Việt Nam', hit.filter((b) => b[3] === true)],
        ['Giống khác (A–Z)', hit.filter((b) => b[3] === false).sort((a, b) => a[0].localeCompare(b[0], 'vi'))],
        ['Không rõ giống', hit.filter((b) => b[3] === null)]];
    shown = [];
    const full = groups.filter((g) => g[1].length);
    list.innerHTML = full.length ? html`${full.map(([label, items], gi) => html`
      <div role="group" aria-labelledby="${list.id}-g${gi}"><div class="bp__group" id="${list.id}-g${gi}">${label}</div>${items.map(([name, note]) => {
        const i = shown.push(name) - 1;
        return html`<div class="bp__opt" role="option" id="${list.id}-o${i}" data-i="${i}" aria-selected="${String(foldText(name) === foldText(input.value))}"><span>${name}</span><em>${note}</em></div>`;
      })}</div>`)}`
      : html`<p class="bp__none">Không có "${query.trim()}" trong danh sách. Cứ để nguyên, hồ sơ sẽ ghi đúng tên bạn gõ.</p>`;
    setActive(-1);
  }
  function setActive(i) {
    active = i;
    $$('.bp__opt', list).forEach((o) => o.classList.toggle('is-active', Number(o.dataset.i) === i));
    if (i < 0) { input.removeAttribute('aria-activedescendant'); return; }
    input.setAttribute('aria-activedescendant', `${list.id}-o${i}`);
    $(`#${list.id}-o${i}`).scrollIntoView({ block: 'nearest' });
  }
  function open(query = input.value) {
    if (!BREEDS[speciesOf()]) return;
    render(query);
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }
  function close() {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    setActive(-1);
  }
  function pick(i) {
    input.value = shown[i];
    close();
    input.dispatchEvent(new Event('input', { bubbles: true }));   // update the preview
  }

  input.addEventListener('input', (e) => { if (e.isTrusted) open(); });
  input.addEventListener('click', () => { if (list.hidden) open(''); });
  input.addEventListener('keydown', (e) => {
    const isOpen = !list.hidden;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) { open(e.altKey ? '' : input.value); if (e.altKey) return; }
      if (!shown.length) return;
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive(active < 0 ? (step > 0 ? 0 : shown.length - 1) : (active + step + shown.length) % shown.length);
    } else if (e.key === 'Enter' && isOpen) {
      e.preventDefault();   // do not submit the form
      if (active >= 0) pick(active); else close();
    } else if (e.key === 'Escape') {
      if (isOpen) { e.preventDefault(); close(); } else if (input.value) { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); }
    } else if (e.key === 'Tab' && isOpen) {
      close();
    }
  });
  $('[data-bp-toggle]', box).addEventListener('click', () => {
    if (list.hidden) { open(''); input.focus(); } else close();
  });
  list.addEventListener('mousedown', (e) => e.preventDefault());   // clicking an option or the arrow keeps focus in the input (blur closes the list)
  $('[data-bp-toggle]', box).addEventListener('mousedown', (e) => e.preventDefault());
  list.addEventListener('click', (e) => {
    const o = e.target.closest('.bp__opt');
    if (o) pick(Number(o.dataset.i));
  });
  list.addEventListener('mousemove', (e) => {
    const o = e.target.closest('.bp__opt');
    if (o && Number(o.dataset.i) !== active) setActive(Number(o.dataset.i));
  });
  input.addEventListener('blur', close);

  // Species changed: a breed picked from the old species' list no longer fits, so clear it
  let lastSp = speciesOf();
  return function speciesChanged() {
    const sp = speciesOf();
    if (sp === lastSp) return;
    const old = optionsFor(lastSp).some((b) => foldText(b[0]) === foldText(input.value));
    const keep = BREED_EXTRA.some((b) => foldText(b[0]) === foldText(input.value));
    if (old && !keep) input.value = '';
    lastSp = sp;
    close();
  };
}
