/* =========================================================
   TIỆN ÍCH DÙNG CHUNG – chỉ hàm thuần, không đụng giao diện.
   Nạp ĐẦU TIÊN trong <body> ở mọi trang (trước data.js, demo-account.js, auth.js), kể cả trang đăng nhập
   không có layout.js. Thêm hàm vào đây thay vì chép lại ở từng file.
   ========================================================= */

// Bỏ dấu tiếng Việt, chữ thường, bỏ khoảng trắng 2 đầu: "Đà Nẵng " → "da nang". Dùng để tìm kiếm không cần dấu.
const foldText = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
