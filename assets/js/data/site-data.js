/* Contact lines, main menu and mega menus, drawn by layout.js on every page. */

/* MyPet contact and legal info. null hides the row (footer, help menu, help.html, shop
   legal line). These are a real company's legal details, so never fill in sample values. */
export const SITE_CONTACT = {
  company: null, address: null, hotline: null, email: null, zalo: null,
  bct: null,   // Ministry of Industry and Trade e-commerce notice number / link
  app: null,   // app download link; null hides "Tải app MyPet"
  socials: { Facebook: null, Zalo: null, YouTube: null, TikTok: null }
};

/* Nav items */
export const NAV_ITEMS = [
  { id: 'petid', label: 'PetID', main: true, icon: 'i-qr' },
  { id: 'vets', label: 'Thú y', main: true, icon: 'i-steth' },
  { id: 'knowledge', label: 'Kiến thức', sepBefore: true, href: 'knowledge.html' },   // href = plain link, no mega menu
  { id: 'community', label: 'Cộng đồng' }
];

/* Mega menu content. 'cols' = link columns + one featured card; 'cards' = 4 service cards. The phone menu (layout.js) reads cards only.
   Column links are { label, href }, or { label, soon: true } for pages that do not exist yet. */
export const MEGA_MENUS = {
  petid: {
    type: 'cards',
    cards: [
      { title: 'Đăng ký PetID', desc: 'Tạo mã định danh và thẻ QR cho bé.', cta: 'Đăng ký', href: 'add-pet.html' },
      { title: 'Tra cứu PetID', desc: 'Nhập mã trên thẻ để tìm thông tin công khai.', cta: 'Tra cứu', href: 'petid-lookup.html' },
      { title: 'Chuyển chủ / Tặng', desc: 'Chuyển hồ sơ cho chủ mới, giữ nguyên lịch sử sức khỏe.', cta: 'Bắt đầu', href: 'pet-transfer.html' },
      { title: 'Hướng dẫn khai báo', desc: 'Các bước khai báo thú cưng với phường, xã.', cta: 'Xem hướng dẫn', href: 'pet-declaration-guide.html' }
    ]
  },
  vets: {
    type: 'cards',
    cards: [
      { title: 'Tìm cơ sở thú y', desc: 'Lọc theo dịch vụ, loài chữa được và đánh giá.', cta: 'Mở bản đồ', href: 'vets.html?view=map' },
      { title: 'Đặt lịch khám', desc: 'Gửi yêu cầu, cơ sở gọi lại chốt giờ.', cta: 'Đặt lịch', href: 'vet-booking.html' },
      { title: 'Cấp cứu 24/7', desc: 'Cơ sở đang mở cửa, gần bạn nhất.', cta: 'Tìm ngay', href: 'vets.html?emergency=1' }
    ]
  },
  community: {
    type: 'cards',
    cards: [
      { title: 'Nhận nuôi', desc: 'Thú cưng đang cần chủ mới quanh bạn.', cta: 'Tìm bé', href: 'adopt.html' },
      { title: 'Thất lạc & tìm thấy', desc: 'Báo mất, báo tìm thấy và thông báo thả rông của phường, xã.', cta: 'Xem tin', href: 'lost.html' },
      { title: 'Chiến dịch cộng đồng', desc: 'Cùng chung tay vì quyền lợi động vật.', cta: 'Tham gia', href: 'campaign.html' },
      { title: 'Đại sứ MyPet', desc: 'Những người lan tỏa việc nuôi có trách nhiệm.', cta: 'Gặp đại sứ', href: 'ambassadors.html' }
    ]
  }
};
