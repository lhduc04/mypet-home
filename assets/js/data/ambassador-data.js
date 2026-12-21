/* =========================================================
   DỮ LIỆU MẪU – TRANG ĐẠI SỨ MYPET
   Tên, khu vực, câu nói để null: MyPet cung cấp thông tin người thật rồi điền vào.
   Giá trị null hiện thành [placeholder] trên trang. Bản thật lấy từ API backend.
   ========================================================= */

// Nhóm đại sứ (giống app MyPet): dùng cho chip lọc, nhãn trên thẻ đại sứ và câu hỏi "Nhóm đại sứ" trong form đăng ký.
// desc = 1 dòng giải thích dưới tên nhóm trong form. askJob = bắt buộc ghi nghề nghiệp / chuyên môn khi chọn nhóm này.
const AMB_ROLES = [
  { id: 'cong-dong', label: 'Đại sứ cộng đồng', desc: 'Kết nối người nuôi quanh bạn: tìm bé thất lạc, nhận nuôi, chiến dịch.' },
  { id: 'chuyen-mon', label: 'Đại sứ chuyên môn', desc: 'Bác sĩ thú y, huấn luyện viên, groomer… chia sẻ kiến thức chăm sóc đúng.', askJob: true },
  { id: 'du-lich', label: 'Đại sứ du lịch & trải nghiệm', desc: 'Giới thiệu điểm đến, quán, nơi lưu trú thân thiện với thú cưng.' },
  { id: 'sang-tao', label: 'Đại sứ sáng tạo', desc: 'Nghệ sĩ, nhà sáng tạo nội dung lan tỏa việc nuôi có trách nhiệm.' }
];

const AMBASSADORS = [
  { name: null, role: 'sang-tao', area: null, quote: null },
  { name: null, role: 'chuyen-mon', area: null, quote: null },
  { name: null, role: 'cong-dong', area: null, quote: null },
  { name: null, role: 'du-lich', area: null, quote: null },
  { name: null, role: 'cong-dong', area: null, quote: null },
  { name: null, role: 'chuyen-mon', area: null, quote: null },
  { name: null, role: 'du-lich', area: null, quote: null },
  { name: null, role: 'sang-tao', area: null, quote: null }
];
