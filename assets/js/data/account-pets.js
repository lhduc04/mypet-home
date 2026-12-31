/* The account's pets and the browser copies that change them: created, edited, deleted, sorted.
   Everything is applied to ACCOUNT_PETS while this file loads, in the order of the code below. Sample data: replace with API calls once a backend exists. null = no real data yet; the UI leaves that part out. */
import { PET_SPECIES, petSpecies, petPhotoOk, petAge, PetRules } from './pet-rules.js';
import { isoDayIn, readList, writeJSON, readObj } from '../core/util.js';

/* Pets of the demo account. Single source for pet-profile, pet-transfer, adopt-post, account members and PetID lookup. BACKEND: docs/api.md#pets
   petId: always present (issued on create); these are sample codes for trying the lookup · birth: 'yyyy-mm-dd' or '' (then the sample `age` is used) · color, marks: public in PetID lookup · microchip, health, place*: owner only, never in lookup
   Pets created on add-pet.html are appended on load (PetsCreated below). */
export const ACCOUNT_PETS = [
  { id: 'milo', name: 'Milo', photo: 'assets/images/pets/dog-golden.jpg', animal: 'dog', species: 'dog', speciesLabel: 'Chó', breed: 'Golden Retriever', sex: 'Đực', age: '2 tuổi 3 tháng', ageMonths: 27,
    weightKg: 28, weight: '28 kg', color: 'Vàng', marks: 'Đốm trắng ở ngực', birth: '2024-09-14', microchip: '', health: '',
    bg: '#F4E3C8', petId: 'MP-6FB9E274928FF98F670CFF6AA342BBB8' },
  { id: 'mochi', name: 'Mochi', photo: 'assets/images/pets/cat-grey.jpg', animal: 'cat', species: 'cat', speciesLabel: 'Mèo', breed: 'Anh lông ngắn', sex: 'Cái', age: '1 tuổi', ageMonths: 12,
    weightKg: 4.2, weight: '4,2 kg', color: 'Xám xanh', marks: '', birth: '2025-11-28', microchip: '', health: '',
    bg: '#E6EEF8', petId: 'MP-2553A3E542D098B28E4C818FEA25CA21' },
  { id: 'bong', name: 'Bông', photo: 'assets/images/pets/rabbit-lop.jpg', animal: 'rabbit', species: 'other', speciesLabel: 'Thỏ', breed: 'Hà Lan', sex: 'Cái', age: '8 tháng', ageMonths: 8,
    weightKg: 1.6, weight: '1,6 kg', color: 'Trắng nâu', marks: '', birth: '2026-04-12', microchip: '', health: '',
    bg: '#FBE7E1', petId: 'MP-675BB5B75047379FF9113E89394F60C1' }
];
export const accountPet = (id) => ACCOUNT_PETS.find((p) => p.id === id);

/* Sample pet of the guest home page (index.html, home-landing.js). Never one of the account's pets: it is
   not in ACCOUNT_PETS, so it shows in no picker, list or count. The PetID lookup knows it (petid-lookup.js),
   so scanning the sample card's QR opens its public page. publicOwner = what that page shows about the owner
   (a made-up sample person; no phone, so the finder gets "Notify owner"). book = the landing's record
   book, dates counted from today so "còn N ngày" stays right; weights = the last 6 months, one a month. */
export const LANDING_PET = {
  id: 'landing-cat', name: 'Tequila Sunset', photo: 'assets/images/pets/cat-orange.jpg', animal: 'cat', species: 'cat',
  speciesLabel: 'Mèo', breed: 'Anh lông ngắn', sex: 'Đực', age: '3 tuổi', ageMonths: 36, weightKg: 5.4, weight: '5,4 kg',
  color: 'Cam', marks: 'Vằn đậm ở đuôi', birth: '', microchip: '', health: '', bg: '#FBE3CC',
  petId: 'MP-3C7A91E05B4D2F86A1C0E9B7D4F25A63',
  publicOwner: { name: 'Hà', phone: '', area: 'Ba Đình, Hà Nội' },
  book: {
    shots: [
      { name: 'Vắc xin dại', date: isoDayIn(-340), verified: true },
      { name: 'Vắc xin phòng nhiều bệnh', date: isoDayIn(-150), verified: true },
      { name: 'Tẩy giun', date: isoDayIn(-80), verified: false }
    ],
    task: { title: 'Khám sức khỏe định kỳ', dueIn: 5, action: 'Đặt lịch', href: 'vets.html' },
    weights: [4.6, 4.8, 5.0, 5.1, 5.3, 5.4]
  }
};

// Profile edits stored in the browser: mypet_pet_edits = { milo: { name, breed, …, photo } } (photo ''
// = removed). Merged into ACCOUNT_PETS on load so every page sees them. BACKEND: docs/api.md#pets
export const PET_EDITS_KEY = 'mypet_pet_edits';
export const PET_EDIT_FIELDS = ['name', 'breed', 'sex', 'neutered', 'birth', 'weightKg', 'color', 'marks', 'microchip', 'health', 'cover', ...PetRules.PLACE];
export function applyPetEdit(p, ed) {
  PET_EDIT_FIELDS.forEach((k) => {
    const v = ed[k];
    if (v === null || !PetRules.field(k, v)) return;   // invalid values keep the old one; a null weight does not clear an existing one
    p[k] = v;
  });
  if (ed.photo === '') delete p.photo; else if (petPhotoOk(ed.photo)) p.photo = ed.photo;
  p.weight = petWeightText(p.weightKg);
  if (p.birth) { const a = petAge(p.birth); p.age = a.text; p.ageMonths = a.months; } else [p.age, p.ageMonths] = p.ageSample;
}
// Pets created on add-pet.html may have no weight
function petWeightText(kg) { return kg ? `${String(kg).replace('.', ',')} kg` : 'Chưa cập nhật'; }

/* Pets created on add-pet.html, stored in the browser: mypet_pets_created = [{ id: 'p-…', name, animal, speciesLabel, breed, sex, birth, weightKg (number | null), color, marks, microchip, health, neutered?, place*, petId: 'MP-' + 32 hex, photo?, createdAt }]. species and bg come from PET_SPECIES. Old records (species + bg) are read through legacy(). Appended before edits and order are applied.
   id, petId and photo go into href / src, so only well-formed values are accepted. BACKEND: docs/api.md#pets */
const PET_CREATED_KEY = 'mypet_pets_created';
export const PetsCreated = {
  ok(x) {
    return !!x && typeof x === 'object' && typeof x.id === 'string' && /^p-[a-z0-9]{6,24}$/.test(x.id)
      && !!petSpecies(x.animal)
      && ['name', 'speciesLabel', 'breed', 'sex', 'birth', 'weightKg', 'color', 'marks', 'microchip', 'health'].every((k) => PetRules.field(k, x[k]))
      && PetRules.PLACE.concat('neutered').every((k) => x[k] === undefined || PetRules.field(k, x[k]))
      && /^MP-[0-9A-F]{32}$/.test(x.petId)
      && (x.photo === undefined || petPhotoOk(x.photo));
  },
  // Records from before `animal`: each species had its own bg, so match on bg, then on group
  legacy(x) {
    if (!x || typeof x !== 'object' || x.animal !== undefined) return x;
    const s = PET_SPECIES.find((sp) => sp.bg === x.bg) || petSpecies(x.species) || petSpecies('other');
    const { species, bg, ...rest } = x;
    return { ...rest, animal: s.id };
  },
  all() {
    return readList(PET_CREATED_KEY).map((x) => this.legacy(x)).filter((x) => this.ok(x));
  },
  // false = invalid data or storage refused
  add(x) {
    if (!this.ok(x)) return false;
    return writeJSON(PET_CREATED_KEY, this.all().concat(x));
  },
  toAccountPet(x) {
    const s = petSpecies(x.animal);
    const p = { id: x.id, name: x.name, animal: s.id, species: s.group, speciesLabel: x.speciesLabel, breed: x.breed, sex: x.sex,
      age: 'Chưa rõ tuổi', ageMonths: null, weightKg: x.weightKg, weight: petWeightText(x.weightKg), color: x.color, marks: x.marks,
      birth: x.birth, microchip: x.microchip, health: x.health, neutered: x.neutered || '', bg: s.bg, petId: x.petId };
    PetRules.PLACE.forEach((k) => { p[k] = x[k] || ''; });
    if (x.photo) p.photo = x.photo;
    return p;
  }
};
PetsCreated.all().forEach((x) => { if (!accountPet(x.id)) ACCOUNT_PETS.push(PetsCreated.toAccountPet(x)); });

/* Deleted pets: mypet_pets_deleted = ['milo', 'p-…']. Created pets are also removed from
   mypet_pets_created; sample pets can only be hidden here. Filtered out of ACCOUNT_PETS
   on load. pet-profile/delete.js clears the pet's own data on delete. BACKEND: docs/api.md#pets */
export const PetsDeleted = {
  KEY: 'mypet_pets_deleted',
  ids() {
    return readList(this.KEY).filter((x) => typeof x === 'string');
  },
  // false = storage refused
  add(id) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(this.ids().filter((x) => x !== id).concat(id)));
      const created = PetsCreated.all();
      if (created.some((x) => x.id === id)) localStorage.setItem(PET_CREATED_KEY, JSON.stringify(created.filter((x) => x.id !== id)));
      return true;
    } catch (e) { return false; }
  }
};
(function dropDeleted() {
  const gone = new Set(PetsDeleted.ids());
  for (let i = ACCOUNT_PETS.length - 1; i >= 0; i -= 1) if (gone.has(ACCOUNT_PETS[i].id)) ACCOUNT_PETS.splice(i, 1);
})();

ACCOUNT_PETS.forEach((p) => {
  p.ageSample = [p.age, p.ageMonths];
  if (p.birth) { const a = petAge(p.birth); p.age = a.text; p.ageMonths = a.months; }
});
(function loadPetEdits() {
  const saved = readObj(PET_EDITS_KEY);
  ACCOUNT_PETS.forEach((p) => { if (saved[p.id] && typeof saved[p.id] === 'object') applyPetEdit(p, saved[p.id]); });
})();

// Pet order set on account.html?section=pets: mypet_pet_order = ['mochi', 'milo', …]. Applied on load so
// every page uses it; unknown pets keep their original order. BACKEND: docs/api.md#pets
export const PET_ORDER_KEY = 'mypet_pet_order';
export function applyPetOrder(ids) {
  const rank = new Map(ids.map((id, i) => [id, i]));
  const at = (p) => (rank.has(p.id) ? rank.get(p.id) : ids.length);
  ACCOUNT_PETS.sort((a, b) => at(a) - at(b));   // stable sort
}
(function loadPetOrder() {
  const ids = readList(PET_ORDER_KEY).filter((x) => typeof x === 'string');
  if (ids.length) applyPetOrder(ids);
})();
