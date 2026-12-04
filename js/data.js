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
  { id: 'cho', label: 'Chó', sepBefore: true },
  { id: 'meo', label: 'Mèo' },
  { id: 'khac', label: 'Vật nuôi khác' },
  { id: 'kienthuc', label: 'Kiến thức', sepBefore: true },
  { id: 'congdong', label: 'Cộng đồng' },
  { id: 'petshop', label: 'Petshop' }
];

const PETID_PROMO = {
  title: 'Đăng ký PetID cho bé',
  desc: 'Mã định danh và thẻ QR giúp tìm lại bé nhanh khi thất lạc.',
  cta: 'Đăng ký miễn phí'
};

function speciesMenu(name, shopLinks) {
  return {
    type: 'cols',
    cols: [
      { title: 'Sức khỏe & thú y', links: ['Lịch tiêm phòng', 'Tẩy giun, ve rận', 'Triệt sản', 'Khám tổng quát', 'Cấp cứu 24/7 gần bạn'] },
      { title: 'Petshop', links: shopLinks },
      { title: 'Kiến thức', links: ['Mới nuôi ' + name.toLowerCase(), 'Dinh dưỡng theo tuổi', 'Huấn luyện & hành vi', 'Chăm sóc lông, móng', 'Các giống phổ biến'] },
      { title: 'Cộng đồng', links: [name + ' cần chủ mới', name + ' thất lạc gần bạn', 'Hỏi đáp với bác sĩ', 'Nhóm theo khu vực'] }
    ],
    promo: PETID_PROMO
  };
}

/* Nội dung mega menu của từng mục.
   type 'cols'  = các cột link + 1 thẻ nổi bật bên phải
   type 'cards' = 4 thẻ dịch vụ + 1 hàng link nhanh */
const MEGA_MENUS = {
  petid: {
    type: 'cards',
    cards: [
      { title: 'Đăng ký PetID', desc: 'Tạo mã định danh và thẻ QR cho bé.', cta: 'Đăng ký' },
      { title: 'Tra cứu PetID', desc: 'Nhặt được thú cưng? Quét QR hoặc nhập mã.', cta: 'Tra cứu' },
      { title: 'Chuyển chủ / Tặng', desc: 'Chuyển hồ sơ cho chủ mới, giữ nguyên lịch sử sức khỏe.', cta: 'Bắt đầu' },
      { title: 'Hướng dẫn khai báo', desc: 'Các bước khai báo thú cưng với phường, xã.', cta: 'Xem hướng dẫn' }
    ],
    linksLabel: 'Hỏi nhanh:',
    links: ['PetID là gì?', 'Thẻ QR đeo ở đâu?', 'Mất thẻ thì sao?']
  },
  thuy: {
    type: 'cards',
    cards: [
      { title: 'Đặt lịch khám', desc: 'Chọn cơ sở, giờ khám và hồ sơ của bé.', cta: 'Đặt lịch' },
      { title: 'Cấp cứu 24/7', desc: 'Cơ sở đang mở cửa, gần bạn nhất.', cta: 'Tìm ngay' },
      { title: 'Tiêm phòng', desc: 'Lịch tiêm theo tuổi, nhắc trước khi đến hạn.', cta: 'Xem lịch tiêm' },
      { title: 'Tìm cơ sở thú y', desc: 'Lọc theo dịch vụ, loài chữa được và đánh giá.', cta: 'Mở bản đồ' }
    ],
    linksLabel: 'Theo dịch vụ:',
    links: ['Phòng khám', 'Bệnh viện', 'Xét nghiệm', 'Pet hotel', 'Spa / Grooming', 'Dinh dưỡng', 'Huấn luyện']
  },
  cho: speciesMenu('Chó', ['Thức ăn hạt', 'Pate & thức ăn ướt', 'Bánh thưởng', 'Vòng cổ, dây dắt', 'Đồ vệ sinh']),
  meo: speciesMenu('Mèo', ['Thức ăn hạt', 'Pate & súp thưởng', 'Cát vệ sinh', 'Cây cào móng', 'Balo vận chuyển']),
  khac: {
    type: 'cols',
    cols: [
      { title: 'Chim cảnh', links: ['Thức ăn & lồng', 'Chăm sóc sức khỏe', 'Cơ sở khám chim'] },
      { title: 'Bò sát', links: ['Chuồng & đèn sưởi', 'Thức ăn', 'Cơ sở khám bò sát'] },
      { title: 'Thú nhỏ', links: ['Hamster', 'Thỏ', 'Bọ ú', 'Chuồng & đồ chơi'] },
      { title: 'Cá cảnh', links: ['Bể & lọc', 'Thức ăn', 'Cá nước ngọt'] }
    ],
    promo: {
      title: 'Loài này có được nuôi không?',
      desc: 'Tra cứu trước khi mua: MyPet cảnh báo loài thuộc Sách đỏ hoặc bị cấm nuôi.',
      cta: 'Kiểm tra loài'
    }
  },
  kienthuc: {
    type: 'cols',
    cols: [
      { title: 'Chó', links: ['Mới nuôi chó', 'Dinh dưỡng', 'Huấn luyện', 'Các giống phổ biến'] },
      { title: 'Mèo', links: ['Mới nuôi mèo', 'Dinh dưỡng', 'Hành vi', 'Các giống phổ biến'] },
      { title: 'Vật nuôi khác', links: ['Chim', 'Bò sát', 'Thú nhỏ', 'Cá cảnh'] },
      { title: 'Chủ đề', links: ['Sơ cứu tại nhà', 'Lịch tiêm theo tuổi', 'Nghĩa vụ của chủ nuôi', 'Du lịch cùng thú cưng'] }
    ],
    promo: {
      title: 'Bài viết đúng với bé nhà bạn',
      desc: 'Đăng nhập để xem kiến thức theo loài, giống và tuổi của từng bé.',
      cta: 'Đăng nhập'
    }
  },
  congdong: {
    type: 'cards',
    cards: [
      { title: 'Nhận nuôi', desc: 'Thú cưng đang cần chủ mới quanh bạn.', cta: 'Tìm bé' },
      { title: 'Thất lạc & tìm thấy', desc: 'Báo mất hoặc báo tìm thấy, kèm vị trí.', cta: 'Xem tin' },
      { title: 'Chiến dịch cộng đồng', desc: 'Cùng chung tay vì quyền lợi động vật.', cta: 'Tham gia' },
      { title: 'Đại sứ MyPet', desc: 'Những người lan tỏa việc nuôi có trách nhiệm.', cta: 'Gặp đại sứ' }
    ],
    linksLabel: 'Khác:',
    links: ['Mua / bán vật nuôi', 'Hỏi đáp', 'Nhóm theo khu vực']
  },
  petshop: {
    type: 'cols',
    cols: [
      { title: 'Thức ăn', links: ['Hạt cho chó', 'Hạt cho mèo', 'Pate & thức ăn ướt', 'Bánh thưởng', 'Thức ăn cho vật nuôi khác'] },
      { title: 'Vệ sinh & chăm sóc', links: ['Cát vệ sinh', 'Khay vệ sinh', 'Khử mùi', 'Lược chải lông', 'Chăm sóc răng miệng'] },
      { title: 'Phụ kiện', links: ['Vòng cổ, dây dắt', 'Balo vận chuyển', 'Chuồng, nệm', 'Đồ chơi', 'Thẻ đeo QR PetID'] },
      { title: 'Sức khỏe', links: ['Vitamin & bổ sung', 'Tẩy giun', 'Phòng ve rận', 'Dụng cụ sơ cứu'] }
    ],
    promo: {
      title: 'Không lo hết thức ăn',
      desc: 'MyPet nhắc bạn mua lại trước khi bao thức ăn của bé sắp hết.',
      cta: 'Bật nhắc mua lại'
    }
  }
};

/* ---------- Cơ sở thú y ----------
   Tên, địa chỉ, số điện thoại lấy từ trang chủ mypet.com.vn.
   Các trường null là dữ liệu CHƯA CÓ — cần MyPet bổ sung và xác minh. */
const CLINICS = [
  {
    name: 'Bệnh viện thú y PetHealth Cầu Giấy',
    address: '455 Nguyễn Khang, Yên Hoà, Cầu Giấy, Hà Nội',
    district: 'Cầu Giấy',
    phone: '0975639882',
    services: ['Khám chữa bệnh'],
    species: null, rating: null, distanceKm: null, hours: null,
    openNow: null, emergency247: null, inpatient: null
  },
  {
    name: 'Bệnh viện thú y PetHealth Long Biên',
    address: '443 Nguyễn Văn Cừ, Ngọc Lâm, Long Biên, Hà Nội',
    district: 'Long Biên',
    phone: '0933428882',
    services: ['Khám chữa bệnh'],
    species: null, rating: null, distanceKm: null, hours: null,
    openNow: null, emergency247: null, inpatient: null
  },
  {
    name: 'Bệnh viện thú y PetHealth Bắc Từ Liêm',
    address: '286 Trần Cung, Cổ Nhuế, Bắc Từ Liêm, Hà Nội',
    district: 'Bắc Từ Liêm',
    phone: '0986947882',
    services: ['Khám chữa bệnh'],
    species: null, rating: null, distanceKm: null, hours: null,
    openNow: null, emergency247: null, inpatient: null
  },
  {
    name: 'Bệnh viện thú y PetHealth Mỹ Đình',
    address: '87 ngõ 59 Dương Khuê, Từ Liêm, Hà Nội',
    district: 'Từ Liêm',
    phone: '0936005882',
    services: ['Khám chữa bệnh'],
    species: null, rating: null, distanceKm: null, hours: null,
    openNow: null, emergency247: null, inpatient: null
  }
];

const FILTER_OPTIONS = {
  services: ['Khám chữa bệnh', 'Tiêm phòng', 'Phẫu thuật', 'Xét nghiệm, chẩn đoán', 'Pet hotel', 'Spa / Grooming'],
  species: ['Chó', 'Mèo', 'Chim', 'Bò sát', 'Thú nhỏ']
};

/* ---------- Thú cưng thất lạc (chưa có dữ liệu thật) ---------- */
const LOST_PETS = [
  { name: null, kind: null, place: null, time: null },
  { name: null, kind: null, place: null, time: null },
  { name: null, kind: null, place: null, time: null }
];

/* ---------- Bài viết (lấy từ trang chủ mypet.com.vn) ---------- */
const POSTS = [
  { tag: 'Chó & mèo', title: 'Chải lông cho chó mèo: xây dựng thói quen dễ chịu', desc: 'Bắt đầu nhẹ nhàng, chọn dụng cụ phù hợp và chia buổi chải ngắn.' },
  { tag: 'Chó', title: 'Đón chó con về nhà: chuẩn bị gì trong tuần đầu?', desc: 'Góc nghỉ riêng, đồ dùng cơ bản và lịch sinh hoạt cho tuần đầu.' },
  { tag: 'Chó & mèo', title: 'Góc ngủ an toàn và thoải mái cho thú cưng', desc: 'Vị trí yên tĩnh, bề mặt dễ vệ sinh và kích thước vừa với cơ thể.' },
  { tag: 'Mèo', title: 'Mèo mới về nhà: giúp bé làm quen nhẹ nhàng', desc: 'Một căn phòng yên tĩnh và quyền tự khám phá là điểm khởi đầu tốt.' }
];
