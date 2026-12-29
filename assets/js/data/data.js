/* =========================================================
   DỮ LIỆU MẪU CHO TRANG CHỦ
   Khi có backend, thay các mảng này bằng dữ liệu lấy từ API
   (ví dụ: fetch('/api/clinics')).
   Giá trị null = chưa có dữ liệu thật → giao diện hiện [placeholder].
   ========================================================= */

/* ---------- Liên hệ & pháp lý của MyPet ----------
   null = chưa có thông tin thật → dòng đó không hiện (footer, menu Hỗ trợ, help.html, dòng pháp lý ở petshop).
   Không điền số mẫu: đây là thông tin pháp lý của công ty thật. socials: tên mạng → URL. */
const SITE_CONTACT = {
  company: null, address: null, hotline: null, email: null, zalo: null,
  bct: null,   // số / link xác nhận đã thông báo Bộ Công Thương (website bán hàng)
  app: null,   // link tải app MyPet (trang tải / App Store / Google Play). null → menu Hỗ trợ không có dòng "Tải app MyPet"
  socials: { Facebook: null, Zalo: null, YouTube: null, TikTok: null }
};

/* ---------- Menu tầng 2 ---------- */
const NAV_ITEMS = [
  { id: 'petid', label: 'PetID', main: true, icon: 'i-qr' },
  { id: 'thuy', label: 'Thú y', main: true, icon: 'i-steth' },
  { id: 'kienthuc', label: 'Kiến thức', sepBefore: true, href: 'knowledge.html' },   // có href = link thẳng sang trang, không mở mega menu
  { id: 'congdong', label: 'Cộng đồng' }
  // Petshop cũng không mở mega menu: là link sang petshop.html (xem layout.js)
];

/* Nội dung mega menu của từng mục.
   type 'cols'  = các cột link + 1 thẻ nổi bật bên phải
   type 'cards' = 4 thẻ dịch vụ + 1 hàng link nhanh
   Mỗi link là { label, href } khi đã có trang, hoặc { label, soon: true } khi chưa có (nhãn "Sắp có", bấm hiện thông báo). */
const MEGA_MENUS = {
  petid: {
    type: 'cards',
    cards: [
      { title: 'Đăng ký PetID', desc: 'Tạo mã định danh và thẻ QR cho bé.', cta: 'Đăng ký', href: 'add-pet.html' },
      { title: 'Tra cứu PetID', desc: 'Nhập mã trên thẻ để tìm thông tin công khai.', cta: 'Tra cứu', href: 'petid-lookup.html' },
      { title: 'Chuyển chủ / Tặng', desc: 'Chuyển hồ sơ cho chủ mới, giữ nguyên lịch sử sức khỏe.', cta: 'Bắt đầu', href: 'pet-transfer.html' },
      { title: 'Hướng dẫn khai báo', desc: 'Các bước khai báo thú cưng với phường, xã.', cta: 'Xem hướng dẫn', href: 'pet-declaration-guide.html' }
    ],
    linksLabel: 'Hỏi nhanh:',
    links: [
      { label: 'PetID là gì?', href: 'help.html#petid-la-gi' },
      { label: 'Thẻ QR đeo ở đâu?', href: 'help.html#the-qr-deo-o-dau' },
      { label: 'Mất thẻ thì sao?', href: 'help.html#mat-the' }
    ]
  },
  thuy: {
    type: 'cards',
    cards: [
      { title: 'Tìm cơ sở thú y', desc: 'Lọc theo dịch vụ, loài chữa được và đánh giá.', cta: 'Mở bản đồ', href: 'vets.html?view=map' },
      { title: 'Đặt lịch khám', desc: 'Chọn cơ sở, giờ khám và hồ sơ của bé.', cta: 'Đặt lịch', href: 'vet-booking.html' },
      { title: 'Cấp cứu 24/7', desc: 'Cơ sở đang mở cửa, gần bạn nhất.', cta: 'Tìm ngay', href: 'vets.html?emergency=1' },
      { title: 'Tiêm phòng', desc: 'Lịch tiêm theo tuổi, nhắc trước khi đến hạn.', cta: 'Xem lịch tiêm', href: 'article.html?id=11' }
    ],
    linksLabel: 'Theo dịch vụ:',
    links: [
      { label: 'Phòng khám', href: 'vets.html?type=phong-kham' },
      { label: 'Bệnh viện', href: 'vets.html?type=benh-vien' },
      { label: 'Tiêm phòng', href: 'vets.html?service=tiem-phong' },
      { label: 'Xét nghiệm', href: 'vets.html?service=xet-nghiem' },
      { label: 'Pet hotel', href: 'vets.html?stay=1' },
      { label: 'Spa / Grooming', href: 'vets.html?service=spa' },
      { label: 'Dinh dưỡng', href: 'knowledge-list.html?chu-de=dinh-duong' },
      { label: 'Huấn luyện', href: 'knowledge-list.html?chu-de=hanh-vi' }
    ]
  },
  // Kiến thức không có mega menu: bấm "Kiến thức" là sang thẳng knowledge.html (xem NAV_ITEMS)
  congdong: {
    type: 'cards',
    cards: [
      { title: 'Nhận nuôi', desc: 'Thú cưng đang cần chủ mới quanh bạn.', cta: 'Tìm bé', href: 'adopt.html' },
      { title: 'Thất lạc & tìm thấy', desc: 'Báo mất, báo tìm thấy và thông báo thả rông của phường, xã.', cta: 'Xem tin', href: 'lost.html' },
      { title: 'Chiến dịch cộng đồng', desc: 'Cùng chung tay vì quyền lợi động vật.', cta: 'Tham gia', href: 'campaign.html' },
      { title: 'Đại sứ MyPet', desc: 'Những người lan tỏa việc nuôi có trách nhiệm.', cta: 'Gặp đại sứ', href: 'ambassadors.html' }
    ],
    linksLabel: 'Khác:',
    links: [{ label: 'Mua / bán vật nuôi', soon: true }, { label: 'Hỏi đáp', href: 'help.html' }, { label: 'Nhóm theo khu vực', soon: true }]
  }
};

/* ---------- Cơ sở thú y (trang chủ + 3 trang Dịch vụ thú y) ----------
   Cơ sở 1–4 và 35–131: lấy từ danh bạ chính thức mypet.com.vn/co-so-thu-y (sourceUrl, trang ghi
     "tổng hợp từ nguồn công khai ngày 21/10/2026"; 130–131 là 2 cơ sở "Đối tác MyPet" của Công ty CP MyPet).
     Chỉ chép điều trang nói: tên, địa chỉ, điện thoại, giờ, thẻ dịch vụ, ảnh (assets/images/vets/, thu nhỏ còn 640px).
     Giờ chỉ thành bảng 7 ngày khi trang ghi rõ "thứ Hai–Chủ nhật"; còn lại giữ nguyên chữ ở hoursText.
     district = phần khu vực cuối địa chỉ (trang dùng lẫn tên quận cũ và phường mới). Không có x, y (chưa có tọa độ).
     5 cơ sở trùng với 1–5 không thêm lại.
     Trường nào không ghi (null) là dữ liệu CHƯA CÓ — cần MyPet bổ sung và xác minh.
     Giao diện hiện [placeholder] và không coi là "có" khi lọc.
   Cơ sở 5–34 (sample: true): thông tin công khai dùng cho demo, lấy từ trang từng cơ sở
     trên petnhaminh.vn (sourceUrl, số liệu ngày 15–18/11/2026). Trên giao diện có nhãn "Dữ liệu mẫu";
     cần đối chiếu lại với cơ sở trước khi dùng trong sản phẩm thật.
     Chỉ ghi điều trang nguồn nói rõ: loài chỉ ghi khi trang nêu "chó mèo"; cấp cứu / lưu trú
     chỉ ghi true khi trang có; trang không nói thì để null (giao diện hiện [placeholder]).
     rating/reviewCount là điểm Google Maps mà trang nguồn trích lại.

   id            số trên link: vet-detail.html?id=1
   type          'benh-vien' | 'phong-kham' (tên hiển thị ở FILTER_OPTIONS.types)
   district      khu vực, dùng cho bộ lọc "Khu vực"
   services      tên dịch vụ, viết giống FILTER_OPTIONS.services[].label
   species       loài tiếp nhận, viết giống FILTER_OPTIONS.species[].label
   hours         giờ mở cửa 7 ngày [Thứ Hai … Chủ Nhật]: '08:00-20:00' hoặc 'Nghỉ'
   hoursText     giờ nguyên văn từ nguồn khi không đủ để lập bảng 7 ngày (hoặc ghi chú thêm, VD "Mở cả lễ Tết")
   photo         ảnh cơ sở (đường dẫn trong repo); null → khung icon
   partner       true = "Đối tác MyPet"
   emergency247  nhận cấp cứu 24/7 (đã xác minh)
   inpatient     có chỗ lưu trú cho thú cưng (nội trú / khách sạn thú cưng)
   rating        điểm đánh giá thật – chỉ hiện khi khác null
   serviceGroups bảng dịch vụ theo nhóm ở trang chi tiết
   prices        bảng giá cho form đặt lịch: { 'id dịch vụ': [giá thấp nhất, giá cao nhất] } (đồng),
                 id lấy ở FILTER_OPTIONS.services. null = cơ sở chưa gửi bảng giá → form ghi "chưa cập nhật giá"
   x, y          vị trí trên BẢN ĐỒ MINH HỌA (%), không phải tọa độ thật */
const CLINIC_EMPTY = {
  type: null, phone: null, services: [], species: null, rating: null, reviewCount: null, distanceKm: null,
  hours: null, emergency247: null, inpatient: null, verified: null, intro: null, doctors: null, equipment: null,
  serviceGroups: null, emergencyNote: null, website: null, social: null, sourceUrl: null, prices: null, sample: false, x: null, y: null,
  hoursText: null, photo: null, partner: false
};

const CLINICS = [
  // services: mypet.com.vn ghi "Khám chữa bệnh" → xếp vào nhóm "Khám tổng quát" của bộ lọc
  { id: 1, name: 'Bệnh viện thú y PetHealth Cầu Giấy', type: 'benh-vien', province: 'Hà Nội', district: 'Cầu Giấy',
    address: '455 Nguyễn Khang, Yên Hoà, Cầu Giấy, Hà Nội', phone: '0975639882', services: ['Khám tổng quát'], x: 40, y: 40,
    photo: 'assets/images/vets/vet_hn_54f34894d63e7ed242940f27-8d607440f5d1.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pethealth-cau-giay' },
  { id: 2, name: 'Bệnh viện thú y PetHealth Long Biên', type: 'benh-vien', province: 'Hà Nội', district: 'Long Biên',
    address: '443 Nguyễn Văn Cừ, Ngọc Lâm, Long Biên, Hà Nội', phone: '0933428882', services: ['Khám tổng quát'], x: 74, y: 34,
    photo: 'assets/images/vets/vet_hn_39dda4d5fd48d148d8e5227c-533599674ff6.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pethealth-long-bien' },
  { id: 3, name: 'Bệnh viện thú y PetHealth Bắc Từ Liêm', type: 'benh-vien', province: 'Hà Nội', district: 'Bắc Từ Liêm',
    address: '286 Trần Cung, Cổ Nhuế, Bắc Từ Liêm, Hà Nội', phone: '0986947882', services: ['Khám tổng quát'], x: 30, y: 20,
    photo: 'assets/images/vets/vet_hn_5a2b6189ac27aebad758ff6e-3912cb3da350.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pethealth-bac-tu-liem' },
  { id: 4, name: 'Bệnh viện thú y PetHealth Mỹ Đình', type: 'benh-vien', province: 'Hà Nội', district: 'Từ Liêm',
    address: '87 ngõ 59 Dương Khuê, Từ Liêm, Hà Nội', phone: '0936005882', services: ['Khám tổng quát'], x: 24, y: 52,
    photo: 'assets/images/vets/vet_hn_71b05febcd0ac5fb3ded57cf-61f121134ecd.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pethealth-my-dinh' },

  // ----- DỮ LIỆU DEMO TỔNG HỢP TỪ PETNHAMINH.VN -----
  { id: 5, sample: true, name: 'Bệnh Viện Thú Y PetHealth Hai Bà Trưng', type: 'benh-vien', province: 'Hà Nội', district: 'Hai Bà Trưng',
    address: '255A Đường Trần Khát Chân, Bạch Mai, Hà Nội', phone: '0326908882',
    services: ['Khám tổng quát', 'Spa & Làm đẹp'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 644,
    hours: Array(7).fill('00:00-24:00'), emergency247: true, inpatient: true,
    intro: 'Cơ sở thú y phục vụ khám và điều trị bệnh cho chó mèo, đồng thời cung cấp dịch vụ lưu trú và spa.',
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Khám bệnh', 'Điều trị'] },
      { group: 'Chăm sóc', items: ['Spa-grooming', 'Lưu trú'] }
    ],
    sourceUrl: 'https://petnhaminh.vn/co-so/benh-vien-thu-y-pethealth-hai-ba-trung-2', x: 64, y: 61,
    photo: 'assets/images/vets/vet_hn_ad363fcba578dc7c1cb71835-99357fabffd1.webp' },   // ảnh: mypet.com.vn/co-so-thu-y
  { id: 6, sample: true, name: 'Phòng Khám Thú Y AT Pet Care Thủ Dầu Một', type: 'phong-kham', province: 'TP. Hồ Chí Minh', district: 'Thủ Dầu Một',
    address: '386 Đường Cách Mạng Tháng Tám, Phường Thủ Dầu Một, TP. Hồ Chí Minh',
    phone: '0918708179', services: ['Khám tổng quát', 'Tiêm phòng', 'Xét nghiệm & Siêu âm', 'Phẫu thuật'], species: ['Chó', 'Mèo'],
    rating: 5, reviewCount: 445, hours: Array(7).fill('08:00-20:00'), emergency247: false, inpatient: false,
    intro: 'Phòng khám cung cấp tư vấn và điều trị, xét nghiệm, siêu âm, phẫu thuật, tiêm ngừa và đồ dùng thú cưng.',
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Tư vấn và điều trị', 'Phẫu thuật'] },
      { group: 'Phòng bệnh & chẩn đoán', items: ['Tiêm phòng', 'Xét nghiệm', 'Siêu âm'] }
    ],
    sourceUrl: 'https://petnhaminh.vn/co-so/phong-kham-thu-y-at-pet-care-thu-dau-mot', website: 'https://atpetcare.vn', x: 34, y: 11 },
  { id: 7, sample: true, name: 'Thú Y PAC - Paws Animal Clinic', type: 'phong-kham', province: 'TP. Hồ Chí Minh', district: 'Thủ Đức',
    address: '240 Đặng Văn Bi, Thủ Đức, TP. Hồ Chí Minh', phone: '0988585008',
    services: ['Khám tổng quát', 'Tiêm phòng', 'Xét nghiệm & Siêu âm'], species: ['Chó', 'Mèo', 'Thú nhỏ khác'],
    rating: 5, reviewCount: 426, hours: Array(7).fill('00:00-24:00'), emergency247: true, inpatient: false,
    intro: 'Phòng khám nhận cấp cứu 24/7 và tiếp nhận cả một số thú cưng nhỏ, exotic như thỏ và hamster.',
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Khám tổng quát', 'Cấp cứu 24/7'] },
      { group: 'Loài tiếp nhận', items: ['Chó', 'Mèo', 'Thỏ, hamster và một số thú cưng exotic'] }
    ],
    emergencyNote: 'Hotline cấp cứu: 098 8585 008 hoặc 038 8585 1737.',
    sourceUrl: 'https://petnhaminh.vn/co-so/thu-y-pac-paws-animal-clinic-cap-cuu-24-7', x: 70, y: 53 },
  { id: 8, sample: true, name: 'Phòng Khám Thú Y Sami Pet Clinic', type: 'phong-kham', province: 'TP. Hồ Chí Minh', district: 'Tân Bình',
    address: '34 Phạm Văn Hai, Tân Sơn Hòa, TP. Hồ Chí Minh', phone: '0906803659',
    services: ['Khám tổng quát', 'Phẫu thuật'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 279,
    hours: Array(7).fill('09:00-20:00'), emergency247: false, inpatient: false,
    intro: 'Phòng khám nhận khám, điều trị và triệt sản chó mèo.',
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Khám tổng quát', 'Điều trị'] },
      { group: 'Phẫu thuật', items: ['Triệt sản chó mèo'] },
      { group: 'Tiện ích', items: ['Đưa đón thú cưng'] }
    ],
    emergencyNote: 'Hotline 09:00–20:00: 0906 803 659 · CSKH 24/7: 0909 053 110.',
    sourceUrl: 'https://petnhaminh.vn/co-so/phong-kham-thu-y-sami-pet-clinic', x: 38, y: 70 },
  { id: 9, sample: true, name: 'Bệnh viện Thú y PetHealth Ba Đình', type: 'benh-vien', province: 'Hà Nội', district: 'Đống Đa',
    address: '25 Phố Giảng Võ, Ô Chợ Dừa, Hà Nội', phone: '0986947882',
    services: ['Khám tổng quát', 'Tiêm phòng'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 249,
    hours: Array(7).fill('00:00-24:00'), emergency247: true, inpatient: false,
    intro: 'Bệnh viện thú y phục vụ khám bệnh, tiêm phòng và điều trị cho thú cưng, mở cửa 24/7.',
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Khám tổng quát', 'Điều trị'] },
      { group: 'Phòng bệnh', items: ['Tiêm phòng'] }
    ],
    sourceUrl: 'https://petnhaminh.vn/co-so/benh-vien-thu-y-pethealth-ba-dinh', x: 52, y: 46 },

  // Hà Nội
  { id: 10, sample: true, name: 'Nanavet - Phòng khám thú y Nanavet', type: 'phong-kham', province: 'Hà Nội', district: 'Đống Đa',
    address: '56 Ngõ 19 Phố Trần Quang Diệu, Đống Đa, Hà Nội', phone: '0977311712',
    services: ['Khám tổng quát'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 217, hours: Array(7).fill('08:30-18:30'),
    intro: 'Phòng khám khám và điều trị bệnh cho chó mèo, mở cửa tất cả các ngày trong tuần.',
    sourceUrl: 'https://petnhaminh.vn/co-so/nanavet-phong-kham-thu-y-nanavet', x: 50, y: 56 },
  { id: 11, sample: true, name: 'GAIA Urban Pet Care Station - Tràng Thi', type: 'phong-kham', province: 'Hà Nội', district: 'Hoàn Kiếm',
    address: '50 Phố Tràng Thi, Hoàn Kiếm, Hà Nội', phone: '0914901080',
    services: ['Khám tổng quát'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 101, hours: Array(7).fill('08:00-20:00'),
    intro: 'Phòng khám ở trung tâm phố cổ, khám và điều trị bệnh cho chó mèo.',
    sourceUrl: 'https://petnhaminh.vn/co-so/gaia-urban-pet-care-station-trang-thi', x: 58, y: 48 },

  // TP. Hồ Chí Minh
  { id: 12, sample: true, name: 'Melody Pet - Bệnh viện Thú y Sài Gòn', type: 'benh-vien', province: 'TP. Hồ Chí Minh', district: 'Tân Bình',
    address: '225 Tân Sơn Nhì, Bảy Hiền, TP. Hồ Chí Minh', phone: '0981900089',
    services: ['Khám tổng quát', 'Spa & Làm đẹp'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 264, emergency247: true,
    intro: 'Bệnh viện khám và điều trị chó mèo, nhận cấp cứu 24/7 và có thêm dịch vụ spa.',
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Khám và điều trị', 'Cấp cứu 24/7'] },
      { group: 'Chăm sóc', items: ['Spa'] }
    ],
    emergencyNote: 'Hotline đặt lịch và cấp cứu: 0981 900 089.',
    sourceUrl: 'https://petnhaminh.vn/co-so/melody-pet-benh-vien-thu-y-sai-gon', x: 27, y: 69 },
  { id: 13, sample: true, name: 'Phòng khám thú y Lavius', type: 'phong-kham', province: 'TP. Hồ Chí Minh', district: 'Gò Vấp',
    address: '60 Đường Nguyễn Văn Lượng, Gò Vấp, TP. Hồ Chí Minh', phone: '0353546464',
    services: ['Khám tổng quát'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 162, hours: Array(7).fill('08:00-21:00'),
    intro: 'Phòng khám khám và điều trị cho chó mèo, mở cả ngày lễ.',
    serviceGroups: [{ group: 'Khám & điều trị', items: ['Khám và điều trị chó mèo'] }],
    social: 'facebook.com/61557459599878',
    sourceUrl: 'https://petnhaminh.vn/co-so/phong-kham-thu-y-lavius', x: 43, y: 57 },
  { id: 14, sample: true, name: 'Phòng Khám Thú Y TILI', type: 'phong-kham', province: 'TP. Hồ Chí Minh', district: 'Hóc Môn',
    address: '129/3A Trịnh Thị Miếng, Đông Thạnh, TP. Hồ Chí Minh', phone: '0348667583',
    services: ['Khám tổng quát'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 143, hours: Array(7).fill('08:00-21:00'),
    intro: 'Phòng khám khám và điều trị bệnh cho chó mèo, đóng cửa muộn nên có thể ghé sau giờ làm.',
    sourceUrl: 'https://petnhaminh.vn/co-so/phong-kham-thu-y-tili', x: 22, y: 42 },
  { id: 15, sample: true, name: 'Phòng Khám Thú Y Doctor Pet Quận 7', type: 'phong-kham', province: 'TP. Hồ Chí Minh', district: 'Quận 7',
    address: '114 Đường Lê Văn Lương, Tân Hưng, TP. Hồ Chí Minh', phone: '0981489114',
    services: ['Khám tổng quát', 'Tiêm phòng', 'Xét nghiệm & Siêu âm', 'Phẫu thuật'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 129,
    hours: Array(7).fill('08:30-20:00'), emergency247: true, inpatient: true,
    intro: 'Phòng khám có khám tổng quát, nội khoa, da liễu, tiêm vaccine, triệt sản và phẫu thuật xương; trực cấp cứu và lưu chuồng 24/7.',
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Khám lâm sàng và tư vấn dinh dưỡng', 'Cấp cứu 24/7'] },
      { group: 'Chẩn đoán', items: ['Siêu âm bụng', 'X-quang kỹ thuật số', 'Xét nghiệm sinh lý máu'] },
      { group: 'Phòng bệnh', items: ['Vaccine 5 bệnh, 7 bệnh'] },
      { group: 'Phẫu thuật', items: ['Triệt sản chó mèo', 'Phẫu thuật, mổ xương'] },
      { group: 'Lưu trú', items: ['Lưu trú theo dõi nội trú'] }
    ],
    // Giá niêm yết trên website cơ sở (theo trang nguồn); X-quang 500.000đ không có mục riêng trong form
    prices: { 'kham-tong-quat': [200000, 200000], 'tiem-phong': [200000, 250000], 'xet-nghiem': [250000, 350000] },
    sourceUrl: 'https://petnhaminh.vn/co-so/phong-kham-thu-y-doctor-pet-114-le-van-luong-p-tan-hung-quan-7', x: 52, y: 85 },
  { id: 16, sample: true, name: 'Phòng Khám Thú Y Hoàng Tuấn', type: 'phong-kham', province: 'TP. Hồ Chí Minh', district: 'Thuận An',
    address: '06A DC 01, Khu dân cư Viet Sing, An Phú, TP. Hồ Chí Minh', phone: '0357098490',
    services: ['Khám tổng quát', 'Tiêm phòng'], rating: 5, reviewCount: 120,
    intro: 'Phòng khám khám bệnh, tiêm phòng và điều trị cho thú cưng; nhận hỏi lịch qua Facebook.',
    sourceUrl: 'https://petnhaminh.vn/co-so/phong-kham-thu-y-hoang-tuan', x: 62, y: 23 },
  { id: 17, sample: true, name: 'Thú y Petcore - Lý Thái Tổ', type: 'phong-kham', province: 'TP. Hồ Chí Minh', district: 'Quận 10',
    address: '213 Lý Thái Tổ, Diên Hồng, TP. Hồ Chí Minh', phone: '0869779770',
    services: ['Khám tổng quát', 'Tiêm phòng', 'Phẫu thuật', 'Xét nghiệm & Siêu âm', 'Spa & Làm đẹp'], rating: 5, reviewCount: 116,
    hours: Array(7).fill('00:00-24:00'), emergency247: true, inpatient: true,
    intro: 'Phòng khám mở 24/7, có chẩn đoán hình ảnh, nha khoa, châm cứu, spa grooming và pet hotel.',
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Khám và điều trị', 'Cấp cứu 24/7', 'Nha khoa', 'Châm cứu'] },
      { group: 'Chẩn đoán', items: ['Xét nghiệm', 'Siêu âm', 'X-quang'] },
      { group: 'Phòng bệnh & phẫu thuật', items: ['Tiêm ngừa', 'Phẫu thuật'] },
      { group: 'Chăm sóc', items: ['Spa grooming', 'Pet hotel'] }
    ],
    website: 'https://petcore.vn',
    sourceUrl: 'https://petnhaminh.vn/co-so/thu-y-petcore-ly-thai-to', x: 41, y: 79 },
  { id: 18, sample: true, name: 'Phòng khám thú y PUP Quận 1', type: 'phong-kham', province: 'TP. Hồ Chí Minh', district: 'Quận 1',
    address: 'Hẻm 161A Nguyễn Văn Thủ, Tân Định, TP. Hồ Chí Minh', phone: '0907203246',
    services: ['Khám tổng quát'], rating: 5, reviewCount: 98,
    hours: [...Array(6).fill('08:00-19:00'), '08:00-16:30'],
    intro: 'Phòng khám nhỏ trong hẻm Nguyễn Văn Thủ, cạnh trường THCS Trần Văn Ơn.',
    serviceGroups: [{ group: 'Khám & điều trị', items: ['Khám và điều trị thú y'] }],
    sourceUrl: 'https://petnhaminh.vn/co-so/phong-kham-thu-y-pup-quan-1', x: 49, y: 72 },
  { id: 19, sample: true, name: 'Thú Y Animal Care Quận 9, Thủ Đức', type: 'phong-kham', province: 'TP. Hồ Chí Minh', district: 'Thủ Đức',
    address: '93B Dương Đình Hội, Phước Long, TP. Hồ Chí Minh', phone: '0979664378',
    services: ['Khám tổng quát'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 97, hours: Array(7).fill('08:00-20:00'),
    intro: 'Phòng khám khám và điều trị bệnh cho chó mèo, mở cửa tất cả các ngày.',
    sourceUrl: 'https://petnhaminh.vn/co-so/thu-y-animal-care-quan-9-thu-duc', x: 76, y: 63 },

  // Đà Nẵng
  { id: 20, sample: true, name: 'Bệnh viện Thú y Đức Giang - Đà Nẵng', type: 'benh-vien', province: 'Đà Nẵng', district: 'Hòa Vang',
    address: '71 Hoàng Đình Ái, Hòa Xuân, Đà Nẵng', phone: '0911376444',
    services: ['Khám tổng quát', 'Tiêm phòng'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 198, hours: Array(7).fill('07:30-12:00'),
    intro: 'Bệnh viện khám tổng quát, tiêm ngừa và tẩy giun cho chó mèo, mở cửa từ sáng sớm.',
    sourceUrl: 'https://petnhaminh.vn/co-so/benh-vien-thu-y-duc-giang-da-nang', x: 57, y: 70 },
  { id: 21, sample: true, name: 'HomePet - Phòng Khám Thú Y 24/7', type: 'phong-kham', province: 'Đà Nẵng', district: 'Thanh Khê',
    address: '329 Hải Phòng, Thanh Khê, Đà Nẵng', phone: '0779467740',
    services: ['Khám tổng quát', 'Tiêm phòng'], rating: 5, reviewCount: 109, hours: Array(7).fill('00:00-24:00'), emergency247: true,
    intro: 'Phòng khám mở 24 giờ mọi ngày, khám bệnh, tiêm phòng và nhận ca cấp cứu.',
    sourceUrl: 'https://petnhaminh.vn/co-so/homepet-phong-kham-thu-y-24-7', x: 54, y: 29 },

  // Các tỉnh khác
  { id: 22, sample: true, name: 'Phòng khám thú y Delta Pet Clinic Biên Hòa', type: 'phong-kham', province: 'Đồng Nai', district: 'Biên Hòa',
    address: '693 Phạm Văn Thuận, KP 9, Tam Hiệp, Đồng Nai', phone: '0941121312',
    services: ['Khám tổng quát', 'Tiêm phòng'], rating: 5, reviewCount: 313, emergency247: true,
    intro: 'Phòng khám khám bệnh, tiêm phòng và điều trị cho thú cưng, có nhận ca cấp cứu.',
    sourceUrl: 'https://petnhaminh.vn/co-so/phong-kham-thu-y-delta-pet-clinic-bien-hoa-cap-cuu-24-7', x: 46, y: 46 },
  { id: 23, sample: true, name: 'Bệnh viện Thú y Citivet Biên Hòa', type: 'benh-vien', province: 'Đồng Nai', district: 'Biên Hòa',
    address: '458/2 Phạm Văn Thuận, Tam Hiệp, Đồng Nai', phone: '0983786339',
    services: ['Khám tổng quát', 'Tiêm phòng'], rating: 5, reviewCount: 202, hours: Array(7).fill('00:00-24:00'),
    intro: 'Bệnh viện chẩn đoán, điều trị và tiêm phòng cho thú cưng, mở cửa 24 giờ mọi ngày.',
    sourceUrl: 'https://petnhaminh.vn/co-so/benh-vien-thu-y-citivet-phong-kham-thu-y-bien-hoa', x: 56, y: 56 },
  { id: 24, sample: true, name: 'Bệnh viện Thú y PetHealth Tuyên Quang', type: 'benh-vien', province: 'Tuyên Quang', district: 'Tuyên Quang',
    address: '57 Đường Hà Huy Tập, Minh Xuân, Tuyên Quang', phone: '02422428882',
    services: ['Khám tổng quát', 'Spa & Làm đẹp'], rating: 5, reviewCount: 421,
    intro: 'Cơ sở PetHealth ở Tuyên Quang, có khám chữa bệnh và spa-grooming.',
    sourceUrl: 'https://petnhaminh.vn/co-so/benh-vien-thu-y-pethealth-tuyen-quang', x: 50, y: 50 },
  { id: 25, sample: true, name: 'Phòng Khám Thú Y Thanh Đàm', type: 'phong-kham', province: 'Huế', district: 'Thuận Hóa',
    address: '106 Hùng Vương, Thuận Hóa, Huế', phone: '0905828293',
    services: ['Khám tổng quát'], rating: 5, reviewCount: 257,
    sourceUrl: 'https://petnhaminh.vn/co-so/phong-kham-thu-y-thanh-dam-106-hung-vuong', x: 50, y: 50 },
  { id: 26, sample: true, name: 'Phòng khám thú y Nola Vet Clinic Mỹ Tho', type: 'phong-kham', province: 'Đồng Tháp', district: 'Mỹ Tho',
    address: '175 Đường Lê Văn Phẩm, Thới Sơn, Đồng Tháp', phone: '0987856963',
    services: ['Khám tổng quát'], rating: 5, reviewCount: 219,
    sourceUrl: 'https://petnhaminh.vn/co-so/phong-kham-thu-y-nola-vet-clinic-my-tho', x: 50, y: 50 },
  { id: 27, sample: true, name: 'Bệnh viện Thú y Hope Pet Đức Hòa', type: 'benh-vien', province: 'Tây Ninh', district: 'Đức Hòa',
    address: '101, khu vực 3, Đức Hòa, Tây Ninh', phone: '0899981312',
    services: ['Khám tổng quát'], rating: 5, reviewCount: 186,
    sourceUrl: 'https://petnhaminh.vn/co-so/benh-vien-thu-y-hope-pet-duc-hoa', x: 50, y: 50 },
  { id: 28, sample: true, name: 'Thú Y Tận Nhà Bee Pet', type: 'phong-kham', province: 'Vĩnh Long', district: 'Vĩnh Long',
    address: '6WR4+M5, Tân Ngãi, Vĩnh Long', phone: '0907218919',
    services: ['Khám tổng quát'], rating: 5, reviewCount: 158,
    intro: 'Dịch vụ thú y tận nhà. Trang nguồn chỉ có mã Plus Code, chưa có số nhà.',
    sourceUrl: 'https://petnhaminh.vn/co-so/thu-y-tan-nha-bee-pet', x: 50, y: 50 },
  { id: 29, sample: true, name: 'Bệnh viện Thú y Win Pet', type: 'benh-vien', province: 'Bắc Ninh', district: 'Bắc Giang',
    address: '64 Hùng Vương, Bắc Giang, Bắc Ninh', phone: '0966229398',
    services: ['Khám tổng quát'], rating: 5, reviewCount: 119,
    sourceUrl: 'https://petnhaminh.vn/co-so/benh-vien-thu-y-win-pet', x: 50, y: 50 },
  { id: 30, sample: true, name: 'Tín Thú Cưng - Thuốc Thú Y', type: 'phong-kham', province: 'Gia Lai', district: 'Pleiku',
    address: '90/94/6 Trường Chinh, Pleiku, Gia Lai', phone: '0935840004',
    services: ['Khám tổng quát'], rating: 5, reviewCount: 110,
    sourceUrl: 'https://petnhaminh.vn/co-so/tin-thu-cung-thuoc-thu-y', x: 50, y: 50 },
  { id: 31, sample: true, name: 'Phòng Khám Thú Y Gaia Pet - Ecopark', type: 'phong-kham', province: 'Hưng Yên', district: 'Văn Giang',
    address: 'TT101. S12, Thủy Tiên 1, KĐT Ecopark, Phụng Công, Hưng Yên', phone: '0837263726',
    services: ['Khám tổng quát'], rating: 5, reviewCount: 105,
    sourceUrl: 'https://petnhaminh.vn/co-so/phong-kham-thu-y-gaia-pet-ecopark', x: 50, y: 50 },
  { id: 32, sample: true, name: 'Phòng Khám Thú Y Phan Rang', type: 'phong-kham', province: 'Khánh Hòa', district: 'Phan Rang-Tháp Chàm',
    address: '8 Đường Hoàng Dư Khương, Khu K1, Phan Rang, Khánh Hòa', phone: '0972869647',
    services: ['Khám tổng quát', 'Tiêm phòng'], rating: 5, reviewCount: 103,
    hours: ['08:00-18:00', '08:00-18:00', '08:00-18:00', '08:00-19:00', '08:00-18:00', '08:00-18:00', '08:00-12:00'],
    intro: 'Phòng khám khám bệnh, tiêm phòng và điều trị cho thú cưng; Chủ nhật chỉ mở buổi sáng.',
    website: 'https://thuyphanrang.com',
    sourceUrl: 'https://petnhaminh.vn/co-so/phong-kham-thu-y-phan-rang', x: 50, y: 50 },
  { id: 33, sample: true, name: 'Phòng Khám Thú Y Thanh Quyên', type: 'phong-kham', province: 'Cà Mau', district: 'Giá Rai',
    address: '6FWW+XF7, Láng Tròn, Cà Mau', phone: '0942930900',
    services: ['Khám tổng quát'], rating: 5, reviewCount: 101,
    intro: 'Trang nguồn chỉ có mã Plus Code, chưa có số nhà.',
    sourceUrl: 'https://petnhaminh.vn/co-so/phong-kham-thu-y-thanh-quyen', x: 50, y: 50 },
  { id: 34, sample: true, name: 'Donghapet - Thú y & Petshop Quảng Trị', type: 'phong-kham', province: 'Quảng Trị', district: 'Đông Hà',
    address: '103 Quốc lộ 9B, Nam Đông Hà, Quảng Trị', phone: '0942941777',
    services: ['Khám tổng quát'], rating: 5, reviewCount: 100,
    sourceUrl: 'https://petnhaminh.vn/co-so/donghapet-thu-y-petshop-quang-tri', x: 50, y: 50 },

  // ----- DANH BẠ CHÍNH THỨC MYPET.COM.VN/CO-SO-THU-Y (35–129 tạo tự động từ trang, 130–131 đối tác) -----
  { id: 35, name: 'Bệnh viện Thú cảnh UltraPet', type: 'benh-vien', province: 'Hà Nội', district: 'Hà Đông', address: '30 Vũ Trọng Khánh, Phường Hà Đông, Thành phố Hà Nội', phone: '0363365636', services: [], photo: 'assets/images/vets/vet_hn_27eee955559c49a6faee53a9-87723e071db5.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-canh-ultrapet' },
  { id: 36, name: 'Bệnh viện thú cưng MIA', type: 'benh-vien', province: 'Hà Nội', district: 'Cầu Giấy', address: '18 ngõ 10 Nguyễn Văn Huyên, Phường Cầu Giấy, Thành phố Hà Nội', phone: '02473088966', services: [], photo: 'assets/images/vets/vet_hn_c9e8c9d664d5cff4cb4d9bcf-1dafa3a42b6d.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-cung-mia' },
  { id: 37, name: 'Bệnh viện thú y 108 VET Đống Đa', type: 'benh-vien', province: 'Hà Nội', district: 'Đống Đa', address: '108 Nguyễn Lương Bằng, Phường Đống Đa, Thành phố Hà Nội', phone: '0332208108', services: [], photo: 'assets/images/vets/vet_hn_55575acaedc748528b730521-5eefe3808c6a.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-108-vet-dong-da' },
  { id: 38, name: 'Bệnh viện thú y 115VET', type: 'benh-vien', province: 'Hà Nội', district: 'Tây Hồ', address: '534 Hoàng Hoa Thám, Tây Hồ, Hà Nội', phone: '0336828115', services: [], photo: 'assets/images/vets/vet_hn_c15ceb4cac5e20f6846c2b6f-c9bce0f4fc12.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-115vet' },
  { id: 39, name: 'Bệnh viện thú y 2VET An Khánh', type: 'benh-vien', province: 'Hà Nội', district: 'Tây Mỗ', address: '29 lô A20, KĐT Geleximco A, Tây Mỗ, Hà Nội', phone: '0963418126', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], hoursText: '08:00–12:00 và 14:00–19:00', photo: 'assets/images/vets/vet_hn_484fabce293ec417485a3ed0-0733f306ac06.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-2vet-an-khanh' },
  { id: 40, name: 'Bệnh viện thú y 2VET Cầu Giấy', type: 'benh-vien', province: 'Hà Nội', district: 'Nghĩa Đô', address: '71 Phạm Tuấn Tài, phường Nghĩa Đô, Hà Nội', phone: '02466879126', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], emergency247: true, hoursText: '08:00–12:00 và 14:00–19:00', photo: 'assets/images/vets/vet_hn_431917bc56d4521e08d7e1ee-17879fa4ddd5.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-2vet-cau-giay' },
  { id: 41, name: 'Bệnh viện thú y 2VET Đống Đa', type: 'benh-vien', province: 'Hà Nội', district: 'Đống Đa', address: '101 Đường Láng, phường Đống Đa, Hà Nội', phone: '02436336655', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], emergency247: true, hoursText: '08:00–12:00 và 14:00–19:00', photo: 'assets/images/vets/vet_hn_a8aaa179c95fc54f20cb6e78-12a57f730cc0.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-2vet-dong-da' },
  { id: 42, name: 'Bệnh viện thú y 2VET Giải Phóng', type: 'benh-vien', province: 'Hà Nội', district: 'Hoàng Mai', address: '1261 Giải Phóng, phường Hoàng Mai, Hà Nội', phone: '02436360036', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], emergency247: true, hoursText: '08:00–12:00 và 14:00–19:00', photo: 'assets/images/vets/vet_hn_8a1ead7df00e1b79bbbb7bc0-2dd33c9f883c.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-2vet-giai-phong' },
  { id: 43, name: 'Bệnh viện thú y 2VET Hà Đông', type: 'benh-vien', province: 'Hà Nội', district: 'Hà Đông', address: '8A Bà Triệu, phường Hà Đông, Hà Nội', phone: '02432020082', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], emergency247: true, hoursText: '08:00–12:00 và 14:00–19:00', photo: 'assets/images/vets/vet_hn_347d12b7091ab0b18a6d28fd-9ef6a21210e8.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-2vet-ha-dong' },
  { id: 44, name: 'Bệnh viện thú y 2VET Kim Mã', type: 'benh-vien', province: 'Hà Nội', district: 'Ngọc Hà', address: '236 Kim Mã, phường Ngọc Hà, Hà Nội', phone: '02432048585', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], emergency247: true, hoursText: '08:00–12:00 và 14:00–19:00', photo: 'assets/images/vets/vet_hn_bd2f8dd244cf620b15846354-a09a4f532f7d.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-2vet-kim-ma' },
  { id: 45, name: 'Bệnh viện thú y 2VET Kim Ngưu', type: 'benh-vien', province: 'Hà Nội', district: 'Vĩnh Tuy', address: '335 Kim Ngưu, phường Vĩnh Tuy, Hà Nội', phone: '02438263366', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], emergency247: true, hoursText: '08:00–12:00 và 14:00–19:00', photo: 'assets/images/vets/vet_hn_6b9fab2d7efc9d4ad0509083-a09a4f532f7d.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-2vet-kim-nguu' },
  { id: 46, name: 'Bệnh viện thú y 2VET Mỹ Đình', type: 'benh-vien', province: 'Hà Nội', district: 'Từ Liêm', address: 'B1-30 Vinhomes Gardenista, Hàm Nghi, phường Từ Liêm, Hà Nội', phone: '0868988126', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], hoursText: '08:00–12:00 và 14:00–19:00', photo: 'assets/images/vets/vet_hn_4a2c04864f18b7a479d31cca-ae9c99355a0a.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-2vet-my-dinh' },
  { id: 47, name: 'Bệnh viện thú y 2VET Ocean Park', type: 'benh-vien', province: 'Hà Nội', district: 'Gia Lâm', address: 'Biển Hồ 10A SP10-08, đường Đại Tây Dương, Vinhomes Ocean Park, xã Gia Lâm, Hà Nội', phone: '0869998126', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], emergency247: true, hoursText: '08:00–12:00 và 14:00–19:00', photo: 'assets/images/vets/vet_hn_d6bd47386fc2d8034cb01ff7-1d2f9fd3ce5d.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-2vet-ocean-park' },
  { id: 48, name: 'Bệnh viện thú y 2VET Tây Hồ', type: 'benh-vien', province: 'Hà Nội', district: 'Tây Hồ', address: '607 Lạc Long Quân, phường Tây Hồ, Hà Nội', phone: '0978798126', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], hoursText: '08:00–12:00 và 14:00–19:00', photo: 'assets/images/vets/vet_hn_a1c723dc6f9aa6d90e5281e3-6e74318f12b1.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-2vet-tay-ho' },
  { id: 49, name: 'Bệnh viện thú y 2VET Văn Cao', type: 'benh-vien', province: 'Hà Nội', district: 'Ngọc Hà', address: '3 Văn Cao, phường Ngọc Hà, Hà Nội', phone: '02462534629', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], hoursText: '08:00–12:00 và 14:00–19:00', photo: 'assets/images/vets/vet_hn_520114e5f20ef63255931b8b-bf75f95bba80.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-2vet-van-cao' },
  { id: 50, name: 'Bệnh viện thú y Đông Anh – DONGANHPET', type: 'benh-vien', province: 'Hà Nội', district: 'Đông Anh', address: '60/12 Phúc Lộc, tổ 2, Đông Anh, Hà Nội', phone: '0914675333', services: [], photo: 'assets/images/vets/vet_hn_509ece2dd5d777253aba5b02-1b91ad67dc29.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-dong-anh-donganhpet' },
  { id: 51, name: 'Bệnh viện thú y Dr. Yun', type: 'benh-vien', province: 'Hà Nội', district: 'Nam Từ Liêm', address: 'Villa D27 The Manor, Trần Văn Lai, Mễ Trì, Nam Từ Liêm, Hà Nội', phone: '0985087722', services: [], photo: 'assets/images/vets/vet_hn_47f49fe67d1df008bf670cb9-10a927ffad67.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-dr-yun' },
  { id: 52, name: 'Bệnh viện thú y Hà Nội Ngõ 102 Trường Chinh', type: 'benh-vien', province: 'Hà Nội', district: 'Kim Liên', address: '6 ngách 19 ngõ 102 Trường Chinh, phường Kim Liên, Hà Nội', phone: '0985908709', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh', 'Chẩn đoán hình ảnh'] }], hours: Array(7).fill('08:00-21:00'), photo: 'assets/images/vets/vet_hn_4acc03e1a53513c9adb80124-e489b3d393c8.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-ha-noi-ngo-102-truong-chinh' },
  { id: 53, name: 'Bệnh viện thú y Hà Nội Trường Chinh', type: 'benh-vien', province: 'Hà Nội', district: 'Kim Liên', address: '116 Trường Chinh, phường Kim Liên, Hà Nội', phone: '0985908709', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh', 'Chẩn đoán hình ảnh'] }], hours: Array(7).fill('08:00-21:00'), photo: 'assets/images/vets/vet_hn_9f37ff7855f6dd4f427d64c6-e489b3d393c8.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-ha-noi-truong-chinh' },
  { id: 54, name: 'Bệnh viện thú y Hải Đăng Khuất Duy Tiến', type: 'benh-vien', province: 'Hà Nội', district: 'Thanh Xuân', address: '14 ngõ 102 Khuất Duy Tiến, Thanh Xuân, Hà Nội', phone: '0968004115', services: ['Khám tổng quát', 'Xét nghiệm & Siêu âm'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh', 'Siêu âm', 'Chụp X-quang'] }], hours: Array(7).fill('08:00-22:00'), photo: 'assets/images/vets/vet_hn_cf902982e721ab2a7b3d1c54-53ad6c241f9e.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-hai-dang-khuat-duy-tien' },
  { id: 55, name: 'Bệnh viện thú y Hải Đăng Lê Duẩn', type: 'benh-vien', province: 'Hà Nội', district: 'Đống Đa', address: '304 Lê Duẩn, Đống Đa, Hà Nội', phone: '0856115115', services: ['Khám tổng quát', 'Xét nghiệm & Siêu âm'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh', 'Siêu âm', 'Chụp X-quang'] }], hours: Array(7).fill('08:00-22:00'), photo: 'assets/images/vets/vet_hn_255f3d2c46caefea7a597518-53ad6c241f9e.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-hai-dang-le-duan' },
  { id: 56, name: 'Bệnh viện Thú y Halo Pet Cầu Giấy', type: 'benh-vien', province: 'Hà Nội', district: 'Cầu Giấy', address: '19 Trần Thái Tông, Cầu Giấy, Hà Nội', phone: '0865116026', services: [], photo: 'assets/images/vets/vet_hn_caae3fbae780dd6a175f7ad5-e646b45af5dd.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-halo-pet-cau-giay' },
  { id: 57, name: 'Bệnh viện Thú y Học viện Nông nghiệp Việt Nam', type: 'benh-vien', province: 'Hà Nội', district: 'Gia Lâm', address: 'Ngõ 64 Ngô Xuân Quảng, Trâu Quỳ, Gia Lâm, Hà Nội', phone: '02435145145', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], photo: 'assets/images/vets/vet_hn_40f4b2d11b4a729d5c644c65-6f7414e8a762.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-hoc-vien-nong-nghiep-viet-nam' },
  { id: 58, name: 'Bệnh viện thú y KOKOVET', type: 'benh-vien', province: 'Hà Nội', district: 'Bồ Đề', address: '396 Ngọc Lâm, Bồ Đề, Hà Nội', phone: '0965953689', services: [], photo: 'assets/images/vets/vet_hn_47a4cc651c1ebe1fe6fd15da-ad192a7c1252.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-kokovet' },
  { id: 59, name: 'Bệnh viện Thú y Lê Sơn', type: 'benh-vien', province: 'Hà Nội', district: 'Thanh Xuân', address: '101 Khuất Duy Tiến, Thanh Xuân, Hà Nội', phone: '0973555105', services: [], photo: 'assets/images/vets/vet_hn_035e22ecbe154d0ede50e082-8b43ff7c52de.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-le-son' },
  { id: 60, name: 'Bệnh viện thú y Lifepet Thụy Khuê', type: 'benh-vien', province: 'Hà Nội', district: 'Tây Hồ', address: '65 Thụy Khuê, Tây Hồ, Hà Nội', phone: '0916228115', services: [], photo: 'assets/images/vets/vet_hn_03cb0a7ea9d1b060f07d898e-790b3e02f184.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-lifepet-thuy-khue' },
  { id: 61, name: 'Bệnh viện Thú y Luna', type: 'benh-vien', province: 'Hà Nội', district: 'Thanh Xuân', address: '243 Giáp Nhất, Thanh Xuân, Hà Nội', phone: '0963787234', services: [], photo: 'assets/images/vets/vet_hn_3a57cc359af63b80ba51efa0-90e2e171efe8.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-luna' },
  { id: 62, name: 'Bệnh viện thú y Mỹ Đình', type: 'benh-vien', province: 'Hà Nội', district: 'Nam Từ Liêm', address: '3 ngõ 25 Nguyễn Cơ Thạch, Mỹ Đình, Nam Từ Liêm, Hà Nội', phone: '0969306909', services: [], photo: 'assets/images/vets/vet_hn_45f4899a73beef2d08e14e05-daf7fb4b40f5.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-my-dinh' },
  { id: 63, name: 'Bệnh viện thú y NPet Hoàng Minh Thảo', type: 'benh-vien', province: 'Hà Nội', district: 'Bắc Từ Liêm', address: 'LKC 24 Hoàng Minh Thảo, Xuân Đỉnh, Bắc Từ Liêm, Hà Nội', phone: '0816284888', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], hours: Array(7).fill('08:00-21:00'), hoursText: 'Mở cả lễ Tết', photo: 'assets/images/vets/vet_hn_6e3c9c589c25c504f3087f0a-80fa4b6e1204.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-npet-hoang-minh-thao' },
  { id: 64, name: 'Bệnh viện thú y NPet Nguyễn Cơ Thạch', type: 'benh-vien', province: 'Hà Nội', district: 'Nam Từ Liêm', address: '21 Nguyễn Cơ Thạch, Mỹ Đình 2, Nam Từ Liêm, Hà Nội', phone: '0328574686', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], hours: Array(7).fill('08:00-21:00'), hoursText: 'Mở cả lễ Tết', photo: 'assets/images/vets/vet_hn_bcf7b8e5d1dd7aa8570d9337-cb012d7fc32a.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-npet-nguyen-co-thach' },
  { id: 65, name: 'Bệnh viện thú y NPet Trần Vỹ', type: 'benh-vien', province: 'Hà Nội', district: 'Cầu Giấy', address: '126 Trần Vỹ, Mai Dịch, Cầu Giấy, Hà Nội', phone: '0968599608', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], hours: Array(7).fill('08:00-21:00'), hoursText: 'Mở cả lễ Tết', photo: 'assets/images/vets/vet_hn_fe523eb42323fa244f9d5e5b-c05bedb9db82.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-npet-tran-vy' },
  { id: 66, name: 'Bệnh viện Thú y Pet 24H Cầu Giấy', type: 'benh-vien', province: 'Hà Nội', district: 'Cầu Giấy', address: '21 Trần Quý Kiên, Cầu Giấy, Hà Nội', phone: '0363522115', services: [], photo: 'assets/images/vets/vet_hn_431a277da94739d68a2d7e9c-efe5bf96a141.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pet-24h-cau-giay' },
  { id: 67, name: 'Bệnh viện thú y Pet One Cầu Giấy', type: 'benh-vien', province: 'Hà Nội', district: 'Dịch Vọng Hậu', address: '269 Trần Quốc Hoàn, Dịch Vọng Hậu, Hà Nội', phone: '0365354355', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], hours: Array(7).fill('00:00-24:00'), photo: 'assets/images/vets/vet_hn_4acf6c757fa3ae590c434a19-fcd06aa054e2.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pet-one-cau-giay' },
  { id: 68, name: 'Bệnh viện thú y Pet One Center', type: 'benh-vien', province: 'Hà Nội', district: 'Vĩnh Tuy', address: '293 Kim Ngưu, phường Vĩnh Tuy, Hà Nội', phone: '0984354355', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], hours: Array(7).fill('00:00-24:00'), photo: 'assets/images/vets/vet_hn_f49bd943d87c3aee29d7a4bc-fcd06aa054e2.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pet-one-center' },
  { id: 69, name: 'Bệnh viện thú y Pet One Long Biên', type: 'benh-vien', province: 'Hà Nội', district: 'Long Biên', address: '127 Trường Lâm, Long Biên, Hà Nội', phone: '0981354355', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], hours: Array(7).fill('00:00-24:00'), photo: 'assets/images/vets/vet_hn_a8502de482c078e514d6543e-fcd06aa054e2.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pet-one-long-bien' },
  { id: 70, name: 'Bệnh viện thú y Pet One Nông Nghiệp', type: 'benh-vien', province: 'Hà Nội', district: 'Gia Lâm', address: '9A ngõ 64 Ngô Xuân Quảng, Gia Lâm, Hà Nội', phone: '0969354355', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], hours: Array(7).fill('00:00-24:00'), photo: 'assets/images/vets/vet_hn_be62e443197f5fe7077865e2-fcd06aa054e2.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pet-one-nong-nghiep' },
  { id: 71, name: 'Bệnh viện thú y Pet One Thanh Trì', type: 'benh-vien', province: 'Hà Nội', district: 'Thanh Trì', address: '537 Ngọc Hồi, Văn Điển, Thanh Trì, Hà Nội', phone: '0969186459', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], hours: Array(7).fill('00:00-24:00'), photo: 'assets/images/vets/vet_hn_b8e3d1c5c7031d4103277560-fcd06aa054e2.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pet-one-thanh-tri' },
  { id: 72, name: 'Bệnh viện Thú y Pet24H Hà Đông', type: 'benh-vien', province: 'Hà Nội', district: 'Hà Đông', address: '331 Quang Trung, Hà Đông, Hà Nội', phone: '0973522115', services: [], photo: 'assets/images/vets/vet_hn_1b03d9b67ff22b3f56774252-e1d45a94d22a.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pet24h-ha-dong' },
  { id: 73, name: 'Bệnh viện thú y Pet5H Cầu Giấy', type: 'benh-vien', province: 'Hà Nội', district: 'Cầu Giấy', address: '471 Nguyễn Khang, Cầu Giấy, Hà Nội', phone: '0988799763', services: [], photo: 'assets/images/vets/vet_hn_1de2c9602fb857b594b54b89-c0d87f2fa20d.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pet5h-cau-giay' },
  { id: 74, name: 'Bệnh viện thú y PetHealth Âu Cơ', type: 'benh-vien', province: 'Hà Nội', district: 'Tây Hồ', address: '240 Âu Cơ, Tây Hồ, Hà Nội', phone: '0762229882', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], photo: 'assets/images/vets/vet_hn_ce2efa54ea77a22f6b37a638-a5261e2d8ec4.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pethealth-au-co' },
  { id: 75, name: 'Bệnh viện thú y PetHealth Đống Đa', type: 'benh-vien', province: 'Hà Nội', district: 'Đống Đa', address: '55 Trần Quang Diệu, Đống Đa, Hà Nội', phone: '0961319682', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], photo: 'assets/images/vets/vet_hn_fd5533123b2a94ca22600911-6e641bca9238.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pethealth-dong-da' },
  { id: 76, name: 'Bệnh viện thú y PetHealth Hà Đông', type: 'benh-vien', province: 'Hà Nội', district: 'Hà Đông', address: '202 Ngô Quyền, Hà Đông, Hà Nội', phone: '0936398285', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], photo: 'assets/images/vets/vet_hn_c913bd1ed1c4d1d4459c9fd9-b464dd02eb00.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pethealth-ha-dong' },
  { id: 77, name: 'Bệnh viện thú y PetHealth Hoàn Kiếm', type: 'benh-vien', province: 'Hà Nội', district: 'Hoàn Kiếm', address: '30 Thợ Nhuộm, Cửa Nam, Hoàn Kiếm, Hà Nội', phone: '0327028882', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], photo: 'assets/images/vets/vet_hn_d43d4ed503a1f8da7991cb23-ae27c73aa608.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pethealth-hoan-kiem' },
  { id: 78, name: 'Bệnh viện thú y PetHealth Hoàng Mai', type: 'benh-vien', province: 'Hà Nội', district: 'Hoàng Mai', address: 'Số 7 lô 4, Đền Lừ 1, Hoàng Văn Thụ, Hoàng Mai, Hà Nội', phone: '0969973882', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], photo: 'assets/images/vets/vet_hn_f7b25b6a500948fb0b6dcbf6-45c122a38eb0.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pethealth-hoang-mai' },
  { id: 79, name: 'Bệnh viện thú y PetHealth Thanh Xuân', type: 'benh-vien', province: 'Hà Nội', district: 'Thanh Xuân', address: '198 Nguyễn Xiển, Hạ Đình, Thanh Xuân, Hà Nội', phone: '0972428882', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], photo: 'assets/images/vets/vet_hn_82c2bbb3a25db52d28e8ff35-d841042ace1f.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-pethealth-thanh-xuan' },
  { id: 80, name: 'Bệnh viện thú y quốc tế AKINA', type: 'benh-vien', province: 'Hà Nội', district: 'Tây Hồ', address: '107 Xuân Diệu, Tây Hồ, Hà Nội', phone: '0378122230', services: [], sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-quoc-te-akina' },
  { id: 81, name: 'Bệnh viện Thú y Sakura Mỹ Đình', type: 'benh-vien', province: 'Hà Nội', district: 'Nam Từ Liêm', address: '103 Nguyễn Hoàng, Mỹ Đình 2, Nam Từ Liêm, Hà Nội', phone: '0971869688', services: [], photo: 'assets/images/vets/vet_hn_7bfe0feeabfb412bca4a8bbd-9952ac174afa.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-sakura-my-dinh' },
  { id: 82, name: 'Bệnh viện Thú y Sakura Nam An Khánh', type: 'benh-vien', province: 'Hà Nội', district: 'Hoài Đức', address: 'Số 5 lô 10A KĐT Lê Trọng Tấn, Geleximco Nam An Khánh, Hoài Đức, Hà Nội', phone: '0983604688', services: [], photo: 'assets/images/vets/vet_hn_47e26b030b339596e16b5d44-fa9b1de3fb8a.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-sakura-nam-an-khanh' },
  { id: 83, name: 'Bệnh viện thú y SkyVet Hà Đông', type: 'benh-vien', province: 'Hà Nội', district: 'Hà Đông', address: '167 Vạn Phúc, Hà Đông, Hà Nội', phone: '0865988369', services: [], photo: 'assets/images/vets/vet_hn_3cfe65e94687c537b30d80be-598a038681f7.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-skyvet-ha-dong' },
  { id: 84, name: 'Bệnh viện thú y Solpet Nguyễn Ngọc Vũ', type: 'benh-vien', province: 'Hà Nội', district: 'Thanh Xuân', address: '37 Nguyễn Ngọc Vũ, Thanh Xuân, Hà Nội', phone: '0395035558', services: [], photo: 'assets/images/vets/vet_hn_39fa64b7e9bb6fb69fd08e59-e9e248ddf13f.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-solpet-nguyen-ngoc-vu' },
  { id: 85, name: 'Bệnh viện thú y Solpet Xã Đàn', type: 'benh-vien', province: 'Hà Nội', district: 'Đống Đa', address: '213 Xã Đàn, Đống Đa, Hà Nội', phone: '0365305558', services: [], photo: 'assets/images/vets/vet_hn_1fbeca7e8ef770127e75f840-e9e248ddf13f.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-solpet-xa-dan' },
  { id: 86, name: 'Bệnh viện thú y Tici Vet', type: 'benh-vien', province: 'Hà Nội', district: 'Ngọc Hà', address: '12 Văn Cao, Ngọc Hà, Hà Nội', phone: '0326208108', services: [], photo: 'assets/images/vets/vet_hn_e4d5170645e299e23709d449-e808a9eca179.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-tici-vet' },
  { id: 87, name: 'Bệnh viện Thú y Tropicpet Cầu Giấy', type: 'benh-vien', province: 'Hà Nội', district: 'Cầu Giấy', address: '30 Trần Quốc Hoàn, Dịch Vọng Hậu, Cầu Giấy, Hà Nội', phone: '0862555911', services: [], photo: 'assets/images/vets/vet_hn_35db05b35351dc6c4c2c176c-deb8bce2a99d.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-tropicpet-cau-giay' },
  { id: 88, name: 'Bệnh viện Thú y Tropicpet Hà Đông', type: 'benh-vien', province: 'Hà Nội', district: 'Hà Đông', address: '175B đường 19/5, Văn Quán, Hà Đông, Hà Nội', phone: '0961555911', services: [], photo: 'assets/images/vets/vet_hn_545290abc41b70adc9277827-a26f1575c74d.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-tropicpet-ha-dong' },
  { id: 89, name: 'Bệnh viện Thú y Tropicpet Kim Mã', type: 'benh-vien', province: 'Hà Nội', district: 'Ba Đình', address: '30 Kim Mã, Ba Đình, Hà Nội', phone: '0368555911', services: [], photo: 'assets/images/vets/vet_hn_07762babb7fac8ac4555ff8f-c58779122710.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-tropicpet-kim-ma' },
  { id: 90, name: 'Bệnh viện Thú y Tropicpet Minh Khai', type: 'benh-vien', province: 'Hà Nội', district: 'Hai Bà Trưng', address: '271 Minh Khai, Vĩnh Tuy, Hai Bà Trưng, Hà Nội', phone: '0866555911', services: [], photo: 'assets/images/vets/vet_hn_22c2679e628b22e2a1a94c7d-c5a4c20a4162.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-tropicpet-minh-khai' },
  { id: 91, name: 'Bệnh viện thú y Trung Ương 1 SAOvet', type: 'benh-vien', province: 'Hà Nội', district: 'Văn Miếu – Quốc Tử Giám', address: '295 Khâm Thiên, Văn Miếu – Quốc Tử Giám, Hà Nội', phone: '0327115299', services: [], photo: 'assets/images/vets/vet_hn_aaf84e94b48328a0012b844c-cfa2a34ce30f.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-trung-uong-1-saovet' },
  { id: 92, name: 'Bệnh viện thú y V-PET Long Biên', type: 'benh-vien', province: 'Hà Nội', district: 'Việt Hưng', address: '1 ngõ 59 Ngô Gia Tự, Việt Hưng, Hà Nội', phone: '0565779666', services: [], photo: 'assets/images/vets/vet_hn_7132483131e437b9a92facc1-b9bc18976439.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-v-pet-long-bien' },
  { id: 93, name: 'Bệnh viện Thú y Vetcenter Thanh Xuân', type: 'benh-vien', province: 'Hà Nội', district: 'Thanh Xuân', address: '8 Khuất Duy Tiến, Thanh Xuân, Hà Nội', phone: '0383553886', services: [], photo: 'assets/images/vets/vet_hn_fe51c8cca10c8f8ea93061e0-fdcd1ddf3298.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/benh-vien-thu-y-vetcenter-thanh-xuan' },
  { id: 94, name: 'On Animal Clinic', type: 'phong-kham', province: 'Hà Nội', district: 'Nam Từ Liêm', address: 'Lô 29 TT1, khu Đình Thôn, Mỹ Đình, Nam Từ Liêm, Hà Nội', phone: '02432013598', services: [], photo: 'assets/images/vets/vet_hn_cd0575e4a0c86b8cecc525f7-d6e9161bc1eb.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/on-animal-clinic' },
  { id: 95, name: 'Phòng khám thú y Alpha Cat Clinic', type: 'phong-kham', province: 'Hà Nội', district: 'Hoàng Mai', address: 'Ngách 88/1 phố Giáp Nhị, Hoàng Mai, Hà Nội', phone: '0375127851', services: [], sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-alpha-cat-clinic' },
  { id: 96, name: 'Phòng khám thú y Amour Vet', type: 'phong-kham', province: 'Hà Nội', district: 'Tây Hồ', address: '663 Lạc Long Quân, khu tập thể Intimex, Tây Hồ, Hà Nội', phone: '0336611128', services: [], photo: 'assets/images/vets/vet_hn_9cee031b55987ef3f98a2439-ff601fde9518.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-amour-vet' },
  { id: 97, name: 'Phòng khám thú y Animal Care Thụy Khuê', type: 'phong-kham', province: 'Hà Nội', district: 'Tây Hồ', address: '20 ngõ 424 Thụy Khuê, Tây Hồ, Hà Nội', phone: '0978776099', services: [], photo: 'assets/images/vets/vet_hn_87d3469ed2dbfad048d23d26-2b220fa25002.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-animal-care-thuy-khue' },
  { id: 98, name: 'Phòng khám thú y Asvelis', type: 'phong-kham', province: 'Hà Nội', district: 'Ngọc Hà', address: 'Tầng 1, nhà G, 98 Tô Ngọc Vân, Hà Nội', phone: '02437182779', services: [], photo: 'assets/images/vets/vet_hn_94b0c32840454a57021a856b-5392bd777ed3.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-asvelis' },
  { id: 99, name: 'Phòng khám Thú y Cầu Diễn', type: 'phong-kham', province: 'Hà Nội', district: 'Từ Liêm', address: '4 ngõ 227 Nguyễn Văn Giáp, Từ Liêm, Hà Nội', phone: '0979564463', services: [], photo: 'assets/images/vets/vet_hn_76095c8d1f95e588e7476d7c-dbb732feab40.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-cau-dien' },
  { id: 100, name: 'Phòng khám thú y Cầu Vồng', type: 'phong-kham', province: 'Hà Nội', district: 'Ô Chợ Dừa', address: '276 Tôn Đức Thắng, Ô Chợ Dừa, Hà Nội', phone: '0369102021', services: [], photo: 'assets/images/vets/vet_hn_97cf8cf285d0ad2303064d32-47b6a59edf84.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-cau-vong' },
  { id: 101, name: 'Phòng khám thú y Dzung Pet', type: 'phong-kham', province: 'Hà Nội', district: 'Đống Đa', address: '39B Thái Thịnh, Đống Đa, Hà Nội', phone: '0344298641', services: [], photo: 'assets/images/vets/vet_hn_c0433a961108fc8159a70ba3-a6fa18c3cd42.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-dzung-pet' },
  { id: 102, name: 'Phòng khám Thú y Funpet', type: 'phong-kham', province: 'Hà Nội', district: 'Thanh Xuân', address: '234 Nguyễn Trãi, Thanh Xuân, Hà Nội', phone: '0334989866', services: [], photo: 'assets/images/vets/vet_hn_066544b286e3662a07280931-8036600c4ce1.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-funpet' },
  { id: 103, name: 'Phòng khám thú y GAIA Ocean Park', type: 'phong-kham', province: 'Hà Nội', district: 'Gia Lâm', address: '01S5, R105, Zen Park, Vinhomes Ocean Park 1, Gia Lâm, Hà Nội', phone: '02422156156', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], photo: 'assets/images/vets/vet_hn_35b9e4433316e39d7dacc80c-93d8fdcda21c.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-gaia-ocean-park' },
  { id: 104, name: 'Phòng khám thú y GAIA Riverside', type: 'phong-kham', province: 'Hà Nội', district: 'Long Biên', address: 'Shophouse 5-21 Hướng Dương, Vinhomes Riverside, Long Biên, Hà Nội', phone: '02432238238', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], photo: 'assets/images/vets/vet_hn_29653645e4115381854aaaf9-73dfb4032973.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-gaia-riverside' },
  { id: 105, name: 'Phòng khám thú y GAIA Yên Phụ', type: 'phong-kham', province: 'Hà Nội', district: 'Ba Đình', address: '20 Yên Phụ, Trúc Bạch, Ba Đình, Hà Nội', phone: '02437956956', services: ['Khám tổng quát'], serviceGroups: [{ group: 'Dịch vụ', items: ['Khám chữa bệnh'] }], photo: 'assets/images/vets/vet_hn_cc7395eb9941d5d2e05a49b7-5a76c7f081cf.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-gaia-yen-phu' },
  { id: 106, name: 'Phòng khám Thú y GimoPet Hà Đông', type: 'phong-kham', province: 'Hà Nội', district: 'Hà Đông', address: '17 Ba La, Phú La, Hà Đông, Hà Nội', phone: '0965772319', services: [], photo: 'assets/images/vets/vet_hn_037cd3f8a6af5440cd68dc2c-b022c551f483.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-gimopet-ha-dong' },
  { id: 107, name: 'Phòng khám Thú y Gin Pet Sơn Tây', type: 'phong-kham', province: 'Hà Nội', district: 'Sơn Tây', address: '9 Nguyễn Thái Học, Sơn Tây, Hà Nội', phone: '0969769115', services: [], photo: 'assets/images/vets/vet_hn_784a4c44b8121b8f882bba8c-042c3036bcf0.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-gin-pet-son-tay' },
  { id: 108, name: 'Phòng khám thú y Hà Đông - Trạm Thú y Hà Đông', type: 'phong-kham', province: 'Hà Nội', district: 'Hà Đông', address: 'Số 4 Trần Hưng Đạo, Hà Đông, Hà Nội', phone: '0966361207', services: [], photo: 'assets/images/vets/vet_hn_abc2ea0e7e925117e18f1aaa-5616168a62cf.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-ha-dong-tram-thu-y-ha-dong' },
  { id: 109, name: 'Phòng khám Thú y Hue Vet', type: 'phong-kham', province: 'Hà Nội', district: 'Thanh Xuân', address: '24 ngõ 477 Nguyễn Trãi, Thanh Xuân, Hà Nội', phone: '0976016265', services: [], photo: 'assets/images/vets/vet_hn_f76f498313cf8e3e566c7e4a-3fea807b41ab.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-hue-vet' },
  { id: 110, name: 'Phòng khám thú y Long Biên Pet', type: 'phong-kham', province: 'Hà Nội', district: 'Bồ Đề', address: '24 Nguyễn Sơn, Bồ Đề, Hà Nội', phone: '0911929399', services: [], sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-long-bien-pet' },
  { id: 111, name: 'Phòng khám Thú y Lumi Pet', type: 'phong-kham', province: 'Hà Nội', district: 'Hà Đông', address: '124 Bà Triệu, Hà Trì, Hà Đông, Hà Nội', phone: '0862872996', services: [], photo: 'assets/images/vets/vet_hn_88d2bfaafa23eabd8b36d79d-5d9e6815e58b.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-lumi-pet' },
  { id: 112, name: 'Phòng khám thú y NANPET', type: 'phong-kham', province: 'Hà Nội', district: 'Gia Lâm', address: '195 Ngô Xuân Quảng, Chính Trung, Gia Lâm, Hà Nội', phone: '0842248558', services: [], photo: 'assets/images/vets/vet_hn_4db9ae87b1e7b2e00de6b80e-b03431a7dffc.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-nanpet' },
  { id: 113, name: 'Phòng khám thú y Ngọc Lâm', type: 'phong-kham', province: 'Hà Nội', district: 'Bồ Đề', address: '5 Nguyễn Văn Cừ, Bồ Đề, Hà Nội', phone: '0948025115', services: [], photo: 'assets/images/vets/vet_hn_e40d1d31a029e3ad28125c30-c7531fd7619c.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-ngoc-lam' },
  { id: 114, name: 'Phòng khám Thú y OceanVet', type: 'phong-kham', province: 'Hà Nội', district: 'Hà Đông', address: '225 Bế Văn Đàn, Hà Đông, Hà Nội', phone: '0973233950', services: [], photo: 'assets/images/vets/vet_hn_13a1092f4e59e5c4cb92ec14-b0daebd3cf12.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-oceanvet' },
  { id: 115, name: 'Phòng khám Thú y Pet OK Mỹ Đình', type: 'phong-kham', province: 'Hà Nội', district: 'Từ Liêm', address: '190 Mỹ Đình, Từ Liêm, Hà Nội', phone: '0977000363', services: [], photo: 'assets/images/vets/vet_hn_0e71cead6201cfc1ae27d760-13d555820929.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-pet-ok-my-dinh' },
  { id: 116, name: 'Phòng khám thú y Pethouse', type: 'phong-kham', province: 'Hà Nội', district: 'Tương Mai', address: '29 Lĩnh Nam, Tương Mai, Hà Nội', phone: '0988552948', services: [], sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-pethouse' },
  { id: 117, name: 'Phòng khám thú y PetZoo Đông Anh', type: 'phong-kham', province: 'Hà Nội', district: 'Đông Anh', address: '103 đường Cổ Loa, Đông Anh, Hà Nội', phone: '0366866525', services: [], photo: 'assets/images/vets/vet_hn_45e34d4a1530a1112c97bfb5-22b7021306b1.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-petzoo-dong-anh' },
  { id: 118, name: 'Phòng khám thú y & Spa GiDiPet', type: 'phong-kham', province: 'Hà Nội', district: 'Hoàng Mai', address: '68 Bờ Sông Sét, Giáp Nhị, Hoàng Mai, Hà Nội', phone: '0353169986', services: [], photo: 'assets/images/vets/vet_hn_8dfb9e7adabfe1de922fb937-7e9a8f73ede4.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-spa-gidipet' },
  { id: 119, name: 'Phòng khám thú y - Spa Nghĩa Tân', type: 'phong-kham', province: 'Hà Nội', district: 'Cầu Giấy', address: '97 Quan Hoa, Nghĩa Đô, Cầu Giấy, Hà Nội', phone: '0918224062', services: [], photo: 'assets/images/vets/vet_hn_100330fd1b39a950505f8ae0-b1cdc6d0cfec.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-spa-nghia-tan' },
  { id: 120, name: 'Phòng khám Thú y Sunny Pet', type: 'phong-kham', province: 'Hà Nội', district: 'Nam Từ Liêm', address: '60 ngõ 8 Lê Quang Đạo, Phú Đô, Nam Từ Liêm, Hà Nội', phone: '0983334691', services: [], photo: 'assets/images/vets/vet_hn_fd56074d3b0e6fd5a8d52127-aa9589b07f3b.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-sunny-pet' },
  { id: 121, name: 'Phòng khám thú y T Vet Center', type: 'phong-kham', province: 'Hà Nội', district: 'Đống Đa', address: '20 ngõ 61 Hoàng Cầu, Đống Đa, Hà Nội', phone: '0943904286', services: [], photo: 'assets/images/vets/vet_hn_615bce7c58d83288b9e9f215-ef5824c8ed5f.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-t-vet-center' },
  { id: 122, name: 'Phòng khám Thú y Tâm Phát', type: 'phong-kham', province: 'Hà Nội', district: 'Thanh Xuân', address: '20 Quan Nhân, Thanh Xuân, Hà Nội', phone: '0798319666', services: [], photo: 'assets/images/vets/vet_hn_6a008eb32667b53bfe34ec36-c5eaa7652988.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-tam-phat' },
  { id: 123, name: 'Phòng khám thú y Tấn Parrot', type: 'phong-kham', province: 'Hà Nội', district: 'Gia Lâm', address: 'SP8A.03 Hải Âu 10, Vinhomes Ocean Park, Gia Lâm, Hà Nội', phone: '0978313628', services: [], photo: 'assets/images/vets/vet_hn_6f21df55c9615105af3e0828-f9b94ab27167.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-tan-parrot' },
  { id: 124, name: 'Phòng khám Thú y TOPVET', type: 'phong-kham', province: 'Hà Nội', district: 'Từ Liêm', address: '71/21 Lê Đức Thọ, Từ Liêm, Hà Nội', phone: '0345135115', services: [], photo: 'assets/images/vets/vet_hn_cfa039549802e8eea886fba6-0cf647d91b3e.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-topvet' },
  { id: 125, name: 'Phòng khám thú y Trần Lâm', type: 'phong-kham', province: 'Hà Nội', district: 'Tương Mai', address: '180B ngõ 553 Giải Phóng, Tương Mai, Hà Nội', phone: '0945730028', services: [], sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-tran-lam' },
  { id: 126, name: 'Phòng khám thú y Vinpet24h', type: 'phong-kham', province: 'Hà Nội', district: 'Gia Lâm', address: '90 Lý Thánh Tông, Kiên Thành, Gia Lâm, Hà Nội', phone: '0342326333', services: [], photo: 'assets/images/vets/vet_hn_853230a1c1a7c934ab1f2aaf-c1e5b44801cc.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-vinpet24h' },
  { id: 127, name: 'Phòng khám thú y ViVet', type: 'phong-kham', province: 'Hà Nội', district: 'Gia Lâm', address: '98 Nguyễn Khiêm Ích, khu 31ha, Gia Lâm, Hà Nội', phone: '0965722399', services: [], photo: 'assets/images/vets/vet_hn_8839c63a98afac80105b60d1-f04823631313.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/phong-kham-thu-y-vivet' },
  { id: 128, name: 'Thú y Pet City Long Biên', type: null, province: 'Hà Nội', district: 'Bồ Đề', address: '31 Hồng Tiến, Bồ Đề, Hà Nội', phone: '0908864555', services: [], photo: 'assets/images/vets/vet_hn_336020df868e0f3a309c9a7c-484a48f4cfb0.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/thu-y-pet-city-long-bien' },
  { id: 129, name: 'Thú y Sơn Tây Pet', type: null, province: 'Hà Nội', district: 'Sơn Tây', address: 'Ngõ 28 Chùa Thông, Sơn Tây, Hà Nội', phone: '0962252200', services: [], photo: 'assets/images/vets/vet_hn_4f57ffe7a4b99cb0c825afbb-8d73f24c6716.webp', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/thu-y-son-tay-pet' },
  // Đối tác MyPet (trang /co-so-thu-y/doi-tac-…): trang có bảng giá cắt tỉa, chưa đưa vào vì chưa rõ đó là giá thật
  { id: 130, partner: true, name: 'MyPet Cơ sở 1', type: null, province: 'Hà Nội', district: 'Bạch Mai',
    address: '126 Phố Bạch Mai, Phường Bạch Mai, Thành phố Hà Nội', services: ['Spa & Làm đẹp'], inpatient: true,
    serviceGroups: [{ group: 'Dịch vụ', items: ['Cơ sở thú y', 'Spa & grooming', 'Pet hotel', 'Trung tâm cứu hộ'] }],
    hoursText: '08:00–20:00', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/doi-tac-4f5884e8dc76e751cbe561a72b7a79a6' },
  { id: 131, partner: true, name: 'MyPet Hà Đông', type: null, province: 'Hà Nội', district: 'Hà Đông',
    address: '132 Phùng Hưng, Phường Hà Đông, Thành phố Hà Nội', services: ['Spa & Làm đẹp'], inpatient: true,
    serviceGroups: [{ group: 'Dịch vụ', items: ['Cơ sở thú y', 'Spa & grooming', 'Pet hotel'] }],
    hoursText: '08:00–18:00', sourceUrl: 'https://mypet.com.vn/co-so-thu-y/doi-tac-5d7e80d6f6e25e0c3a0f0f251c386b8f' }
].map((c) => ({ ...CLINIC_EMPTY, ...c }));

/* Lựa chọn của bộ lọc (trang chủ + trang Dịch vụ thú y).
   id: dùng trên link, VD vets.html?service=tiem-phong · label: chữ hiện trên giao diện */
const FILTER_OPTIONS = {
  types: [{ id: 'phong-kham', label: 'Phòng khám thú y' }, { id: 'benh-vien', label: 'Bệnh viện thú y' }],
  services: [
    { id: 'kham-tong-quat', label: 'Khám tổng quát' },
    { id: 'tiem-phong', label: 'Tiêm phòng' },
    { id: 'phau-thuat', label: 'Phẫu thuật' },
    { id: 'xet-nghiem', label: 'Xét nghiệm & Siêu âm' },
    { id: 'spa', label: 'Spa & Làm đẹp' }
  ],
  species: [{ id: 'cho', label: 'Chó' }, { id: 'meo', label: 'Mèo' }, { id: 'thu-nho', label: 'Thú nhỏ khác' }],
  distances: [1, 3, 5, 10],
  // 3 thành phố lớn đứng đầu (phần tử đầu là mặc định), các tỉnh khác theo ABC. Mỗi tỉnh phải có ít nhất 1 cơ sở trong CLINICS.
  provinces: ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Bắc Ninh', 'Cà Mau', 'Đồng Nai', 'Đồng Tháp', 'Gia Lai', 'Huế',
    'Hưng Yên', 'Khánh Hòa', 'Quảng Trị', 'Tây Ninh', 'Tuyên Quang', 'Vĩnh Long']
};

// 34 tỉnh / thành phố (sau sắp xếp 01/7/2025). Dùng cho ô "Nơi đang nuôi" của hồ sơ bé (add-pet.html, hộp Sửa hồ sơ).
// Khác FILTER_OPTIONS.provinces ở trên: danh sách đó chỉ gồm tỉnh đã có cơ sở thú y trong CLINICS.
const VN_PROVINCES = ['Hà Nội', 'TP. Hồ Chí Minh', 'Hải Phòng', 'Đà Nẵng', 'Cần Thơ', 'Huế',
  'An Giang', 'Bắc Ninh', 'Cà Mau', 'Cao Bằng', 'Đắk Lắk', 'Điện Biên', 'Đồng Nai', 'Đồng Tháp', 'Gia Lai', 'Hà Tĩnh',
  'Hưng Yên', 'Khánh Hòa', 'Lai Châu', 'Lâm Đồng', 'Lạng Sơn', 'Lào Cai', 'Nghệ An', 'Ninh Bình', 'Phú Thọ', 'Quảng Ngãi',
  'Quảng Ninh', 'Quảng Trị', 'Sơn La', 'Tây Ninh', 'Thái Nguyên', 'Thanh Hóa', 'Tuyên Quang', 'Vĩnh Long'];

/* Chi tiết từng dịch vụ – hiện khi người nuôi tích dịch vụ trong form đặt lịch (vet-booking.html).
   Quy trình + chuẩn bị là phần CHUNG cho mọi cơ sở; giá thì riêng từng cơ sở (CLINICS[].prices).
   NỘI DUNG NHÁP: bác sĩ MyPet cần duyệt lại trước khi đưa lên bản thật.
   time      thời gian dự kiến · prep: cần chuẩn bị gì · steps: các bước
   unit      đơn vị tính giá (VD 'mũi' → "150.000đ / mũi"), bỏ trống = tính theo lượt
   afterExam true = không báo giá trước, form ghi "Báo giá sau khi khám" */
const SERVICE_GUIDE = {
  'kham-tong-quat': {
    time: '~30 phút',
    description: 'Đánh giá sức khỏe toàn diện, phát hiện sớm bất thường và nhận tư vấn chăm sóc cá nhân.',
    forWhom: 'Mọi độ tuổi, kiểm tra định kỳ hoặc khi chưa rõ triệu chứng.',
    includes: ['Khám thể lực', 'Tư vấn dinh dưỡng', 'Hướng dẫn phòng bệnh'],
    extras: 'Thuốc, xét nghiệm và tái khám tính riêng.',
    reference: [100000, 180000],
    prep: 'Mang sổ tiêm hoặc sổ khám cũ, thuốc bé đang dùng (nếu có).',
    steps: ['Cân, đo nhiệt độ', 'Bác sĩ hỏi tình trạng, thói quen ăn uống, bệnh sử', 'Khám tai, mắt, răng, da lông, nghe tim phổi', 'Tư vấn, kê đơn nếu cần (thuốc tính riêng)']
  },
  'tiem-phong': {
    time: '~20 phút', unit: 'mũi',
    description: 'Tư vấn lịch vaccine phù hợp, kiểm tra sức khỏe trước tiêm và theo dõi phản ứng.',
    forWhom: 'Chó mèo đủ tuổi và sức khỏe ổn định; không áp dụng khi bé đang sốt hoặc bỏ ăn.',
    includes: ['Khám nhanh trước tiêm', 'Tiêm vaccine', 'Ghi sổ và hẹn mũi tiếp theo'],
    extras: 'Vaccine đặc biệt, xét nghiệm kháng thể tính riêng.',
    reference: [150000, 400000],
    prep: 'Mang sổ tiêm. Bé cần khỏe; nếu bé đang ốm, bỏ ăn hoặc sốt, hãy báo cơ sở để dời lịch.',
    steps: ['Khám nhanh, đo nhiệt độ để chắc bé đủ khỏe', 'Bác sĩ tư vấn loại vaccine hợp với tuổi và lịch tiêm', 'Tiêm và ghi vào sổ tiêm', 'Ở lại theo dõi một lúc, cơ sở hẹn lịch mũi tiếp theo']
  },
  'phau-thuat': {
    time: 'Tùy ca', afterExam: true,
    description: 'Khám và lập kế hoạch phẫu thuật phù hợp với tình trạng của từng bé.',
    forWhom: 'Bé có chỉ định triệt sản, xử lý chấn thương hoặc can thiệp ngoại khoa.',
    includes: ['Khám chỉ định', 'Tư vấn quy trình', 'Hướng dẫn chuẩn bị'],
    extras: 'Xét nghiệm tiền mê, gây mê, thuốc và lưu trú phụ thuộc ca bệnh.',
    prep: 'Bác sĩ khám và xét nghiệm trước mổ. Cơ sở sẽ dặn thời gian cho bé nhịn ăn, uống.',
    steps: ['Khám, xét nghiệm trước mổ', 'Báo giá, ký cam kết phẫu thuật', 'Gây mê, phẫu thuật', 'Theo dõi hồi tỉnh, hướng dẫn chăm sóc, hẹn tái khám']
  },
  'xet-nghiem': {
    time: '~30–60 phút',
    description: 'Kiểm tra nguyên nhân bệnh hoặc hỗ trợ bác sĩ theo dõi điều trị bằng mẫu sinh học và hình ảnh.',
    forWhom: 'Bé có triệu chứng, cần khám tiền phẫu hoặc kiểm tra sức khỏe chuyên sâu.',
    includes: ['Chỉ định xét nghiệm', 'Lấy mẫu hoặc siêu âm', 'Bác sĩ đọc kết quả'],
    extras: 'Xét nghiệm chuyên sâu, gửi mẫu ngoài hoặc tái khám có thể tính riêng.',
    reference: [200000, 700000],
    prep: 'Hỏi cơ sở trước xem bé có cần nhịn ăn không (một số xét nghiệm máu, siêu âm bụng cần).',
    steps: ['Bác sĩ khám, chỉ định loại xét nghiệm cần làm', 'Lấy mẫu máu / nước tiểu hoặc siêu âm', 'Chờ kết quả (có loại phải hẹn hôm sau)', 'Bác sĩ đọc kết quả, tư vấn hướng điều trị']
  },
  'spa': {
    time: '~1–2 tiếng',
    description: 'Chăm sóc vệ sinh và tạo kiểu dựa trên giống, độ dài lông và tình trạng da.',
    forWhom: 'Bé khỏe, không có vết thương hở hoặc bệnh ngoài da nặng.',
    includes: ['Tắm, sấy, chải', 'Cắt móng, vệ sinh tai', 'Cắt tỉa cơ bản'],
    extras: 'Gỡ rối lông, thuốc trị da, tạo kiểu phức tạp tính theo tình trạng.',
    reference: [150000, 450000],
    prep: 'Báo trước nếu bé sợ nước, hay cắn, hoặc đang có bệnh ngoài da.',
    steps: ['Kiểm tra da lông trước khi làm', 'Tắm, sấy, chải lông', 'Cắt tỉa lông, cắt móng, vệ sinh tai', 'Báo lại tình trạng da lông cho bạn']
  }
};

/* ---------- Bài viết (lấy từ trang chủ mypet.com.vn) ----------
   Trang chủ hiện 4 bài này; trang Kiến thức dùng chung (knowledge-data.js nối thêm bài mẫu).
   id        số trên link: article.html?id=1
   species   'cho' | 'meo' | 'khac' (xem KT_SPECIES trong knowledge-data.js)
   topic     chủ đề (KT_TOPICS) · ages: độ tuổi phù hợp (KT_AGES), [] = mọi độ tuổi
   sections  tiêu đề các mục trong bài (lấy từ mô tả). Thân bài chưa có → trang hiện [placeholder]
   products  id sản phẩm Petshop liên quan (PRODUCTS trong shop-data.js) */
const POSTS = [
  { id: 1, tag: 'Chó & mèo', title: 'Chải lông cho chó mèo: xây dựng thói quen dễ chịu', desc: 'Bắt đầu nhẹ nhàng, chọn dụng cụ phù hợp và chia buổi chải ngắn.',
    species: ['cho', 'meo'], topic: 'hanh-vi', ages: [], sections: ['Bắt đầu nhẹ nhàng', 'Chọn dụng cụ phù hợp', 'Chia buổi chải ngắn'], products: [8] },
  { id: 2, tag: 'Chó', title: 'Đón chó con về nhà: chuẩn bị gì trong tuần đầu?', desc: 'Góc nghỉ riêng, đồ dùng cơ bản và lịch sinh hoạt cho tuần đầu.',
    species: ['cho'], topic: 'moi-nuoi', ages: ['con-non'], sections: ['Góc nghỉ riêng', 'Đồ dùng cơ bản', 'Lịch sinh hoạt tuần đầu'], products: [7, 12] },
  { id: 3, tag: 'Chó & mèo', title: 'Góc ngủ an toàn và thoải mái cho thú cưng', desc: 'Vị trí yên tĩnh, bề mặt dễ vệ sinh và kích thước vừa với cơ thể.',
    species: ['cho', 'meo'], topic: 'moi-nuoi', ages: [], sections: ['Vị trí yên tĩnh', 'Bề mặt dễ vệ sinh', 'Kích thước vừa với cơ thể'], products: [7] },
  { id: 4, tag: 'Mèo', title: 'Mèo mới về nhà: giúp bé làm quen nhẹ nhàng', desc: 'Một căn phòng yên tĩnh và quyền tự khám phá là điểm khởi đầu tốt.',
    species: ['meo'], topic: 'moi-nuoi', ages: [], sections: ['Một căn phòng yên tĩnh', 'Để bé tự khám phá'], products: [3, 10] }
];

/* ---------- Loài của thú cưng: BẢNG DUY NHẤT ----------
   id      mã loài cụ thể, lưu ở bé là `animal` (danh sách giống BREEDS ở breed-data.js dùng cùng mã)
   group   nhóm lọc chung của cả site: 'cho' | 'meo' | 'khac' (Nhận nuôi, Thất lạc, Petshop, ảnh có sẵn), lưu ở bé là `species`
   label   tên loài · img: ảnh tròn ở thẻ chọn loài (add-pet), thiếu thì hiện chữ dot · bg: màu nền ảnh tạm · hint: gợi ý ô Giống
   wild    true = hỏi tên loài (bò sát, loài khác) thay cho ô Giống, kèm lưu ý pháp lý (add-pet.html) */
const PET_SPECIES = [
  { id: 'cho', group: 'cho', label: 'Chó', img: 'assets/images/pets/cho-corgi.jpg', dot: 'CHÓ', bg: '#F4E3C8', hint: 'VD: Poodle, Phốc sóc, chó ta…' },
  { id: 'meo', group: 'meo', label: 'Mèo', img: 'assets/images/pets/meo-cam.jpg', dot: 'MÈO', bg: '#E6EEF8', hint: 'VD: Anh lông ngắn, mèo ta…' },
  { id: 'chim', group: 'khac', label: 'Chim', img: 'assets/images/pets/vet.jpg', dot: 'CHIM', bg: '#FFF3D6', hint: 'VD: Vẹt, chào mào…' },
  { id: 'tho', group: 'khac', label: 'Thỏ', img: 'assets/images/pets/tho-trang-nau.jpg', dot: 'THỎ', bg: '#FBE7E1', hint: 'VD: Thỏ Hà Lan…' },
  { id: 'ca', group: 'khac', label: 'Cá cảnh', img: 'assets/images/shop/ca-canh.jpg', dot: 'CÁ', bg: '#E3F0F1', hint: 'VD: Cá vàng, cá betta…' },
  { id: 'hamster', group: 'khac', label: 'Hamster', img: 'assets/images/pets/hamster.jpg', dot: 'HAM', bg: '#F6EBD9', hint: 'VD: Hamster Bear, Winter White…' },
  { id: 'bou', group: 'khac', label: 'Bọ ú', img: 'assets/images/pets/bo-u.jpg', dot: 'BỌ Ú', bg: '#F3E3D3', hint: 'VD: American, Abyssinian…' },
  { id: 'bosat', group: 'khac', label: 'Bò sát', img: 'assets/images/shop/bo-sat.jpg', dot: 'BÒ SÁT', bg: '#EAF5E4', hint: '', wild: true },
  { id: 'khac', group: 'khac', label: 'Khác', dot: '?', bg: '#EDE6F5', hint: '', wild: true }
];
const petSpecies = (id) => PET_SPECIES.find((s) => s.id === id);

/* ---------- Thú cưng của tài khoản demo ----------
   Một nguồn duy nhất cho: Hồ sơ thú cưng (pet-profile.html), Chuyển chủ (pet-transfer.html),
   Đăng tin cho nuôi (adopt-post.html), Tài khoản › Thành viên & quyền (account.html?muc=thanh-vien),
   Tra cứu PetID (petid-lookup.html). BACKEND: GET /api/me/pets
   animal    mã loài cụ thể (PET_SPECIES.id): 'cho', 'tho', 'hamster'…
   species   nhóm của loài đó (PET_SPECIES.group): 'cho' | 'meo' | 'khac' (cùng mã với trang Nhận nuôi)
   petId     LUÔN có: mã PetID được cấp ngay khi tạo hồ sơ (add-pet.html). Mã ở đây là MÃ MẪU để thử trang Tra cứu PetID.
   birth     ngày sinh 'yyyy-mm-dd', '' = chưa ghi (khi đó dùng tuổi mẫu `age`)
   color, marks: hiện khi người khác tra cứu PetID (thông tin công khai của bé)
   microchip, health: chỉ chủ nuôi xem (KHÔNG BAO GIỜ hiện khi tra cứu PetID)
   placeProvince, placeWard, placeAddress, placeKind: "Nơi đang nuôi", không bắt buộc, chỉ chủ nuôi xem. Bé mẫu chưa có (undefined)
   Bé chủ nuôi tự tạo ở add-pet.html được nối vào cuối danh sách khi nạp (PetsCreated, bên dưới). */
const ACCOUNT_PETS = [
  { id: 'milo', name: 'Milo', photo: 'assets/images/pets/cho-golden.jpg', animal: 'cho', species: 'cho', speciesLabel: 'Chó', breed: 'Golden Retriever', sex: 'Đực', age: '2 tuổi 3 tháng', ageMonths: 27,
    weightKg: 28, weight: '28 kg', color: 'Vàng', marks: 'Đốm trắng ở ngực', birth: '2024-09-14', microchip: '', health: '',
    bg: '#F4E3C8', petId: 'MP-6FB9E274928FF98F670CFF6AA342BBB8' },
  { id: 'mochi', name: 'Mochi', photo: 'assets/images/pets/meo-xam.jpg', animal: 'meo', species: 'meo', speciesLabel: 'Mèo', breed: 'Anh lông ngắn', sex: 'Cái', age: '1 tuổi', ageMonths: 12,
    weightKg: 4.2, weight: '4,2 kg', color: 'Xám xanh', marks: '', birth: '2025-11-28', microchip: '', health: '',
    bg: '#E6EEF8', petId: 'MP-2553A3E542D098B28E4C818FEA25CA21' },
  { id: 'bong', name: 'Bông', photo: 'assets/images/pets/tho-trang-nau.jpg', animal: 'tho', species: 'khac', speciesLabel: 'Thỏ', breed: 'Hà Lan', sex: 'Cái', age: '8 tháng', ageMonths: 8,
    weightKg: 1.6, weight: '1,6 kg', color: 'Trắng nâu', marks: '', birth: '2026-04-12', microchip: '', health: '',
    bg: '#FBE7E1', petId: 'MP-675BB5B75047379FF9113E89394F60C1' }
];
const accountPet = (id) => ACCOUNT_PETS.find((p) => p.id === id);

/* Ảnh bé (p.photo): 1 ảnh có sẵn trong PET_STOCK, hoặc ảnh chủ nuôi tải lên (đã cắt vuông 320 × 320, JPEG data URL).
   Không có photo → ô màu p.bg + chữ cái đầu. Vẽ bằng petPic() ở layout.js. Đổi ảnh: bấm ảnh ở đầu pet-profile.html.
   Ảnh có sẵn: assets/images/pets/, Unsplash License (nguồn từng ảnh ghi ở README). BACKEND: PUT /api/pets/{id}/photo */
const PET_STOCK = [
  ['cho-golden', 'cho', 'Chó Golden'], ['cho-corgi', 'cho', 'Chó Corgi'], ['cho-pug', 'cho', 'Chó Pug'], ['cho-nho', 'cho', 'Chó nhỏ lông xù'],
  ['meo-trang-nau', 'meo', 'Mèo trắng nâu'], ['meo-cam', 'meo', 'Mèo cam'], ['meo-den-trang', 'meo', 'Mèo đen trắng'], ['meo-xam', 'meo', 'Mèo xám'],
  ['tho-xam', 'khac', 'Thỏ xám'], ['tho-trang-nau', 'khac', 'Thỏ tai cụp'], ['hamster', 'khac', 'Hamster'], ['bo-u', 'khac', 'Bọ ú'], ['vet', 'khac', 'Vẹt']
].map(([id, species, label]) => ({ id, species, label, src: `assets/images/pets/${id}.jpg` }));
const PET_PHOTO_MAX = 150000;   // ký tự data URL (ảnh 320 × 320 nén JPEG thường 15–40 KB)
// Ảnh được chèn thẳng vào src → chỉ nhận đường dẫn ảnh có sẵn hoặc data URL JPEG đúng dạng base64
const petPhotoOk = (v) => typeof v === 'string' && (PET_STOCK.some((s) => s.src === v)
  || (v.length < PET_PHOTO_MAX && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v)));

// Tuổi tính từ ngày sinh 'yyyy-mm-dd' theo giờ máy → { text: '2 tuổi 3 tháng', months: 27 }
function petAge(birth) {
  const [y, m, d] = String(birth).split('-').map(Number);
  const now = new Date();
  let months = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m) - (now.getDate() < d ? 1 : 0);
  months = Math.max(0, months);
  const yrs = Math.floor(months / 12);
  const mo = months % 12;
  const text = months < 1 ? 'Dưới 1 tháng' : [yrs ? `${yrs} tuổi` : '', mo ? `${mo} tháng` : ''].filter(Boolean).join(' ');
  return { text, months };
}

/* Luật dữ liệu của 1 bé, dùng chung cho form Tạo hồ sơ (add-pet.html), hộp Sửa hồ sơ + Sổ cân nặng (pet-profile.html)
   và bước đọc dữ liệu đã lưu (PetsCreated.ok, applyPetEdit). Đổi giới hạn ở đây là đổi cho mọi chỗ.
   MAX       số ký tự tối đa; form đặt maxlength theo bảng này (PetRules.limit), không ghi trong HTML
   kg(v)     chữ người gõ → số kg (tối đa 3 số nguyên, 2 số lẻ, dấu , hoặc .; 0 < kg < 200). Trống hoặc sai dạng → 0
   chip(v)   số microchip bỏ dấu cách
   msg.*     câu nhắc cho form, '' = hợp lệ
   field(k, v) giá trị ĐÃ LƯU có đúng dạng không (localStorage có thể bị sửa tay → kiểm tra khi đọc) */
const PetRules = {
  MAX: { name: 30, breed: 40, speciesLabel: 40, color: 40, marks: 160, health: 200, microchip: 19,   // microchip 19 = 15 số + dấu cách
    placeWard: 60, placeAddress: 120 },
  SEX: ['Đực', 'Cái', 'Chưa rõ'],
  // "Nơi đang nuôi": 4 ô đều không bắt buộc, điền 1 phần cũng được. Tỉnh chọn từ VN_PROVINCES, phường / xã gõ tay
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
    // required: bé đã có cân nặng thì không xóa được (hộp Sửa hồ sơ); bé chưa có thì để trống được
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
      case 'birth': return v === '' || (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v));
      case 'weightKg': return v === null || PetRules.kgOk(v);   // null = chưa ghi cân nặng
      case 'microchip': return typeof v === 'string' && /^(\d{15})?$/.test(v);
      case 'placeProvince': return v === '' || VN_PROVINCES.includes(v);
      case 'placeKind': return v === '' || PetRules.PLACE_KINDS.includes(v);
      case 'placeWard': case 'placeAddress': return typeof v === 'string' && v.length <= M[k];
      default: return false;
    }
  },
  // { name: input, breed: input… } → đặt maxlength theo MAX
  limit(els) { Object.keys(els).forEach((k) => { if (els[k] && PetRules.MAX[k]) els[k].maxLength = PetRules.MAX[k]; }); },
  // Nơi đang nuôi thành 1 dòng: "Số 12 Kim Mã, Phường Giảng Võ, Hà Nội · Nuôi tại nhà". Chưa ghi gì → ''
  placeText(p) {
    const addr = [p.placeAddress, p.placeWard, p.placeProvince].filter(Boolean).join(', ');
    return [addr, p.placeKind].filter(Boolean).join(' · ');
  }
};

// Chỗ sửa ở trang Hồ sơ thú cưng (nút "Sửa hồ sơ", ô ghi cân nặng) lưu tạm trong trình duyệt:
// mypet_pet_edits = { milo: { name, breed, sex, birth, weightKg, color, marks, microchip, health, place…, photo } }  (photo '' = bỏ ảnh)
// Gộp vào ACCOUNT_PETS ngay khi nạp → mọi trang dùng ACCOUNT_PETS thấy tên, cân nặng… mới.
// BACKEND: PATCH /api/pets/{id}
const PET_EDITS_KEY = 'mypet_pet_edits';
const PET_EDIT_FIELDS = ['name', 'breed', 'sex', 'birth', 'weightKg', 'color', 'marks', 'microchip', 'health', ...PetRules.PLACE];
function applyPetEdit(p, ed) {
  PET_EDIT_FIELDS.forEach((k) => {
    const v = ed[k];
    if (v === null || !PetRules.field(k, v)) return;   // sai dạng: giữ giá trị cũ. null cân nặng không xóa cân nặng đã có
    p[k] = v;
  });
  if (ed.photo === '') delete p.photo; else if (petPhotoOk(ed.photo)) p.photo = ed.photo;
  p.weight = petWeightText(p.weightKg);
  if (p.birth) { const a = petAge(p.birth); p.age = a.text; p.ageMonths = a.months; } else [p.age, p.ageMonths] = p.ageSample;   // xóa ngày sinh → về tuổi mẫu
}
// Bé tạo ở add-pet.html có thể chưa ghi cân nặng (weightKg null)
function petWeightText(kg) { return kg ? `${String(kg).replace('.', ',')} kg` : 'Chưa cập nhật'; }

/* Bé chủ nuôi tự tạo ở add-pet.html, bản demo lưu trong trình duyệt:
   mypet_pets_created = [{ id: 'p-…', name, animal (PET_SPECIES.id), speciesLabel, breed, sex, birth, weightKg (số | null),
                           color, marks, microchip, health, placeProvince, placeWard, placeAddress, placeKind,
                           petId: 'MP-' + 32 hex, photo?, createdAt }]   (4 ô place… có thể thiếu ở bản ghi cũ)
   species (nhóm) và bg suy ra từ PET_SPECIES, không lưu. Bản ghi cũ (trước khi có animal: lưu species + bg) đọc được nhờ legacy().
   Nối vào cuối ACCOUNT_PETS khi nạp, TRƯỚC khi áp mypet_pet_edits / mypet_pet_order → sửa, sắp xếp được như bé mẫu.
   id, petId, photo được chèn thẳng vào HTML (href, src) → chỉ nhận đúng dạng ở đây. BACKEND: POST /api/pets */
const PET_CREATED_KEY = 'mypet_pets_created';
const PetsCreated = {
  ok(x) {
    return !!x && typeof x === 'object' && typeof x.id === 'string' && /^p-[a-z0-9]{6,24}$/.test(x.id)
      && !!petSpecies(x.animal)
      && ['name', 'speciesLabel', 'breed', 'sex', 'birth', 'weightKg', 'color', 'marks', 'microchip', 'health'].every((k) => PetRules.field(k, x[k]))
      && PetRules.PLACE.every((k) => x[k] === undefined || PetRules.field(k, x[k]))
      && /^MP-[0-9A-F]{32}$/.test(x.petId)
      && (x.photo === undefined || petPhotoOk(x.photo));
  },
  // Bản ghi lưu trước khi có `animal` (species + bg): mỗi loài 1 màu nền riêng → tìm loài theo bg, không thấy thì theo nhóm
  legacy(x) {
    if (!x || typeof x !== 'object' || x.animal !== undefined) return x;
    const s = PET_SPECIES.find((sp) => sp.bg === x.bg) || petSpecies(x.species) || petSpecies('khac');
    const { species, bg, ...rest } = x;
    return { ...rest, animal: s.id };
  },
  all() {
    return readList(PET_CREATED_KEY).map((x) => this.legacy(x)).filter((x) => this.ok(x));
  },
  // false = dữ liệu sai dạng hoặc trình duyệt không cho lưu (đầy bộ nhớ…): chưa tạo
  add(x) {
    if (!this.ok(x)) return false;
    return writeJSON(PET_CREATED_KEY, this.all().concat(x));
  },
  // Bản ghi đã lưu → 1 bé trong ACCOUNT_PETS (tuổi tính ở bước dưới, theo ngày sinh)
  toAccountPet(x) {
    const s = petSpecies(x.animal);
    const p = { id: x.id, name: x.name, animal: s.id, species: s.group, speciesLabel: x.speciesLabel, breed: x.breed, sex: x.sex,
      age: 'Chưa rõ tuổi', ageMonths: null, weightKg: x.weightKg, weight: petWeightText(x.weightKg), color: x.color, marks: x.marks,
      birth: x.birth, microchip: x.microchip, health: x.health, bg: s.bg, petId: x.petId };
    PetRules.PLACE.forEach((k) => { p[k] = x[k] || ''; });
    if (x.photo) p.photo = x.photo;
    return p;
  }
};
PetsCreated.all().forEach((x) => { if (!accountPet(x.id)) ACCOUNT_PETS.push(PetsCreated.toAccountPet(x)); });

/* Bé đã xóa (nút "Xóa hồ sơ bé" ở pet-profile.html): mypet_pets_deleted = ['milo', 'p-…'].
   Bé tự tạo còn bị gỡ khỏi mypet_pets_created; bé mẫu chỉ ẩn được bằng danh sách này. Bỏ khỏi ACCOUNT_PETS ngay khi nạp
   → mọi trang không còn thấy bé. Dữ liệu riêng của bé (sổ sức khỏe, nhật ký…) do profile.js xóa lúc bấm xóa.
   BACKEND: DELETE /api/pets/{id} */
const PetsDeleted = {
  KEY: 'mypet_pets_deleted',
  ids() {
    return readList(this.KEY).filter((x) => typeof x === 'string');
  },
  // false = trình duyệt không cho lưu: chưa xóa
  add(id) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(this.ids().filter((x) => x !== id).concat(id)));
      const created = PetsCreated.all();
      if (created.some((x) => x.id === id)) localStorage.setItem(PET_CREATED_KEY, JSON.stringify(created.filter((x) => x.id !== id)));
      return true;
    } catch (e) { return false; }
  }
};
(function dropDeleted() {
  const gone = new Set(PetsDeleted.ids());
  for (let i = ACCOUNT_PETS.length - 1; i >= 0; i -= 1) if (gone.has(ACCOUNT_PETS[i].id)) ACCOUNT_PETS.splice(i, 1);
})();

ACCOUNT_PETS.forEach((p) => {
  p.ageSample = [p.age, p.ageMonths];
  if (p.birth) { const a = petAge(p.birth); p.age = a.text; p.ageMonths = a.months; }   // có ngày sinh mẫu → tuổi tính theo hôm nay
});
(function loadPetEdits() {
  const saved = readObj(PET_EDITS_KEY);   // dữ liệu hỏng → {}: dùng dữ liệu mẫu
  ACCOUNT_PETS.forEach((p) => { if (saved[p.id] && typeof saved[p.id] === 'object') applyPetEdit(p, saved[p.id]); });
})();

// Thứ tự các bé do chủ nuôi sắp ở trang Hồ sơ thú cưng: mypet_pet_order = ['mochi', 'milo', …].
// Áp ngay khi nạp → mọi trang (lịch, chi phí, tài khoản, form báo mất…) cùng thứ tự. Bé không có trong danh sách giữ thứ tự gốc, xếp sau.
// BACKEND: PUT /api/me/pets/order
const PET_ORDER_KEY = 'mypet_pet_order';
function applyPetOrder(ids) {
  const rank = new Map(ids.map((id, i) => [id, i]));
  const at = (p) => (rank.has(p.id) ? rank.get(p.id) : ids.length);
  ACCOUNT_PETS.sort((a, b) => at(a) - at(b));   // sort ổn định: bé ngoài danh sách giữ nguyên thứ tự gốc
}
(function loadPetOrder() {
  const ids = readList(PET_ORDER_KEY).filter((x) => typeof x === 'string');
  if (ids.length) applyPetOrder(ids);
})();
