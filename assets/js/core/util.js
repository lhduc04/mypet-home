/* =========================================================
   TIỆN ÍCH DÙNG CHUNG – chỉ hàm thuần, không đụng giao diện.
   Nạp ĐẦU TIÊN trong <body> ở mọi trang (trước data.js, demo-account.js, auth.js), kể cả trang đăng nhập
   không có layout.js. Thêm hàm vào đây thay vì chép lại ở từng file.
   ========================================================= */

// Bỏ dấu tiếng Việt, chữ thường, bỏ khoảng trắng 2 đầu: "Đà Nẵng " → "da nang". Dùng để tìm kiếm không cần dấu.
const foldText = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

// Số điện thoại VN: bỏ dấu cách, chấm, gạch; +84 → 0. "+84 912.345.678" → "0912345678"
const phoneDigits = (v) => String(v || '').replace(/[\s.-]/g, '').replace(/^\+84/, '0');
const isPhone = (v) => /^0\d{9}$/.test(phoneDigits(v));
const prettyPhone = (v) => phoneDigits(v).replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');   // 0912345678 → 0912 345 678
const PHONE_MSG = 'Số điện thoại cần 10 chữ số, bắt đầu bằng 0.';   // câu báo lỗi chung cho mọi form
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());

// Ngày yyyy-mm-dd theo GIỜ MÁY. Không dùng toISOString(): đó là giờ UTC, trước 7h sáng ở VN sẽ ra ngày hôm qua.
const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isoDayIn = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDay(d); };   // hôm nay + n ngày (n âm = lùi lại)

// Tiền VND: 285000 → "285.000đ" (liền, không dấu cách)
const money = (n) => `${Math.round(n).toLocaleString('vi-VN')}đ`;
// Mã PetID rút gọn để hiển thị: "MP-6FB9E274…42BBB8" → "MP-6FB9…BBB8". Chỉ để đọc lướt: lưu, sao chép, QR, tra cứu luôn dùng mã đầy đủ.
const shortPetId = (id) => { const s = String(id || ''); return /^MP-[0-9A-F]{9,}$/i.test(s) ? `${s.slice(0, 7)}…${s.slice(-4)}` : s; };

// localStorage dạng JSON. Chưa có / hỏng / trình duyệt chặn → giá trị dự phòng.
// Kiểm tra từng phần tử (id hợp lệ, trạng thái có thật…) vẫn do từng kho tự làm sau khi đọc.
function readJSON(key, fallback = null) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; } catch (e) { return fallback; }
}
const readList = (key) => { const v = readJSON(key); return Array.isArray(v) ? v : []; };
const readObj = (key) => { const v = readJSON(key); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
// false = trình duyệt không cho lưu (đầy bộ nhớ, chế độ riêng tư…): trang tự quyết có báo người dùng hay không
function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
}