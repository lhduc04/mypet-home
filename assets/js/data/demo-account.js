/* =========================================================
   TÀI KHOẢN DEMO GOOGLE – an.nguyen.demo@gmail.com
   Dùng ở login.html, register.html (nạp trước auth.js). Chọn tài khoản này trong hộp "Tiếp tục với Google"
   → DemoAccount.fill(): điền hồ sơ cá nhân, thêm lịch hẹn thú y và đơn hàng Petshop mẫu.
   Chỉ điền ô / danh sách còn trống: không ghi đè dữ liệu người dùng đã nhập trên trình duyệt này.
   Bé (Milo, Mochi, Bông), chi phí, lịch chăm sóc đã là dữ liệu mẫu chung cho mọi tài khoản (data.js, pet-care-data.js).
   Lịch hẹn và đơn hàng chép tên cơ sở / sản phẩm / giá lúc đặt, giống bản ghi thật → cùng dạng Appointments.ok() /
   Orders.ok() (appointment-data.js, order-data.js). Ngày tính theo hôm nay: lúc nào cũng có 1 lịch hẹn sắp tới.
   Bản thật: dữ liệu tài khoản nằm trên máy chủ, không có file này.
   ========================================================= */
const DemoAccount = (() => {
  const NAME = 'Nguyễn Văn An';
  const EMAIL = 'an.nguyen.demo@gmail.com';
  const PHONE = '0901 234 567';
  const ADDRESS = 'Số 12, ngõ 34 Trần Thái Tông, Phường Cầu Giấy, Hà Nội';

  // Các trường của mypet_owner (cùng tên với ô nhập ở account.html)
  const PROFILE = {
    ownerName: NAME, ownerEmail: EMAIL, ownerPhone: PHONE,
    ownerBirthday: '1992-05-18', ownerGender: 'nam',
    ownerProvince: 'Hà Nội', ownerWard: 'Phường Cầu Giấy', ownerStreet: 'Số 12, ngõ 34 Trần Thái Tông',
    emergencyName: 'Trần Thị Bình', emergencyPhone: '0987 654 321', emergencyRelation: 'Vợ / chồng'
  };
  const QR = { qrShowPhone: true, qrShowArea: true, qrShowFullName: false };

  const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];   // theo getDay()
  const pad = (n) => String(n).padStart(2, '0');
  const dayFrom = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const code = (d) => `${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;   // yyMMdd trong mã LK / DH
  const when = (slot, d) => `${slot}, ${WEEKDAYS[d.getDay()]} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;

  function appointments() {
    const appt = ({ n, booked, slot, clinicId, clinicName, clinicAddress, services, pet, petId, status, note, cancelled }) => {
      const d = dayFrom(n);
      const b = dayFrom(booked);
      return {
        id: `LK${code(b)}-${pad(clinicId)}${pad(Math.abs(n) % 100)}`, clinicId: String(clinicId), clinicName, clinicAddress,
        services, estimate: '', pet, petId, date: iso(d), slot, time: when(slot, d),
        fullName: NAME, phone: PHONE, note, status, createdAt: b.toISOString(),
        ...(cancelled !== undefined ? { cancelledAt: dayFrom(cancelled).toISOString() } : {})
      };
    };
    return [
      appt({ n: 3, booked: -2, slot: '09:00', clinicId: 1, clinicName: 'Bệnh viện thú y PetHealth Cầu Giấy',
        clinicAddress: '455 Nguyễn Khang, Yên Hoà, Cầu Giấy, Hà Nội', services: ['Tiêm phòng'],
        pet: 'Milo · Chó · Golden Retriever · 2 tuổi 3 tháng', petId: 'milo', status: 'da-xac-nhan',
        note: 'Tiêm nhắc lại vắc xin dại. Bé hơi sợ kim tiêm, nhờ bác sĩ nhẹ tay.' }),
      appt({ n: -20, booked: -24, slot: '15:00', clinicId: 5, clinicName: 'Bệnh Viện Thú Y PetHealth Hai Bà Trưng',
        clinicAddress: '255A Đường Trần Khát Chân, Bạch Mai, Hà Nội', services: ['Spa & Làm đẹp'],
        pet: 'Mochi · Mèo · Anh lông ngắn · 1 tuổi', petId: 'mochi', status: 'da-hoan-thanh', note: 'Tắm, cắt móng, vệ sinh tai.' }),
      appt({ n: -45, booked: -50, slot: '10:00', clinicId: 2, clinicName: 'Bệnh viện thú y PetHealth Long Biên',
        clinicAddress: '443 Nguyễn Văn Cừ, Ngọc Lâm, Long Biên, Hà Nội', services: ['Khám tổng quát'],
        pet: 'Bông · Thỏ · Hà Lan · 8 tháng', petId: 'bong', status: 'da-huy', note: '', cancelled: -47 })
    ];
  }

  function orders() {
    const receiver = { name: NAME, phone: PHONE, address: ADDRESS };
    const order = ({ n, seq, items, ship, pay, payStatus, status, note }) => {
      const d = dayFrom(n);
      const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
      return { id: `DH${code(d)}-${seq}`, items, subtotal, ship, total: subtotal + ship, receiver, note, pay, payStatus, status, createdAt: d.toISOString() };
    };
    // Sản phẩm, giá lấy từ PRODUCTS (shop-data.js). Phí giao: 30.000đ, miễn phí từ 300.000đ hoặc khi mọi món đều freeship.
    return [
      order({ n: 0, seq: '3107', status: 'cho-xac-nhan', pay: 'cod', payStatus: 'cod', ship: 30000, note: '',
        items: [{ id: 11, name: 'Sữa tắm dịu nhẹ cho chó da nhạy cảm', price: 155000, qty: 1, opts: {}, freeship: false }] }),
      order({ n: -2, seq: '2481', status: 'dang-giao', pay: 'bank', payStatus: 'da-thanh-toan', ship: 0, note: 'Giao giờ hành chính.',
        items: [
          { id: 1, name: 'Hạt khô cho chó trưởng thành vị gà, túi 2 kg', price: 285000, qty: 1, opts: {}, freeship: true },
          { id: 4, name: 'Vòng cổ phản quang có khắc tên', price: 120000, qty: 1, opts: { 'Cỡ': 'L (cổ 40–50 cm)' }, freeship: false }
        ] }),
      order({ n: -16, seq: '1956', status: 'da-giao', pay: 'cod', payStatus: 'da-thanh-toan', ship: 0, note: '',
        items: [
          { id: 2, name: 'Pate cho mèo vị cá ngừ, hộp 85 g', price: 22000, qty: 6, opts: {}, freeship: true },
          { id: 3, name: 'Cát đậu nành cho mèo, khử mùi, túi 6 L', price: 135000, qty: 2, opts: {}, freeship: false }
        ] })
    ];
  }

  // Danh sách đang trống (chưa có / hỏng / mảng rỗng) thì mới ghi bản mẫu
  function seedList(key, list) {
    let cur;
    try { cur = JSON.parse(localStorage.getItem(key)); } catch (e) { cur = null; }
    if (Array.isArray(cur) && cur.length) return;
    localStorage.setItem(key, JSON.stringify(list));
  }

  return {
    NAME, EMAIL,
    // owner = mypet_owner đang có (sửa tại chỗ). Ném lỗi nếu trình duyệt không cho lưu (auth.js bắt và báo).
    fill(owner) {
      Object.entries(PROFILE).forEach(([k, v]) => { if (typeof owner[k] !== 'string' || !owner[k].trim()) owner[k] = v; });
      Object.entries(QR).forEach(([k, v]) => { if (typeof owner[k] !== 'boolean') owner[k] = v; });
      seedList('mypet_appointments', appointments());
      seedList('mypet_orders', orders());
    }
  };
})();
