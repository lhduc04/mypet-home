/* =========================================================
   DỮ LIỆU MẪU CHO TRANG CHỦ
   Khi có backend, thay các mảng này bằng dữ liệu lấy từ API
   (ví dụ: fetch('/api/clinics')).
   Giá trị null = chưa có dữ liệu thật → giao diện hiện [placeholder].
   ========================================================= */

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
   Mỗi link là chữ (chưa có trang → href="#") hoặc { label, href } khi đã có trang. */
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
      { title: 'Tiêm phòng', desc: 'Lịch tiêm theo tuổi, nhắc trước khi đến hạn.', cta: 'Xem lịch tiêm' }
    ],
    linksLabel: 'Theo dịch vụ:',
    links: [
      { label: 'Phòng khám', href: 'vets.html?type=phong-kham' },
      { label: 'Bệnh viện', href: 'vets.html?type=benh-vien' },
      { label: 'Tiêm phòng', href: 'vets.html?service=tiem-phong' },
      { label: 'Xét nghiệm', href: 'vets.html?service=xet-nghiem' },
      { label: 'Pet hotel', href: 'vets.html?stay=1' },
      { label: 'Spa / Grooming', href: 'vets.html?service=spa' },
      'Dinh dưỡng', 'Huấn luyện'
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
    links: ['Mua / bán vật nuôi', 'Hỏi đáp', 'Nhóm theo khu vực']
  }
};

/* ---------- Cơ sở thú y (trang chủ + 3 trang Dịch vụ thú y) ----------
   Cơ sở 1–4: tên, địa chỉ, số điện thoại lấy từ trang chủ mypet.com.vn.
     Trường nào không ghi (null) là dữ liệu CHƯA CÓ — cần MyPet bổ sung và xác minh.
     Giao diện hiện [placeholder] và không coi là "có" khi lọc.
   Cơ sở 5–9 (sample: true): thông tin công khai dùng cho demo, tổng hợp từ
     petnhaminh.vn/phong-kham-thu-y. Trên giao diện có nhãn "Dữ liệu mẫu";
     cần đối chiếu lại với cơ sở trước khi dùng trong sản phẩm thật.

   id            số trên link: vet-detail.html?id=1
   type          'benh-vien' | 'phong-kham' (tên hiển thị ở FILTER_OPTIONS.types)
   district      khu vực, dùng cho bộ lọc "Khu vực"
   services      tên dịch vụ, viết giống FILTER_OPTIONS.services[].label
   species       loài tiếp nhận, viết giống FILTER_OPTIONS.species[].label
   hours         giờ mở cửa 7 ngày [Thứ Hai … Chủ Nhật]: '08:00-20:00' hoặc 'Nghỉ'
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
  serviceGroups: null, emergencyNote: null, website: null, social: null, sourceUrl: null, prices: null, sample: false, x: null, y: null
};

const CLINICS = [
  // services: mypet.com.vn ghi "Khám chữa bệnh" → xếp vào nhóm "Khám tổng quát" của bộ lọc
  { id: 1, name: 'Bệnh viện thú y PetHealth Cầu Giấy', type: 'benh-vien', province: 'Hà Nội', district: 'Cầu Giấy',
    address: '455 Nguyễn Khang, Yên Hoà, Cầu Giấy, Hà Nội', phone: '0975639882', services: ['Khám tổng quát'], x: 40, y: 40 },
  { id: 2, name: 'Bệnh viện thú y PetHealth Long Biên', type: 'benh-vien', province: 'Hà Nội', district: 'Long Biên',
    address: '443 Nguyễn Văn Cừ, Ngọc Lâm, Long Biên, Hà Nội', phone: '0933428882', services: ['Khám tổng quát'], x: 74, y: 34 },
  { id: 3, name: 'Bệnh viện thú y PetHealth Bắc Từ Liêm', type: 'benh-vien', province: 'Hà Nội', district: 'Bắc Từ Liêm',
    address: '286 Trần Cung, Cổ Nhuế, Bắc Từ Liêm, Hà Nội', phone: '0986947882', services: ['Khám tổng quát'], x: 30, y: 20 },
  { id: 4, name: 'Bệnh viện thú y PetHealth Mỹ Đình', type: 'benh-vien', province: 'Hà Nội', district: 'Từ Liêm',
    address: '87 ngõ 59 Dương Khuê, Từ Liêm, Hà Nội', phone: '0936005882', services: ['Khám tổng quát'], x: 24, y: 52 },

  // ----- DỮ LIỆU DEMO TỔNG HỢP TỪ PETNHAMINH.VN -----
  { id: 5, sample: true, name: 'Bệnh Viện Thú Y PetHealth Hai Bà Trưng', type: 'benh-vien', province: 'Hà Nội', district: 'Hai Bà Trưng',
    address: '255A Đường Trần Khát Chân, Bạch Mai, Hà Nội',
    services: ['Khám tổng quát', 'Spa & Làm đẹp'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 644,
    hours: Array(7).fill('00:00-24:00'), emergency247: true, inpatient: true,
    intro: 'Cơ sở thú y phục vụ khám và điều trị bệnh cho chó mèo, đồng thời cung cấp dịch vụ lưu trú và spa.',
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Khám bệnh', 'Điều trị'] },
      { group: 'Chăm sóc', items: ['Spa-grooming', 'Lưu trú'] }
    ],
    sourceUrl: 'https://petnhaminh.vn/phong-kham-thu-y', x: 64, y: 42 },
  { id: 6, sample: true, name: 'Phòng Khám Thú Y AT Pet Care Thủ Dầu Một', type: 'phong-kham', province: 'TP. Hồ Chí Minh', district: 'Thủ Dầu Một',
    address: '386 Đường Cách Mạng Tháng Tám, Phường Thủ Dầu Một, TP. Hồ Chí Minh',
    phone: '0918708179', services: ['Khám tổng quát', 'Tiêm phòng', 'Xét nghiệm & Siêu âm', 'Phẫu thuật'], species: ['Chó', 'Mèo'],
    rating: 5, reviewCount: 445, hours: Array(7).fill('08:00-20:00'), emergency247: false, inpatient: false,
    intro: 'Phòng khám cung cấp tư vấn và điều trị, xét nghiệm, siêu âm, phẫu thuật, tiêm ngừa và đồ dùng thú cưng.',
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Tư vấn và điều trị', 'Phẫu thuật'] },
      { group: 'Phòng bệnh & chẩn đoán', items: ['Tiêm phòng', 'Xét nghiệm', 'Siêu âm'] }
    ],
    sourceUrl: 'https://petnhaminh.vn/phong-kham-thu-y', website: 'https://atpetcare.vn', x: 42, y: 48 },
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
    sourceUrl: 'https://petnhaminh.vn/phong-kham-thu-y', x: 68, y: 36 },
  { id: 8, sample: true, name: 'Phòng Khám Thú Y Sami Pet Clinic', type: 'phong-kham', province: 'TP. Hồ Chí Minh', district: 'Tân Bình',
    address: '34 Phạm Văn Hai, Tân Sơn Hòa, TP. Hồ Chí Minh',
    services: ['Khám tổng quát', 'Phẫu thuật'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 279,
    hours: Array(7).fill('09:00-20:00'), emergency247: false, inpatient: false,
    intro: 'Phòng khám nhận khám, điều trị và triệt sản chó mèo.',
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Khám tổng quát', 'Điều trị'] },
      { group: 'Phẫu thuật', items: ['Triệt sản chó mèo'] }
    ],
    sourceUrl: 'https://petnhaminh.vn/phong-kham-thu-y', x: 46, y: 62 },
  { id: 9, sample: true, name: 'Bệnh viện Thú y PetHealth Ba Đình', type: 'benh-vien', province: 'Hà Nội', district: 'Đống Đa',
    address: '25 Phố Giảng Võ, Ô Chợ Dừa, Hà Nội', phone: '0986947882',
    services: ['Khám tổng quát', 'Tiêm phòng'], species: ['Chó', 'Mèo'], rating: 5, reviewCount: 249,
    hours: Array(7).fill('00:00-24:00'), emergency247: true, inpatient: false,
    intro: 'Bệnh viện thú y phục vụ khám bệnh, tiêm phòng và điều trị cho thú cưng, mở cửa 24/7.',
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Khám tổng quát', 'Điều trị'] },
      { group: 'Phòng bệnh', items: ['Tiêm phòng'] }
    ],
    sourceUrl: 'https://petnhaminh.vn/phong-kham-thu-y', x: 52, y: 50 }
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
  provinces: ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng']
};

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
   label   tên loài · dot: chữ trong vòng tròn ở thẻ chọn loài · bg: màu nền ảnh tạm · hint: gợi ý ô Giống
   wild    true = hỏi tên loài (bò sát, loài khác) thay cho ô Giống, kèm lưu ý pháp lý (add-pet.html) */
const PET_SPECIES = [
  { id: 'cho', group: 'cho', label: 'Chó', dot: 'CHÓ', bg: '#F4E3C8', hint: 'VD: Poodle, Phốc sóc, chó ta…' },
  { id: 'meo', group: 'meo', label: 'Mèo', dot: 'MÈO', bg: '#E6EEF8', hint: 'VD: Anh lông ngắn, mèo ta…' },
  { id: 'chim', group: 'khac', label: 'Chim', dot: 'CHIM', bg: '#FFF3D6', hint: 'VD: Vẹt, chào mào…' },
  { id: 'tho', group: 'khac', label: 'Thỏ', dot: 'THỎ', bg: '#FBE7E1', hint: 'VD: Thỏ Hà Lan…' },
  { id: 'ca', group: 'khac', label: 'Cá cảnh', dot: 'CÁ', bg: '#E3F0F1', hint: 'VD: Cá vàng, cá betta…' },
  { id: 'hamster', group: 'khac', label: 'Hamster', dot: 'HAM', bg: '#F6EBD9', hint: 'VD: Hamster Bear, Winter White…' },
  { id: 'bou', group: 'khac', label: 'Bọ ú', dot: 'BỌ Ú', bg: '#F3E3D3', hint: 'VD: American, Abyssinian…' },
  { id: 'bosat', group: 'khac', label: 'Bò sát', dot: 'BÒ SÁT', bg: '#EAF5E4', hint: '', wild: true },
  { id: 'khac', group: 'khac', label: 'Khác', dot: '?', bg: '#EDE6F5', hint: '', wild: true }
];
const petSpecies = (id) => PET_SPECIES.find((s) => s.id === id);

/* ---------- Thú cưng của tài khoản demo ----------
   Một nguồn duy nhất cho: Hồ sơ thú cưng (pet-profile.html), Chuyển chủ (pet-transfer.html),
   Đăng tin cho nuôi (adopt-post.html), Tài khoản › Thành viên & quyền (account.html?muc=thanh-vien),
   Tra cứu PetID (petid-lookup.html). BACKEND: GET /api/me/pets
   animal    mã loài cụ thể (PET_SPECIES.id): 'cho', 'tho', 'hamster'…
   species   nhóm của loài đó (PET_SPECIES.group): 'cho' | 'meo' | 'khac' (cùng mã với trang Nhận nuôi)
   petId     LUÔN có: mã PetID được cấp ngay khi tạo hồ sơ (add-pet.html). Mã ở đây là MÃ MẪU (trùng pet-data.js) để thử trang Tra cứu PetID.
   birth     ngày sinh 'yyyy-mm-dd', '' = chưa ghi (khi đó dùng tuổi mẫu `age`)
   color, marks: hiện khi người khác tra cứu PetID (thông tin công khai của bé)
   microchip, health: chỉ chủ nuôi xem (KHÔNG BAO GIỜ hiện khi tra cứu PetID)
   Bé chủ nuôi tự tạo ở add-pet.html được nối vào cuối danh sách khi nạp (PetsCreated, bên dưới). */
const ACCOUNT_PETS = [
  { id: 'milo', name: 'Milo', animal: 'cho', species: 'cho', speciesLabel: 'Chó', breed: 'Golden Retriever', sex: 'Đực', age: '2 tuổi 3 tháng', ageMonths: 27,
    weightKg: 28, weight: '28 kg', color: 'Vàng', marks: 'Đốm trắng ở ngực', birth: '2024-09-14', microchip: '', health: '',
    bg: '#F4E3C8', petId: 'MP-6FB9E274928FF98F670CFF6AA342BBB8' },
  { id: 'mochi', name: 'Mochi', animal: 'meo', species: 'meo', speciesLabel: 'Mèo', breed: 'Anh lông ngắn', sex: 'Cái', age: '1 tuổi', ageMonths: 12,
    weightKg: 4.2, weight: '4,2 kg', color: 'Xám xanh', marks: '', birth: '2025-11-28', microchip: '', health: '',
    bg: '#E6EEF8', petId: 'MP-2553A3E542D098B28E4C818FEA25CA21' },
  { id: 'bong', name: 'Bông', animal: 'tho', species: 'khac', speciesLabel: 'Thỏ', breed: 'Hà Lan', sex: 'Cái', age: '8 tháng', ageMonths: 8,
    weightKg: 1.6, weight: '1,6 kg', color: 'Trắng xám', marks: '', birth: '2026-04-12', microchip: '', health: '',
    bg: '#FBE7E1', petId: 'MP-675BB5B75047379FF9113E89394F60C1' }
];
const accountPet = (id) => ACCOUNT_PETS.find((p) => p.id === id);

/* Ảnh bé (p.photo): 1 ảnh có sẵn trong PET_STOCK, hoặc ảnh chủ nuôi tải lên (đã cắt vuông 320 × 320, JPEG data URL).
   Không có photo → ô màu p.bg + chữ cái đầu. Vẽ bằng petPic() ở layout.js. Đổi ảnh: bấm ảnh ở đầu pet-profile.html.
   Ảnh có sẵn: assets/images/pets/, Unsplash License (nguồn từng ảnh ghi ở README). BACKEND: PUT /api/pets/{id}/photo */
const PET_STOCK = [
  ['cho-golden', 'cho', 'Chó Golden'], ['cho-corgi', 'cho', 'Chó Corgi'], ['cho-pug', 'cho', 'Chó Pug'], ['cho-nho', 'cho', 'Chó nhỏ lông xù'],
  ['meo-trang-nau', 'meo', 'Mèo trắng nâu'], ['meo-cam', 'meo', 'Mèo cam'], ['meo-den-trang', 'meo', 'Mèo đen trắng'],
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
  MAX: { name: 30, breed: 40, speciesLabel: 40, color: 40, marks: 160, health: 200, microchip: 19 },   // microchip 19 = 15 số + dấu cách
  SEX: ['Đực', 'Cái', 'Chưa rõ'],
  BIRTH_MIN: '1990-01-01',
  today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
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
    birth: (v) => (!v ? '' : v > PetRules.today() ? 'Ngày sinh không được sau hôm nay.'
      : v < PetRules.BIRTH_MIN ? 'Ngày sinh chưa đúng, bạn kiểm tra lại năm.' : ''),
    // required: bé đã có cân nặng thì không xóa được (hộp Sửa hồ sơ); bé chưa có thì để trống được
    weight: (v, required) => (!v.trim() ? (required ? 'Bé đã có cân nặng nên không để trống được. Nhập số kg, VD: 28,2' : '')
      : PetRules.kg(v) ? '' : 'Nhập cân nặng hợp lệ (kg, dưới 200), VD: 28,2'),
    microchip: (v) => (/^(\d{15})?$/.test(PetRules.chip(v)) ? '' : 'Số microchip gồm đúng 15 chữ số.'),
    vacDate: (v) => (v && v > PetRules.today() ? 'Ngày tiêm không được sau hôm nay.' : '')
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
      default: return false;
    }
  },
  // { name: input, breed: input… } → đặt maxlength theo MAX
  limit(els) { Object.keys(els).forEach((k) => { if (els[k] && PetRules.MAX[k]) els[k].maxLength = PetRules.MAX[k]; }); }
};

// Chỗ sửa ở trang Hồ sơ thú cưng (nút "Sửa hồ sơ", ô ghi cân nặng) lưu tạm trong trình duyệt:
// mypet_pet_edits = { milo: { name, breed, sex, birth, weightKg, color, marks, microchip, health, photo } }  (photo '' = bỏ ảnh)
// Gộp vào ACCOUNT_PETS ngay khi nạp → mọi trang dùng ACCOUNT_PETS thấy tên, cân nặng… mới.
// BACKEND: PATCH /api/pets/{id}
const PET_EDITS_KEY = 'mypet_pet_edits';
const PET_EDIT_FIELDS = ['name', 'breed', 'sex', 'birth', 'weightKg', 'color', 'marks', 'microchip', 'health'];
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
                           color, marks, microchip, health, petId: 'MP-' + 32 hex, photo?, createdAt }]
   species (nhóm) và bg suy ra từ PET_SPECIES, không lưu. Bản ghi cũ (trước khi có animal: lưu species + bg) đọc được nhờ legacy().
   Nối vào cuối ACCOUNT_PETS khi nạp, TRƯỚC khi áp mypet_pet_edits / mypet_pet_order → sửa, sắp xếp được như bé mẫu.
   id, petId, photo được chèn thẳng vào HTML (href, src) → chỉ nhận đúng dạng ở đây. BACKEND: POST /api/pets */
const PET_CREATED_KEY = 'mypet_pets_created';
const PetsCreated = {
  ok(x) {
    return !!x && typeof x === 'object' && typeof x.id === 'string' && /^p-[a-z0-9]{6,24}$/.test(x.id)
      && !!petSpecies(x.animal)
      && ['name', 'speciesLabel', 'breed', 'sex', 'birth', 'weightKg', 'color', 'marks', 'microchip', 'health'].every((k) => PetRules.field(k, x[k]))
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
    try { const v = JSON.parse(localStorage.getItem(PET_CREATED_KEY)); return Array.isArray(v) ? v.map((x) => this.legacy(x)).filter((x) => this.ok(x)) : []; } catch (e) { return []; }
  },
  // false = dữ liệu sai dạng hoặc trình duyệt không cho lưu (đầy bộ nhớ…): chưa tạo
  add(x) {
    if (!this.ok(x)) return false;
    try { localStorage.setItem(PET_CREATED_KEY, JSON.stringify(this.all().concat(x))); return true; } catch (e) { return false; }
  },
  // Bản ghi đã lưu → 1 bé trong ACCOUNT_PETS (tuổi tính ở bước dưới, theo ngày sinh)
  toAccountPet(x) {
    const s = petSpecies(x.animal);
    const p = { id: x.id, name: x.name, animal: s.id, species: s.group, speciesLabel: x.speciesLabel, breed: x.breed, sex: x.sex,
      age: 'Chưa rõ tuổi', ageMonths: null, weightKg: x.weightKg, weight: petWeightText(x.weightKg), color: x.color, marks: x.marks,
      birth: x.birth, microchip: x.microchip, health: x.health, bg: s.bg, petId: x.petId };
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
    try { const v = JSON.parse(localStorage.getItem(this.KEY)); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch (e) { return []; }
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
  let saved;
  try { saved = JSON.parse(localStorage.getItem(PET_EDITS_KEY)); } catch (e) { saved = null; }
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return;   // dữ liệu hỏng: bỏ qua, dùng dữ liệu mẫu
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
  let ids;
  try { ids = JSON.parse(localStorage.getItem(PET_ORDER_KEY)); } catch (e) { ids = null; }
  if (Array.isArray(ids)) applyPetOrder(ids.filter((x) => typeof x === 'string'));
})();
