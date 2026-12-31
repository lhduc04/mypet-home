/* The pet open on pet-profile.html, shared by every file in this folder: pet, rec and care, saving them, and small
   formatting helpers. The three are live bindings: other files import and read them, and change what is inside rec
   and care, but only setOpenPet() (called by selectPet in switcher.js) swaps the pet. */
import { isoDay } from '../../core/util.js';
import { PetRules } from '../../data/pet-rules.js';
import { accountPet, ACCOUNT_PETS } from '../../data/account-pets.js';
import { showToast } from '../../core/layout.js';
import { PET_SAMPLE, petVaccines, petTodos } from '../../data/pet-tasks-data.js';
import { PetData } from '../../data/pet-data.js';

// Selected pet: ?pet=… in the URL, else the last viewed pet (mypet_last_pet), else the first one
export const LAST_PET_KEY = 'mypet_last_pet';
export const lastPet = () => { try { return localStorage.getItem(LAST_PET_KEY); } catch (e) { return null; } };
export const rememberPet = (id) => { try { localStorage.setItem(LAST_PET_KEY, id); } catch (e) { /* storage blocked: ignore */ } };
export let pet = accountPet(new URLSearchParams(location.search).get('pet')) || accountPet(lastPet()) || ACCOUNT_PETS[0];
// The open pet's data, loaded through PetData by selectPet. null until the first load; the tab panels
// stay inert until then. rec = shots, weights, history, ticked tasks · care = diary, reminders, visit / medicine / test records.
export let rec = null;
export let care = null;
export const setOpenPet = (p, r, c) => { pet = p; rec = r; care = c; };
export const sample = () => PET_SAMPLE[pet.id] || { vaccines: [], visits: [], weights: [], docs: [], log: [] };

// Shots and suggested tasks of the open pet
export const vacList = () => petVaccines(pet.id, rec);
export const todoList = () => petTodos(pet.id, rec);

// Device-time dates: isoDay in util.js
const pad = (n) => String(n).padStart(2, '0');
export const today = () => isoDay();
export const vnDate = (iso) => iso.split('-').reverse().join('/');
export const vnNum = (n) => String(n).replace('.', ',');
export const stamp = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : `${vnDate(isoDay(d))} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const parseKg = PetRules.kg;   // pet-rules.js: '28,2' → 28.2, bad input → 0
export const copyText = (text, okMsg) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
  .then(() => showToast(okMsg)).catch(() => showToast(text));

export function addLog(text) {
  rec.log.unshift({ at: new Date().toISOString(), text });
  rec.log = rec.log.slice(0, 50);
}
// Every save may change the most urgent task, so the strip under the name follows (header.js registers paintNext here)
let afterSave = () => {};
export const onSave = (fn) => { afterSave = fn; };
export const saveRec = () => { const ok = PetData.save(pet.id, 'record', rec); afterSave(); return ok; };
export const saveCare = () => { const ok = PetData.save(pet.id, 'care', care); if (ok) afterSave(); return ok; };   // false = browser refused to store (full…)
// Deleting own entries is immediate, with an Undo toast (no prompt). After
// switching pets, rec / care belong to the other pet, so Undo is refused.
export function undoToast(msg, restore) {
  const id = pet.id;
  showToast(msg, { undo: () => (pet.id === id ? restore() : showToast('Đã chuyển sang bé khác nên không hoàn tác được.')) });
}
export const putBack = (list, item, at) => { if (!list.some((x) => x.id === item.id)) list.splice(Math.min(Math.max(at, 0), list.length), 0, item); return list; };
