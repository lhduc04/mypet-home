/* What a pet can be: species, built-in photos, field rules. No stored data here (account-pets.js has the pets). */
import { VN_PROVINCES } from './provinces.js';
import { isoDay } from '../core/util.js';

/* Pet species: the only species table.
   id: specific species, stored on the pet as `animal` (BREEDS uses the same keys) · group: site-wide filter group 'dog' | 'cat' | 'other', stored as `species` · img: picker photo, falls back to dot · zoom: [origin x%, origin y%, scale], brings the animal closer in the small round photo · bg: placeholder colour · hint: breed field hint · wild: ask for the species name instead of a breed, with a legal note */
export const PET_SPECIES = [
  { id: 'dog', group: 'dog', label: 'Chó', img: 'assets/images/pets/dog-corgi.jpg', dot: 'CHÓ', bg: '#F4E3C8', hint: 'VD: Poodle, Phốc sóc, chó ta…' },
  { id: 'cat', group: 'cat', label: 'Mèo', img: 'assets/images/pets/cat-orange.jpg', zoom: [0, 12, 1.9], dot: 'MÈO', bg: '#E6EEF8', hint: 'VD: Anh lông ngắn, mèo ta…' },
  { id: 'bird', group: 'other', label: 'Chim', img: 'assets/images/pets/parrot.jpg', dot: 'CHIM', bg: '#FFF3D6', hint: 'VD: Vẹt, chào mào…' },
  { id: 'rabbit', group: 'other', label: 'Thỏ', img: 'assets/images/pets/rabbit-lop.jpg', dot: 'THỎ', bg: '#FBE7E1', hint: 'VD: Thỏ Hà Lan…' },
  { id: 'fish', group: 'other', label: 'Cá cảnh', img: 'assets/images/shop/fish.webp', zoom: [33, 53, 3.4], dot: 'CÁ', bg: '#E3F0F1', hint: 'VD: Cá vàng, cá betta…' },
  { id: 'hamster', group: 'other', label: 'Hamster', img: 'assets/images/pets/hamster.jpg', dot: 'HAM', bg: '#F6EBD9', hint: 'VD: Hamster Bear, Winter White…' },
  { id: 'guinea-pig', group: 'other', label: 'Bọ ú', img: 'assets/images/pets/guinea-pig.jpg', dot: 'BỌ Ú', bg: '#F3E3D3', hint: 'VD: American, Abyssinian…' },
  { id: 'reptile', group: 'other', label: 'Bò sát', img: 'assets/images/shop/reptile.webp', zoom: [50, 0, 1.5], dot: 'BÒ SÁT', bg: '#EAF5E4', hint: '', wild: true },
  { id: 'other', group: 'other', label: 'Khác', dot: '?', bg: '#EDE6F5', hint: '', wild: true }
];
export const petSpecies = (id) => PET_SPECIES.find((s) => s.id === id);

/* p.photo is a PET_STOCK image or an uploaded 320 × 320 JPEG data URL; without it petPic() shows p.bg and
   the first letter. Stock photos: assets/images/pets/, Unsplash License. BACKEND: docs/api.md#pets */
export const PET_STOCK = [
  ['dog-golden', 'dog', 'Chó Golden'], ['dog-corgi', 'dog', 'Chó Corgi'], ['dog-pug', 'dog', 'Chó Pug'], ['dog-fluffy', 'dog', 'Chó nhỏ lông xù'],
  ['cat-white-brown', 'cat', 'Mèo trắng nâu'], ['cat-orange', 'cat', 'Mèo cam'], ['cat-black-white', 'cat', 'Mèo đen trắng'], ['cat-grey', 'cat', 'Mèo xám'],
  ['rabbit-grey', 'other', 'Thỏ xám'], ['rabbit-lop', 'other', 'Thỏ tai cụp'], ['hamster', 'other', 'Hamster'], ['guinea-pig', 'other', 'Bọ ú'], ['parrot', 'other', 'Vẹt']
].map(([id, species, label]) => ({ id, species, label, src: `assets/images/pets/${id}.jpg` }));
const PET_PHOTO_MAX = 150000;   // data URL length (a 320px JPEG is usually 15–40 KB)
// Goes straight into src, so only stock paths or a well-formed JPEG data URL
export const petPhotoOk = (v) => typeof v === 'string' && (PET_STOCK.some((s) => s.src === v)
  || (v.length < PET_PHOTO_MAX && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v)));

// { text: '2 tuổi 3 tháng', months: 27 }, using the local date
export function petAge(birth) {
  const [y, m, d] = String(birth).split('-').map(Number);
  const now = new Date();
  let months = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m) - (now.getDate() < d ? 1 : 0);
  months = Math.max(0, months);
  const yrs = Math.floor(months / 12);
  const mo = months % 12;
  const text = months < 1 ? 'Dưới 1 tháng' : [yrs ? `${yrs} tuổi` : '', mo ? `${mo} tháng` : ''].filter(Boolean).join(' ');
  return { text, months };
}

/* Pet field rules shared by add-pet, the edit dialog, the weight log and the stored-data checks (PetsCreated.ok, applyPetEdit).
   MAX: max lengths, applied by PetRules.limit (not in HTML) · kg(v): typed text → kg, 0 when empty or invalid · chip(v): strips spaces · msg.*: form messages, '' = valid · field(k, v): checks a stored value, since localStorage can be edited by hand */
export const PetRules = {
  MAX: { name: 30, breed: 40, speciesLabel: 40, color: 40, marks: 160, health: 200, microchip: 19,   // 15 digits + spaces
    placeWard: 60, placeAddress: 120 },
  SEX: ['Đực', 'Cái', 'Chưa rõ'],
  // Neutered status, owner-declared; '' = Chưa rõ (also every pet created before the field existed)
  NEUTERED: { yes: 'Đã triệt sản', no: 'Chưa triệt sản' },
  // Background of the profile header, the owner's pick; '' = the default dots. Drawn by [data-cover] in profile.css
  COVER: { circles: 'Circles', paws: 'Paws', contour: 'Contour', scales: 'Scales', bubbles: 'Bubbles', treats: 'Treats', stars: 'Starry Night',
    'moon-crescent': 'Crescent', 'moon-half': 'Half Moon', 'moon-full': 'Full Moon', 'moon-waning': 'Waning Moon' },
  // The 12 constellations, for every owner; one colour per element (fire, earth, air, water)
  COVER_ZODIAC: { 'zodiac-aries': 'Aries', 'zodiac-taurus': 'Taurus', 'zodiac-gemini': 'Gemini', 'zodiac-cancer': 'Cancer',
    'zodiac-leo': 'Leo', 'zodiac-virgo': 'Virgo', 'zodiac-libra': 'Libra', 'zodiac-scorpio': 'Scorpio',
    'zodiac-sagittarius': 'Sagittarius', 'zodiac-capricorn': 'Capricorn', 'zodiac-aquarius': 'Aquarius', 'zodiac-pisces': 'Pisces' },
  // Stained glass, drawn for MyPet: webp pictures instead of a mask (profile.css "Stained glass")
  COVER_GLASS: { 'glass-wisteria': 'Wisteria', 'glass-rose': 'Rose Window', 'glass-birch': 'Birch Grove' },
  // Old Vietnamese houses, drawn for MyPet; pictures like the stained glass
  COVER_NOSTALGIC: { 'nostalgic-tiles': 'Old House Tiles' },
  // Only for owners who are MyPet ambassadors (Account.isAmbassador): deep colour, pale line pattern
  COVER_AMB: { rosette: 'Emerald', sunburst: 'Midnight', waves: 'Ocean', damask: 'Velvet',
    silk: 'Silk', deco: 'Deco', argyle: 'Argyle', orbit: 'Orbit',
    drum: 'Bronze Drum', lotus: 'Lotus', tile: 'Cement Tile', cloud: 'Cloud Scroll', ripple: 'Ripples' },
  coverDark: (v) => /^(stars$|moon-|zodiac-|glass-|nostalgic-)/.test(v) || Object.hasOwn(PetRules.COVER_AMB, v),   // white text on these
  // All four optional; province from VN_PROVINCES, ward typed by hand
  PLACE: ['placeProvince', 'placeWard', 'placeAddress', 'placeKind'],
  PLACE_KINDS: ['Nuôi tại nhà', 'Trang trại', 'Cơ sở lưu trú', 'Khác'],
  BIRTH_MIN: '1990-01-01',
  kgOk: (n) => typeof n === 'number' && n > 0 && n < 200,
  kg(v) {
    const s = String(v ?? '').trim();
    if (!/^\d{1,3}([.,]\d{1,2})?$/.test(s)) return 0;
    const n = Number(s.replace(',', '.'));
    return PetRules.kgOk(n) ? n : 0;
  },
  chip: (v) => String(v ?? '').replace(/\s/g, ''),
  msg: {
    name: (v) => (v.trim() ? '' : 'Nhập tên bé.'),
    breed: (v) => (v.trim() ? '' : 'Nhập giống. Không rõ thì ghi "Lai" hoặc "Chưa rõ".'),
    birth: (v) => (!v ? '' : v > isoDay() ? 'Ngày sinh không được sau hôm nay.'
      : v < PetRules.BIRTH_MIN ? 'Ngày sinh chưa đúng, bạn kiểm tra lại năm.' : ''),
    // a pet that already has a weight cannot clear it
    weight: (v, required) => (!v.trim() ? (required ? 'Bé đã có cân nặng nên không để trống được. Nhập số kg, VD: 28,2' : '')
      : PetRules.kg(v) ? '' : 'Nhập cân nặng hợp lệ (kg, dưới 200), VD: 28,2'),
    microchip: (v) => (/^(\d{15})?$/.test(PetRules.chip(v)) ? '' : 'Số microchip gồm đúng 15 chữ số.'),
    vacDate: (v) => (v && v > isoDay() ? 'Ngày tiêm không được sau hôm nay.' : '')
  },
  field(k, v) {
    const M = PetRules.MAX;
    switch (k) {
      case 'name': case 'breed': case 'speciesLabel': return typeof v === 'string' && !!v.trim() && v.length <= M[k];
      case 'color': case 'marks': case 'health': return typeof v === 'string' && v.length <= M[k];
      case 'sex': return PetRules.SEX.includes(v);
      case 'neutered': return v === '' || (typeof v === 'string' && Object.hasOwn(PetRules.NEUTERED, v));
      case 'cover': return v === '' || (typeof v === 'string' && [PetRules.COVER, PetRules.COVER_ZODIAC, PetRules.COVER_GLASS, PetRules.COVER_NOSTALGIC, PetRules.COVER_AMB].some((c) => Object.hasOwn(c, v)));
      case 'birth': return v === '' || (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v));
      case 'weightKg': return v === null || PetRules.kgOk(v);   // null = no weight yet
      case 'microchip': return typeof v === 'string' && /^(\d{15})?$/.test(v);
      case 'placeProvince': return v === '' || VN_PROVINCES.includes(v);
      case 'placeKind': return v === '' || PetRules.PLACE_KINDS.includes(v);
      case 'placeWard': case 'placeAddress': return typeof v === 'string' && v.length <= M[k];
      default: return false;
    }
  },
  limit(els) { Object.keys(els).forEach((k) => { if (els[k] && PetRules.MAX[k]) els[k].maxLength = PetRules.MAX[k]; }); },
  // "Số 12 Kim Mã, Phường Giảng Võ, Hà Nội · Nuôi tại nhà", or ''
  placeText(p) {
    const addr = [p.placeAddress, p.placeWard, p.placeProvince].filter(Boolean).join(', ');
    return [addr, p.placeKind].filter(Boolean).join(' · ');
  }
};
