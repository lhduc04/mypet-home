/* =========================================================
   DỮ LIỆU MẪU – TRUNG TÂM TRỢ GIÚP (help.html)
   Câu hỏi chia theo chủ đề. Câu trả lời CHƯA CÓ (a: null) → giao diện hiện [placeholder], MyPet điền sau.
   id câu hỏi = phần sau dấu # trên link, VD help.html#petid-la-gi mở sẵn câu đó (mega menu PetID dùng các link này).
   link: trang làm được việc đó ngay, hiện dưới câu trả lời (không bắt buộc).
   BACKEND: GET /api/help/faq (MyPet quản lý nội dung, sửa không cần sửa code).
   ========================================================= */
const HELP_TOPICS = [
  {
    id: 'petid', label: 'PetID & thẻ QR',
    items: [
      { id: 'petid-la-gi', q: 'PetID là gì?', a: null, link: { label: 'Đăng ký PetID', href: 'add-pet.html' } },
      { id: 'phi-petid', q: 'Đăng ký PetID có mất phí không?', a: null, link: { label: 'Đăng ký PetID', href: 'add-pet.html' } },
      { id: 'the-qr-deo-o-dau', q: 'Thẻ QR đeo ở đâu?', a: null, link: { label: 'Xem thẻ PetID của bé', href: 'pet-profile.html' } },
      { id: 'mat-the', q: 'Mất thẻ thì sao?', a: null, link: { label: 'Mở hồ sơ thú cưng', href: 'pet-profile.html' } },
      { id: 'quet-qr-thay-gi', q: 'Người nhặt được bé quét QR sẽ thấy những gì?', a: null, link: { label: 'Chọn thông tin hiện khi quét QR', href: 'account.html' } },
      { id: 'tra-cuu-petid', q: 'Tra cứu mã PetID hoặc số microchip ở đâu?', a: null, link: { label: 'Tra cứu PetID', href: 'petid-lookup.html' } }
    ]
  },
  {
    id: 'that-lac', label: 'Thất lạc & tìm thấy',
    items: [
      { id: 'be-di-lac', q: 'Bé đi lạc, tôi cần làm gì trước tiên?', a: null, link: { label: 'Báo mất thú cưng', href: 'lost-report.html' } },
      { id: 'nhat-duoc', q: 'Tôi nhặt được thú cưng, báo ở đâu?', a: null, link: { label: 'Báo nhặt được', href: 'found-report.html' } },
      { id: 'tha-rong', q: 'Thông báo thả rông của phường, xã là gì?', a: null, link: { label: 'Xem thông báo thả rông', href: 'lost.html?tab=tha-rong' } }
    ]
  },
  {
    id: 'nhan-nuoi', label: 'Nhận nuôi',
    items: [
      { id: 'nop-don', q: 'Nộp đơn nhận nuôi thế nào?', a: null, link: { label: 'Xem các bé chờ nhận nuôi', href: 'adopt.html' } },
      { id: 'phi-nhan-nuoi', q: 'Nhận nuôi có mất phí không?', a: null },
      { id: 'tim-chu-moi', q: 'Tôi muốn tìm chủ mới cho bé thì đăng tin ở đâu?', a: null, link: { label: 'Đăng tin tìm chủ mới', href: 'adopt-post.html' } }
    ]
  },
  {
    id: 'thu-y', label: 'Thú y & đặt lịch',
    items: [
      { id: 'dat-lich', q: 'Đặt lịch khám thế nào?', a: null, link: { label: 'Tìm cơ sở thú y', href: 'vets.html' } },
      { id: 'doi-lich', q: 'Đổi hoặc hủy lịch hẹn thế nào?', a: null, link: { label: 'Xem lịch hẹn của tôi', href: 'account.html?muc=lich-hen' } },
      { id: 'gia-kham', q: 'Giá hiện trên MyPet có phải giá cuối không?', a: null }
    ]
  },
  {
    id: 'ho-so', label: 'Hồ sơ & chuyển chủ',
    items: [
      { id: 'chuyen-chu', q: 'Chuyển bé cho chủ mới thế nào?', a: null, link: { label: 'Chuyển chủ / tặng', href: 'pet-transfer.html' } },
      { id: 'cung-cham', q: 'Cho người nhà cùng xem hồ sơ của bé thế nào?', a: null, link: { label: 'Thành viên & quyền', href: 'account.html?muc=thanh-vien' } },
      { id: 'khai-bao', q: 'Có cần khai báo thú cưng với phường, xã không?', a: null, link: { label: 'Hướng dẫn khai báo', href: 'pet-declaration-guide.html' } }
    ]
  },
  {
    id: 'petshop', label: 'Petshop',
    items: [
      { id: 'giao-hang', q: 'Giao hàng mất bao lâu?', a: null },
      { id: 'thanh-toan', q: 'Có những cách thanh toán nào?', a: null },
      { id: 'doi-tra', q: 'Đổi trả hàng thế nào?', a: null, link: { label: 'Xem đơn hàng của tôi', href: 'account.html?muc=don-hang' } }
    ]
  },
  {
    id: 'tai-khoan', label: 'Tài khoản',
    items: [
      { id: 'quen-mat-khau', q: 'Tôi quên mật khẩu', a: null, link: { label: 'Lấy lại mật khẩu', href: 'forgot-password.html' } },
      { id: 'doi-sdt', q: 'Đổi số điện thoại đăng nhập thế nào?', a: null, link: { label: 'Thông tin cá nhân', href: 'account.html' } },
      { id: 'xoa-tai-khoan', q: 'Xóa tài khoản và dữ liệu thế nào?', a: null }
    ]
  }
];
