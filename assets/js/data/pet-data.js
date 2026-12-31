/* PetData: the one place pages read per-pet data from. Every read returns a Promise, so pages already wait,
   guard and show loading the way they will with a server; today the adapters below read browser storage.
   BACKEND: docs/api.md#pets, #pet-care, #expenses

   Parts (PetData.get(petId, part)):
     record   { vaccines, weights, weightHidden, log, done }   mypet_pet_records, petRecord() in pet-tasks-data.js
     care     { diary, reminders, health }                     mypet_pet_care, petCare() in pet-care-data.js
     summary  { next, cost }                                   GET /pets/{id}/summary
              next = { title, date } of the most pressing open task, or null (nextCare());
              cost = costMonth() for this month (pet-care-data.js)
   PetData.nextTasks() → Promise<{ [petId]: next }> for every account pet: the nextTask field of GET /me/pets.

   Reads are cached for the page visit by petId + part, so going back to a pet loads nothing. A failed read
   is not cached (the next call retries). PetData.save(petId, part, value) stores record / care, keeps the
   saved object as the cached value and drops that pet's summary; it returns false when the browser refuses
   to store (still synchronous in the demo; a server version returns a Promise). PetData.forget(petId) drops
   everything cached for a deleted pet. Due wording and colours ("Còn 6 ngày", urgent…) are worked out on the
   page from the date (dueText), so the server sends dates only. */
import { ACCOUNT_PETS } from './account-pets.js';
import { petCare, Expenses, costMonth, savePetCare } from './pet-care-data.js';
import { petRecord, savePetRecord, nextCare, dueText, daysFromToday } from './pet-tasks-data.js';

export const PetData = (() => {
  const cache = new Map();   // 'milo|record' → Promise
  const ADAPTERS = {
    record: (id) => petRecord(id),
    care: (id) => petCare(id),
    summary: (id) => Expenses.list().then(({ all }) => ({ next: nextOf(id), cost: costMonth(all.filter((x) => x.pet === id)) }))
  };
  const SAVERS = { record: savePetRecord, care: savePetCare };
  function nextOf(id) {
    const t = nextCare(id);
    return t ? { title: t.title, date: t.date, kind: t.kind } : null;
  }
  function get(petId, part) {
    const key = `${petId}|${part}`;
    if (!cache.has(key)) {
      const p = Promise.resolve().then(() => ADAPTERS[part](petId));
      p.catch(() => { if (cache.get(key) === p) cache.delete(key); });
      cache.set(key, p);
    }
    return cache.get(key);
  }
  function save(petId, part, value) {
    if (SAVERS[part](petId, value) === false) return false;
    cache.set(`${petId}|${part}`, Promise.resolve(value));
    cache.delete(`${petId}|summary`);
    return true;
  }
  function forget(petId) {
    [...cache.keys()].forEach((k) => { if (k.startsWith(`${petId}|`)) cache.delete(k); });
  }
  const nextTasks = () => Promise.resolve().then(() => Object.fromEntries(ACCOUNT_PETS.map((p) => [p.id, nextOf(p.id)])));
  return { get, save, forget, nextTasks };
})();

// { title, date } → { title, due, level } for display (same wording and levels as the care calendar)
export function nextTaskView(t) {
  if (!t) return null;
  const [due, level] = dueText(daysFromToday(t.date));
  return { title: t.title, due, level };
}
