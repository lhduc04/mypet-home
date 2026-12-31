/* Members store: people the owner shares pet profiles with (account.html?section=members).
   mypet_members = [{ id, name, email, status: 'pending' | 'accepted', sample, invitedAt, perms: { [petId]: { view, add, edit, del } } }].
   Never saved (or unreadable) = the sample member below, so a first visit is not empty; the first change saves it with the rest.
   Same pattern as PetData (pet-data.js): reads return a Promise, writes are still synchronous in the demo and
   return false when the browser refuses to store (a server version returns a Promise).
     Members.list()                 → Promise<[member]>
     Members.invite({ name, email }) → member | null   starts with view on every pet
     Members.setPerms(id, perms)    → bool
     Members.accept(id)             → bool   demo only: plays the invitee accepting
     Members.remove(id)             → bool
     Members.dropPet(petId)         → bool   a deleted pet's permissions (the server does this itself)
   BACKEND: docs/api.md#members */
import { readJSON, writeJSON } from '../core/util.js';
import { ACCOUNT_PETS } from './data.js';

const MEMBERS_KEY = 'mypet_members';
const MEMBERS_SEED = [{
  id: 'm-mau', name: 'Người cùng chăm (mẫu)', email: 'nguoi.cung.cham@example.com', status: 'accepted', sample: true, invitedAt: '2026-12-01T09:00:00.000Z',
  perms: { milo: { view: true, add: true }, mochi: { view: true } }
}];
function readMembers() {
  const v = readJSON(MEMBERS_KEY);
  if (v === null) return JSON.parse(JSON.stringify(MEMBERS_SEED));
  return Array.isArray(v) ? v.filter((m) => m && typeof m.id === 'string' && typeof m.email === 'string') : [];
}
// Applies fn to the member with this id and saves; false if missing or not stored
function changeMember(id, fn) {
  const all = readMembers();
  const m = all.find((x) => x.id === id);
  if (!m) return false;
  fn(m);
  return writeJSON(MEMBERS_KEY, all);
}
export const Members = {
  list: () => Promise.resolve().then(readMembers),
  invite({ name, email }) {
    const m = { id: `m-${Date.now().toString(36)}`, name, email, status: 'pending', invitedAt: new Date().toISOString(),
      perms: Object.fromEntries(ACCOUNT_PETS.map((p) => [p.id, { view: true, add: false, edit: false, del: false }])) };
    return writeJSON(MEMBERS_KEY, readMembers().concat(m)) ? m : null;
  },
  setPerms: (id, perms) => changeMember(id, (m) => { m.perms = JSON.parse(JSON.stringify(perms)); }),
  accept: (id) => changeMember(id, (m) => { m.status = 'accepted'; }),
  remove: (id) => writeJSON(MEMBERS_KEY, readMembers().filter((m) => m.id !== id)),
  dropPet(petId) {
    if (readJSON(MEMBERS_KEY) === null) return true;   // only the sample: nothing saved to clean
    const all = readMembers();
    all.forEach((m) => { if (m.perms && typeof m.perms === 'object') delete m.perms[petId]; });
    return writeJSON(MEMBERS_KEY, all);
  }
};
