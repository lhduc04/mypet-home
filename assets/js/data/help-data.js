/* Help centre FAQ. a: null = MyPet has not written the answer: the page then shows only the link, and leaves out a question with neither. The question id is the URL hash (help.html#what-is-petid); the PetID mega menu links to them. link: optional page that does the task.
   BACKEND: docs/api.md#content */
export const HELP_TOPICS = [
  {
    id: 'petid', label: 'PetID & thẻ QR',
    items: [
      { id: 'what-is-petid', q: 'PetID là gì?', a: null, link: { label: 'Đăng ký PetID', href: 'add-pet.html' } },
      { id: 'petid-fee', q: 'Đăng ký PetID có mất phí không?', a: null, link: { label: 'Đăng ký PetID', href: 'add-pet.html' } },
      { id: 'where-qr-tag', q: 'Thẻ QR đeo ở đâu?', a: null, link: { label: 'Xem thẻ PetID của bé', href: 'pet-profile.html' } },
      { id: 'lost-tag', q: 'Mất thẻ thì sao?', a: null, link: { label: 'Mở hồ sơ thú cưng', href: 'pet-profile.html' } },
      { id: 'what-scan-shows', q: 'Người nhặt được bé quét QR sẽ thấy những gì?', a: null, link: { label: 'Chọn thông tin hiện khi quét QR', href: 'account.html' } },
      { id: 'petid-lookup', q: 'Tra cứu mã PetID hoặc số microchip ở đâu?', a: null, link: { label: 'Tra cứu PetID', href: 'petid-lookup.html' } }
    ]
  },
  {
    id: 'lost', label: 'Thất lạc & tìm thấy',
    items: [
      { id: 'pet-missing', q: 'Bé đi lạc, tôi cần làm gì trước tiên?', a: null, link: { label: 'Báo mất thú cưng', href: 'lost-report.html' } },
      { id: 'found', q: 'Tôi nhặt được thú cưng, báo ở đâu?', a: null, link: { label: 'Báo nhặt được', href: 'found-report.html' } },
      { id: 'stray', q: 'Thông báo thả rông của phường, xã là gì?', a: null, link: { label: 'Xem thông báo thả rông', href: 'lost.html?tab=stray' } }
    ]
  },
  {
    id: 'adopt', label: 'Nhận nuôi',
    items: [
      { id: 'apply', q: 'Nộp đơn nhận nuôi thế nào?', a: null, link: { label: 'Xem các bé chờ nhận nuôi', href: 'adopt.html' } },
      { id: 'adoption-fee', q: 'Nhận nuôi có mất phí không?', a: null },
      { id: 'rehome', q: 'Tôi muốn tìm chủ mới cho bé thì đăng tin ở đâu?', a: null, link: { label: 'Đăng tin tìm chủ mới', href: 'adopt-post.html' } }
    ]
  },
  {
    id: 'vets', label: 'Thú y & đặt lịch',
    items: [
      { id: 'booking', q: 'Đặt lịch khám thế nào?', a: null, link: { label: 'Tìm cơ sở thú y', href: 'vets.html' } },
      { id: 'reschedule', q: 'Đổi hoặc hủy lịch hẹn thế nào?', a: null, link: { label: 'Xem lịch hẹn của tôi', href: 'account.html?section=appointments' } },
      { id: 'prices', q: 'Giá hiện trên MyPet có phải giá cuối không?', a: null }
    ]
  },
  {
    id: 'profile', label: 'Hồ sơ & chuyển chủ',
    items: [
      { id: 'transfer', q: 'Chuyển bé cho chủ mới thế nào?', a: null, link: { label: 'Chuyển chủ / tặng', href: 'pet-transfer.html' } },
      { id: 'co-carers', q: 'Cho người nhà cùng xem hồ sơ của bé thế nào?', a: null, link: { label: 'Thành viên & quyền', href: 'account.html?section=members' } },
      { id: 'registration', q: 'Có cần khai báo thú cưng với phường, xã không?', a: null, link: { label: 'Hướng dẫn khai báo', href: 'pet-declaration-guide.html' } }
    ]
  },
  {
    id: 'petshop', label: 'Petshop',
    items: [
      { id: 'delivery', q: 'Giao hàng mất bao lâu?', a: null },
      { id: 'payment', q: 'Có những cách thanh toán nào?', a: null },
      { id: 'returns', q: 'Đổi trả hàng thế nào?', a: null, link: { label: 'Xem đơn hàng của tôi', href: 'account.html?section=orders' } }
    ]
  },
  {
    id: 'account', label: 'Tài khoản',
    items: [
      { id: 'forgot-password', q: 'Tôi quên mật khẩu', a: null, link: { label: 'Lấy lại mật khẩu', href: 'forgot-password.html' } },
      { id: 'change-phone', q: 'Đổi số điện thoại đăng nhập thế nào?', a: null, link: { label: 'Thông tin cá nhân', href: 'account.html' } },
      { id: 'delete-account', q: 'Xóa tài khoản và dữ liệu thế nào?', a: null }
    ]
  }
];
