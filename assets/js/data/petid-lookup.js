/* =========================================================
   TRA CỨU PETID – bản demo (chưa có máy chủ). Dùng ở petid-lookup.html, nạp sau data.js + layout.js.
   Mã khớp 1 bé trong ACCOUNT_PETS (data.js) → trả thông tin CÔNG KHAI của bé.
   Thông tin chủ nuôi lọc theo ô "Khi ai đó quét QR PetID của bé" trong Tài khoản
   (qrShowPhone mặc định tắt · qrShowArea mặc định bật · qrShowFullName mặc định tắt – giống account.js mục 6).
   KHÔNG BAO GIỜ trả số microchip, số nhà, email của chủ nuôi.
   BACKEND: thay thân hàm bằng GET /api/petid/{code} (máy chủ tự lọc như trên), giữ nguyên dạng kết quả:
     { status: 'found', pet: { name, species, breed, sex, age, color, marks, petId, verified, lost, sample,
                               owner: { name, phone, area } } }
     { status: 'not-found' } · { status: 'unavailable' }
   ========================================================= */
async function lookupPetId(code) {
  const wanted = String(code || '').toUpperCase();   // so sánh không phân biệt hoa / thường (mã in trên thẻ là chữ hoa)
  const pets = typeof ACCOUNT_PETS !== 'undefined' ? ACCOUNT_PETS : [];
  const p = pets.find((x) => x.petId && x.petId.toUpperCase() === wanted);
  if (!p) return { status: 'not-found' };

  const me = typeof Account !== 'undefined' ? Account.get() : {};
  const pick = (k, def) => (typeof me[k] === 'boolean' ? me[k] : def);
  const showPhone = pick('qrShowPhone', false);
  const showArea = pick('qrShowArea', true);
  const showFullName = pick('qrShowFullName', false);
  const fullName = (me.ownerName || '').trim();
  return {
    status: 'found',
    pet: {
      name: p.name, species: p.speciesLabel, breed: p.breed, sex: p.sex, age: p.age,
      color: p.color, marks: p.marks, petId: p.petId,
      verified: true, lost: false, sample: true,   // sample: mã mẫu của tài khoản demo → trang hiện nhãn "Dữ liệu mẫu"
      owner: {
        name: showFullName ? fullName : fullName.split(/\s+/).pop() || '',
        phone: showPhone ? (me.ownerPhone || '') : '',
        area: showArea ? [me.ownerWard, me.ownerProvince].filter(Boolean).join(', ') : ''
      }
    }
  };
}
