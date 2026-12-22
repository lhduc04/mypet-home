/* =========================================================
   TRA CỨU PETID / MICROCHIP – bản demo (chưa có máy chủ). Dùng ở petid-lookup.html, nạp sau data.js + layout.js.
   Repo này chỉ làm giao diện: việc tìm nơi đăng ký chip, gọi các hệ thống khác… là của backend. Hàm dưới đây
   chỉ giả lập để vẽ đủ các trường hợp, và giữ đúng dạng kết quả backend cần trả.

   Thông tin công khai của bé: mã khớp 1 bé trong ACCOUNT_PETS (data.js).
   Thông tin chủ nuôi lọc theo ô "Khi ai đó quét QR PetID của bé" trong Tài khoản
   (qrShowPhone mặc định tắt · qrShowArea mặc định bật · qrShowFullName mặc định tắt – giống account.js mục 6).
   KHÔNG BAO GIỜ trả số microchip, số nhà, email của chủ nuôi. Chip đăng ký ở nơi khác: không trả gì về chủ nuôi.

   BACKEND: GET /api/petid/{code} (code = mã PetID hoặc số microchip đã bỏ dấu cách / gạch), giữ nguyên dạng kết quả:
     { status: 'found', via: 'petid' | 'chip', pet: { name, species, breed, sex, age, color, marks, petId, photo, verified, lost,
                                                       owner: { name, phone, area } } }
     { status: 'chip-elsewhere', chip: { number, format, generic, registries: [{ id, name, region, url, foundUrl, updatedAt }] } }
         registries.length > 1 = nhiều nơi có thể giữ hồ sơ (hay gặp ở chip dòng 900 do nhiều hãng phân phối)
     { status: 'chip-unregistered', chip: { number, format, manufacturer: { name, url } } }
     { status: 'not-found' } · { status: 'unavailable' }
   ========================================================= */

// Nơi đăng ký / công cụ tra chip. Chỉ ghi trang web chính thức đã kiểm tra, không ghi số điện thoại / email.
const CHIP_REGISTRIES = {
  mypet: { name: 'MyPet', region: 'Việt Nam', url: '', foundUrl: 'found-report.html' },
  petlink: { name: 'PetLink', region: 'Mỹ', url: 'https://www.petlink.net/microchip-search/', foundUrl: 'https://www.petlink.net/lost-pet-gallery/report-found-pet/' },
  animalid: { name: 'Animal-ID.net', region: 'Quốc tế', url: 'https://animal-id.net/en/', foundUrl: '' },
  mchip: { name: 'MCHIP', region: 'Mỹ', url: 'https://www.mchip.org/', foundUrl: '' }
};
// Công cụ tra chéo nhiều nơi đăng ký (gợi ý khi MyPet không thấy chip)
const CHIP_LOOKUP_TOOL = { name: 'AAHA Pet Microchip Lookup', url: 'https://www.aaha.org/for-veterinary-professionals/microchip-registry-lookup-tool-aaha-find-your-pets-microchip-registry/' };

// Số chip mẫu cho bản demo (nút "Thử" ở cuối khung kết quả). Bản thật: backend tự tra.
const DEMO_CHIPS = {
  '985141004567891': { pet: 'milo' },                                                       // đăng ký trên MyPet
  '956000012345678': { registries: [['petlink', '2026-08-14']] },                            // đăng ký ở nơi khác
  '900164000123456': { registries: [['petlink', '2025-03-02'], ['animalid', ''], ['mchip', '2024-11-20']] },   // chip dòng 900
  '977200009876543': { manufacturer: { name: 'Datamars', url: '' } }                         // chưa ai đăng ký
};
const DEMO_CHIP_TRIES = [
  ['985141004567891', 'Chip trên MyPet'], ['956000012345678', 'Chip ở nơi khác'],
  ['900164000123456', 'Chip dòng 900'], ['977200009876543', 'Chip chưa đăng ký']
];

// Loại số microchip theo độ dài (để hiện cho người tra biết họ đang tra loại nào)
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
    photo: p.photo || '', bg: p.bg,   // ảnh đại diện là thông tin công khai (giống thẻ PetID)
    verified: true, lost: false,
    owner: {
      name: showFullName ? fullName : fullName.split(/\s+/).pop() || '',
      phone: showPhone ? (me.ownerPhone || '') : '',
      area: showArea ? [me.ownerWard, me.ownerProvince].filter(Boolean).join(', ') : ''
    }
  };
}

async function lookupPetId(code) {
  const wanted = String(code || '').toUpperCase();   // so sánh không phân biệt hoa / thường (mã in trên thẻ là chữ hoa)
  const pets = typeof ACCOUNT_PETS !== 'undefined' ? ACCOUNT_PETS : [];
  if (wanted.startsWith('MP-')) {
    const p = pets.find((x) => x.petId && x.petId.toUpperCase() === wanted);
    return p ? { status: 'found', via: 'petid', pet: publicPet(p) } : { status: 'not-found' };
  }
  // Số microchip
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
