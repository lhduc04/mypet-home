/* PetID / microchip lookup, faked for the demo (petid-lookup.html). Finding where a chip is registered is backend work; this only covers every UI case and keeps the result shape the backend must return.
   Owner details follow the account's QR settings (qrShowPhone off, qrShowArea on, qrShowFullName off by default, as in account.js section 6). NEVER return the chip number, street address or email; a chip registered elsewhere returns nothing about the owner.
   BACKEND: GET /api/petid/{code} (PetID or chip digits):
   { status: 'found', via: 'petid' | 'chip', pet: { name, species, breed, sex, age, color, marks, petId, photo, verified, lost, owner: { name, phone, area } } }
   { status: 'chip-elsewhere', chip: { number, format, generic, registries: [{ id, name, region, url, foundUrl, updatedAt }] } } (several registries are common for 900-series chips)
   { status: 'chip-unregistered', chip: { number, format, manufacturer: { name, url } } } · { status: 'not-found' } · { status: 'unavailable' } */

// Official, checked websites only; no phone numbers or emails
const CHIP_REGISTRIES = {
  mypet: { name: 'MyPet', region: 'Việt Nam', url: '', foundUrl: 'found-report.html' },
  petlink: { name: 'PetLink', region: 'Mỹ', url: 'https://www.petlink.net/microchip-search/', foundUrl: 'https://www.petlink.net/lost-pet-gallery/report-found-pet/' },
  animalid: { name: 'Animal-ID.net', region: 'Quốc tế', url: 'https://animal-id.net/en/', foundUrl: '' },
  mchip: { name: 'MCHIP', region: 'Mỹ', url: 'https://www.mchip.org/', foundUrl: '' }
};
// Cross-registry lookup, suggested when MyPet has no match
const CHIP_LOOKUP_TOOL = { name: 'AAHA Pet Microchip Lookup', url: 'https://www.aaha.org/for-veterinary-professionals/microchip-registry-lookup-tool-aaha-find-your-pets-microchip-registry/' };

// Sample chip numbers for the "Thử" buttons
const DEMO_CHIPS = {
  '985141004567891': { pet: 'milo' },                                                       // on MyPet
  '956000012345678': { registries: [['petlink', '2026-08-14']] },                            // elsewhere
  '900164000123456': { registries: [['petlink', '2025-03-02'], ['animalid', ''], ['mchip', '2024-11-20']] },   // 900 series
  '977200009876543': { manufacturer: { name: 'Datamars', url: '' } }                         // unregistered
};
const DEMO_CHIP_TRIES = [
  ['985141004567891', 'Chip trên MyPet'], ['956000012345678', 'Chip ở nơi khác'],
  ['900164000123456', 'Chip dòng 900'], ['977200009876543', 'Chip chưa đăng ký']
];

// Chip format by length, shown to the person searching
function chipFormat(n) {
  if (/^\d{15}$/.test(n)) return n.startsWith('900') ? 'ISO 15 số · dòng 900' : 'ISO 15 số';
  if (/^\d{9}$/.test(n)) return '9 số (chip đời cũ)';
  return '10 ký tự (chip đời cũ)';
}

function publicPet(p) {
  const me = typeof Account !== 'undefined' ? Account.get() : {};
  const pick = (k, def) => (typeof me[k] === 'boolean' ? me[k] : def);
  const showPhone = pick('qrShowPhone', false);
  const showArea = pick('qrShowArea', true);
  const showFullName = pick('qrShowFullName', false);
  const fullName = (me.ownerName || '').trim();
  return {
    name: p.name, species: p.speciesLabel, breed: p.breed, sex: p.sex, age: p.age,
    color: p.color, marks: p.marks, petId: p.petId || '',
    photo: p.photo || '', bg: p.bg,   // the photo is public, as on the PetID card
    verified: true, lost: false,
    owner: {
      name: showFullName ? fullName : fullName.split(/\s+/).pop() || '',
      phone: showPhone ? (me.ownerPhone || '') : '',
      area: showArea ? [me.ownerWard, me.ownerProvince].filter(Boolean).join(', ') : ''
    }
  };
}

async function lookupPetId(code) {
  const wanted = String(code || '').toUpperCase();   // codes are printed upper case
  const pets = typeof ACCOUNT_PETS !== 'undefined' ? ACCOUNT_PETS : [];
  if (wanted.startsWith('MP-')) {
    const p = pets.find((x) => x.petId && x.petId.toUpperCase() === wanted);
    return p ? { status: 'found', via: 'petid', pet: publicPet(p) } : { status: 'not-found' };
  }
  const hit = DEMO_CHIPS[wanted];
  if (!hit) return { status: 'not-found' };
  const chip = { number: wanted, format: chipFormat(wanted), generic: wanted.startsWith('900') };
  if (hit.pet) {
    const p = pets.find((x) => x.id === hit.pet);
    return p ? { status: 'found', via: 'chip', pet: publicPet(p) } : { status: 'not-found' };
  }
  if (hit.registries) {
    chip.registries = hit.registries.map(([id, updatedAt]) => Object.assign({ id, updatedAt }, CHIP_REGISTRIES[id]));
    return { status: 'chip-elsewhere', chip };
  }
  chip.manufacturer = hit.manufacturer;
  return { status: 'chip-unregistered', chip };
}
