/* Sample shop data. MyPet is the only seller. price / was are SAMPLE prices in VND and every page that shows them says "Giá mẫu". rate, reviews, soldN are sample numbers; sold = flash sale bar %. need: special needs filter. No real brands yet, so none are shown. img: illustrative Unsplash photos (README › Photo credits), not product photos.
   CAT_SHOP below holds REAL MyPet products copied from mypet.com.vn/petshop. options: choices with the same price; the cart stores the exact value text.
   BACKEND: docs/api.md#shop-orders-and-payments */

// kind: 'dog' | 'cat' | 'all' · fit: matches Milo (all fit UI hides when Milo is deleted)
const PRODUCTS = [
  { id: 1, name: 'Hạt khô cho chó trưởng thành vị gà, túi 2 kg', bg: '#F4E9D8', img: 'assets/images/shop/sp-1.jpg', price: 285000, was: 320000, sale: true, freeship: true, fit: true, kind: 'dog', sold: 72, rate: 4.8, reviews: 326, soldN: 1240 },
  { id: 2, name: 'Pate cho mèo vị cá ngừ, hộp 85 g', bg: '#E6EEF8', img: 'assets/images/shop/sp-2.jpg', price: 22000, was: 25000, sale: true, freeship: true, kind: 'cat', sold: 45, rate: 4.9, reviews: 512, soldN: 3870 },
  { id: 3, name: 'Cát đậu nành cho mèo, khử mùi, túi 6 L', bg: '#EEF3E6', img: 'assets/images/shop/sp-3.jpg', price: 135000, kind: 'cat', sold: 88, rate: 4.7, reviews: 214, soldN: 960 },
  { id: 4, name: 'Vòng cổ phản quang có khắc tên', bg: '#FBE7E1', img: 'assets/images/shop/sp-4.jpg', price: 120000, was: 150000, sale: true, fit: true, kind: 'dog', sold: 30, options: [{ label: 'Cỡ', values: ['S (cổ 20–30 cm)', 'M (cổ 30–40 cm)', 'L (cổ 40–50 cm)'] }], rate: 4.6, reviews: 88, soldN: 410 },
  { id: 5, name: 'Thẻ đeo QR PetID chống nước', bg: '#DFF2E8', img: 'assets/images/shop/sp-5.jpg', price: 99000, freeship: true, fit: true, kind: 'all', sold: 64, rate: 4.9, reviews: 301, soldN: 1520 },
  { id: 6, name: 'Bánh thưởng sạch răng cho chó cỡ vừa', bg: '#F6EFD9', img: 'assets/images/shop/sp-6.jpg', price: 89000, was: 105000, sale: true, fit: true, kind: 'dog', sold: 52, rate: 4.7, reviews: 143, soldN: 780 },
  { id: 7, name: 'Nệm tròn lông mềm cho chó mèo', bg: '#EDE6F5', img: 'assets/images/shop/sp-7.jpg', price: 260000, freeship: true, kind: 'all', sold: 20, options: [{ label: 'Đường kính', values: ['50 cm', '70 cm'] }], rate: 4.8, reviews: 97, soldN: 350 },
  { id: 8, name: 'Lược chải lông rụng cho chó lông dài', bg: '#E3F0F1', img: 'assets/images/shop/sp-8.jpg', price: 95000, fit: true, kind: 'dog', sold: 40, rate: 4.5, reviews: 64, soldN: 290 },
  { id: 9, name: 'Balo vận chuyển có cửa sổ trong suốt', bg: '#F2E8E3', img: 'assets/images/shop/sp-9.jpg', price: 390000, was: 450000, sale: true, kind: 'cat', sold: 35, rate: 4.6, reviews: 72, soldN: 230 },
  { id: 10, name: 'Đồ chơi cần câu lông vũ cho mèo', bg: '#FFF3D6', img: 'assets/images/shop/sp-10.jpg', price: 45000, freeship: true, kind: 'cat', sold: 60, rate: 4.8, reviews: 189, soldN: 1110 },
  { id: 11, name: 'Sữa tắm dịu nhẹ cho chó da nhạy cảm', bg: '#E5F0FB', img: 'assets/images/shop/sp-11.jpg', price: 155000, kind: 'dog', sold: 25, rate: 4.4, reviews: 51, soldN: 180 },
  { id: 12, name: 'Bát ăn chậm chống nghẹn', bg: '#EAF5E4', img: 'assets/images/shop/sp-12.jpg', price: 79000, was: 99000, sale: true, fit: true, kind: 'all', sold: 47, rate: 4.7, reviews: 120, soldN: 640 }
];

// Sample products for petshop-list.html?species=dog (dogs only so far). cat = SHOP_CATEGORIES id.
const DOG_FOOD = [
  { id: 21, name: 'Hạt khô cho chó trưởng thành vị gà, túi 2 kg', bg: '#F4E9D8', img: 'assets/images/shop/sp-1.jpg', price: 285000, was: 320000, sale: true, freeship: true, fit: true, age: 'Chó trưởng thành', size: 'Giống lớn', cat: 'dry-food', rate: 4.8, reviews: 326, soldN: 1240 },
  { id: 22, name: 'Hạt khô cho chó trưởng thành vị bò, túi 8 kg', bg: '#F6EFD9', img: 'assets/images/shop/sp-22.jpg', price: 890000, fit: true, age: 'Chó trưởng thành', size: 'Giống lớn', cat: 'dry-food', rate: 4.7, reviews: 118, soldN: 420 },
  { id: 23, name: 'Hạt cho chó con giống lớn, túi 3 kg', bg: '#EEF3E6', img: 'assets/images/shop/sp-23.jpg', price: 395000, freeship: true, age: 'Chó con', size: 'Giống lớn', cat: 'dry-food', rate: 4.8, reviews: 156, soldN: 610 },
  { id: 24, name: 'Pate cho chó vị gà rau củ, lon 400 g', bg: '#E6EEF8', img: 'assets/images/shop/sp-24.jpg', price: 55000, was: 65000, sale: true, age: 'Chó trưởng thành', size: 'Giống vừa', cat: 'wet-food', rate: 4.6, reviews: 94, soldN: 530 },
  { id: 25, name: 'Hạt cho chó lớn tuổi, ít béo, túi 2 kg', bg: '#EDE6F5', img: 'assets/images/shop/sp-25.jpg', price: 310000, age: 'Chó lớn tuổi', size: 'Giống vừa', cat: 'dry-food', need: 'Tiêu hóa', rate: 4.5, reviews: 47, soldN: 160 },
  { id: 26, name: 'Hạt khô cho chó da nhạy cảm vị cá hồi', bg: '#E3F0F1', img: 'assets/images/shop/sp-26.jpg', price: 345000, was: 399000, sale: true, fit: true, freeship: true, age: 'Chó trưởng thành', size: 'Giống lớn', cat: 'dry-food', need: 'Da, lông nhạy cảm', rate: 4.9, reviews: 203, soldN: 870 },
  { id: 27, name: 'Súp thưởng cho chó vị gà, gói 4 thanh', bg: '#FFF3D6', img: 'assets/images/shop/sp-27.jpg', price: 35000, age: 'Chó trưởng thành', size: 'Giống nhỏ', cat: 'treats', rate: 4.7, reviews: 260, soldN: 1980 },
  { id: 28, name: 'Hạt cho chó giống nhỏ vị cừu, túi 1,5 kg', bg: '#FBE7E1', img: 'assets/images/shop/sp-28.jpg', price: 240000, age: 'Chó trưởng thành', size: 'Giống nhỏ', cat: 'dry-food', rate: 4.6, reviews: 71, soldN: 300 },
  { id: 29, name: 'Thức ăn ướt cho chó trưởng thành, khay 100 g', bg: '#EAF5E4', img: 'assets/images/shop/sp-29.jpg', price: 28000, fit: true, age: 'Chó trưởng thành', size: 'Giống lớn', cat: 'wet-food', rate: 4.3, reviews: 39, soldN: 220 },
  { id: 30, name: 'Hạt hữu cơ cho chó, túi 2 kg', bg: '#F2E8E3', img: 'assets/images/shop/sp-30.jpg', price: 420000, was: 480000, sale: true, age: 'Chó con', size: 'Giống nhỏ', cat: 'dry-food', rate: 4.8, reviews: 65, soldN: 190 },
  { id: 31, name: 'Hạt cho chó con giống nhỏ, túi 1 kg', bg: '#F4E9D8', img: 'assets/images/shop/sp-31.jpg', price: 150000, freeship: true, age: 'Chó con', size: 'Giống nhỏ', cat: 'dry-food', rate: 4.7, reviews: 112, soldN: 450 },
  { id: 32, name: 'Hạt kiểm soát cân nặng cho chó, túi 2 kg', bg: '#E5F0FB', img: 'assets/images/shop/sp-32.jpg', price: 330000, age: 'Chó lớn tuổi', size: 'Giống lớn', cat: 'dry-food', need: 'Kiểm soát cân nặng', rate: 3.9, reviews: 28, soldN: 95 }
];

// REAL products on mypet.com.vn/petshop (supplier PetBite, cat items), copied 2026-12-29. Used by
// the cat list and the "Mèo" tab on the shop home. real: true, so no "Giá mẫu" label. The source
// says "Chưa có đánh giá", so there is no rate / reviews / soldN and the card shows the supplier
// instead. The source lists them as unavailable; the demo still lets you add them to the cart.
// sku, desc, specs copied from the detail page (src); images in assets/images/shop/pb-*.webp.
const CAT_SHOP = [
  { id: 41, real: true, brand: 'PetBite', name: 'Bát ăn kết hợp bình nước cho mèo Pet Bite 2 trong 1 tiện lợi', bg: '#E6EEF8', img: 'assets/images/shop/pb-bowl.webp',
    price: 69960, was: 159000, sale: true, kind: 'cat', cat: 'bowls', sku: 'BAKHBN-2IN1',
    desc: 'Bát ăn và bình cấp nước tích hợp trong cùng một đế. Bình trong suốt giúp quan sát mực nước còn lại.',
    specs: [['Chất liệu bát', 'Inox 304 theo thông tin nhà cung cấp'], ['Cấu tạo', 'Một bát ăn và một bình nước tự cấp vào khay uống.'],
      ['Cách dùng', 'Đặt trên mặt phẳng, đổ nước sạch vào bình, lắp bình và kiểm tra nước chảy xuống khay.'], ['Vệ sinh', 'Thay nước và rửa bát, khay thường xuyên.']],
    src: 'https://mypet.com.vn/petshop/san-pham/bat-an-ket-hop-binh-nuoc-cho-meo-pet-bite' },
  { id: 42, real: true, brand: 'PetBite', name: 'Cát than hoạt tính', bg: '#EEF3E6', img: 'assets/images/shop/pb-charcoal-litter.webp',
    price: 100000, was: 179999, sale: true, kind: 'cat', cat: 'litter', sku: 'CTHT',
    desc: 'Cát vệ sinh mèo từ bentonite kết hợp than hoạt tính. Hạt tạo cụm khi gặp ẩm; than hoạt tính được bổ sung để hỗ trợ kiểm soát mùi.',
    specs: [['Dung tích', '9 lít'], ['Thành phần', 'Bentonite, than hoạt tính, khoáng chất và thành phần hỗ trợ khử mùi.'],
      ['Công dụng', 'Dùng cho khay vệ sinh; hấp thụ ẩm và tạo cụm để dễ xúc dọn.']],
    src: 'https://mypet.com.vn/petshop/san-pham/cat-than-hoat-tinh' },
  { id: 43, real: true, brand: 'PetBite', name: 'Cát đất sét', bg: '#F4E9D8', img: 'assets/images/shop/pb-clay-litter.webp',
    price: 96000, was: 169000, sale: true, kind: 'cat', cat: 'litter', sku: 'BTN9L',
    desc: 'Cát vệ sinh cho mèo từ khoáng bentonite tự nhiên. Hạt hút ẩm, gom thành cụm chắc để dễ xúc bỏ.',
    specs: [['Dung tích', '9 lít'], ['Thành phần', 'Bentonite, khoáng chất tự nhiên và thành phần hỗ trợ khử mùi.'],
      ['Đặc điểm', 'Ít bụi theo công bố của PetBite; dùng cho khay vệ sinh mèo.']],
    src: 'https://mypet.com.vn/petshop/san-pham/cat-dat-set-von-cuc-nhanh-khu-mui-hieu-qua' },
  { id: 44, real: true, brand: 'PetBite', name: 'Cát đậu nành hương sữa', bg: '#F6EFD9', img: 'assets/images/shop/pb-soy-litter-milk.webp',
    price: 125000, was: 192500, sale: true, kind: 'cat', cat: 'litter', sku: 'CDN-HS',
    desc: 'Cát đậu nành cho khay vệ sinh mèo, phiên bản hương sữa. Kết cấu hạt giúp gom cát ẩm thành cụm khi dọn.',
    specs: [['Dung tích', '6 lít theo thông tin nhà cung cấp'], ['Hương', 'Sữa'],
      ['Thành phần', 'Sợi từ đậu nành, tinh bột ngô và nguyên liệu nguồn gốc tự nhiên.'], ['Đối tượng', 'Dùng cho khay vệ sinh mèo']],
    src: 'https://mypet.com.vn/petshop/san-pham/cat-dau-nanh-huong-sua' },
  { id: 45, real: true, brand: 'PetBite', name: 'Cát đậu nành hương trà xanh', bg: '#EAF5E4', img: 'assets/images/shop/pb-soy-litter-green-tea.webp',
    price: 125000, was: 192500, sale: true, kind: 'cat', cat: 'litter', sku: 'CDN-TS',
    desc: 'Cát đậu nành cho khay vệ sinh mèo, phiên bản hương trà xanh. Hạt hút ẩm và kết thành cụm để dễ dọn.',
    specs: [['Dung tích', '6 lít theo thông tin nhà cung cấp'], ['Hương', 'Trà xanh'],
      ['Thành phần', 'Sợi từ đậu nành, tinh bột ngô và nguyên liệu nguồn gốc tự nhiên.'], ['Đối tượng', 'Dùng cho khay vệ sinh mèo']],
    src: 'https://mypet.com.vn/petshop/san-pham/cat-dau-nanh-huong-tra-xanh' },
  { id: 46, real: true, brand: 'PetBite', name: 'Hạt SP1 - Siêu mix topping', bg: '#FBE7E1', img: 'assets/images/shop/pb-dry-food-sp1.webp',
    price: 132000, was: 175000, sale: true, kind: 'cat', cat: 'dry-food', sku: 'SP1-SM',
    desc: 'Dòng SP1 dạng hạt khô phối vị bò và gà, có bổ sung nguồn dầu cá. Hàm lượng protein thô công bố là 28%.',
    specs: [['Đạm thô', '28%'], ['Dạng', 'Hạt khô phối vị'],
      ['Thành phần', 'Gà (25%), bò (20%), dầu cá, mỡ gà, men bia, tim gà, trứng, linh lăng, rong biển, bông cải xanh, omega‑3, bồ công anh, yucca, nam việt quất, táo và inulin.']],
    src: 'https://mypet.com.vn/petshop/san-pham/hat-cho-meo-sp1-sieu-mix-topping' },
  { id: 47, real: true, brand: 'PetBite', name: 'SP2 - Hạt mix ruốc chim câu', bg: '#EDE6F5', img: 'assets/images/shop/pb-dry-food-sp2.webp',
    price: 140000, was: 189000, sale: true, kind: 'cat', cat: 'dry-food', sku: 'SP2-MCC',
    desc: 'Thức ăn hạt khô dành cho mèo, phối ruốc gà và chim câu. PetBite công bố hàm lượng protein thô 30%.',
    specs: [['Dòng sản phẩm', 'SP2'], ['Dạng sản phẩm', 'Hạt khô'], ['Protein thô', '30%'], ['Đối tượng', 'Mèo ở các giai đoạn phát triển, theo thông tin nhà cung cấp'],
      ['Thành phần', 'Thịt gà (30%), cá (20%), chim câu (10%), mỡ gà, sữa dê, củ dền, dầu cá, protein huyết thanh, cà chua, việt quất, rau chân vịt, tảo xoắn, yucca, men bia, omega‑3, mã đề và kỷ tử đen.']],
    src: 'https://mypet.com.vn/petshop/san-pham/hat-sp2-dinh-duong-mix-ruoc-chim-cau' },
  { id: 48, real: true, brand: 'PetBite', name: 'SP3 - Hạt đơn 30% protein', bg: '#E3F0F1', img: 'assets/images/shop/pb-dry-food-sp3.webp',
    price: 129000, was: 169000, sale: true, kind: 'cat', cat: 'dry-food', sku: 'SP3-HD',
    desc: 'Dòng SP3 hạt khô đơn cho mèo, với hàm lượng đạm thô PetBite công bố tới 30%.',
    specs: [['Đạm thô', 'Tới 30%'], ['Dạng', 'Hạt đơn, khô'],
      ['Thành phần', 'Gà (30%), cá (20%), bồ câu (10%), mỡ gà, sữa dê, củ dền, dầu cá, protein huyết thanh, cà chua, việt quất, rau chân vịt, tảo xoắn, yucca, men bia, omega‑3, mã đề và kỷ tử đen.']],
    src: 'https://mypet.com.vn/petshop/san-pham/hat-cho-meo-sp3-pet-bite' },
  { id: 49, real: true, brand: 'PetBite', name: 'Combo ăn ngon sống khỏe cho Boss', bg: '#FFF3D6', img: 'assets/images/shop/pb-combo.webp',
    price: 339999, was: 439999, sale: true, kind: 'cat', sku: 'CB-ANSK',
    desc: 'Combo dành cho mèo gồm các nhóm đồ ăn, cát vệ sinh và phụ kiện chăm sóc hằng ngày.',
    specs: [['Thức ăn', 'Danh mục giới thiệu ba dòng hạt SP1, SP2 và SP3.'], ['Nhóm cát', 'Cát đậu nành, bentonite hoặc than hoạt tính được giới thiệu trên trang nguồn.'],
      ['Nhóm phụ kiện', 'Bát ăn, bình nước và các vật dụng chăm sóc.'], ['Quy cách', 'Trang nguồn không nêu số lượng từng món trong combo.']],
    src: 'https://mypet.com.vn/petshop/san-pham/combo-an-ngon-song-khoe-danh-cho-boss' }
];

const SHOP_BANNERS = [
  { bg: '#0E2E5C', eyebrow: 'MÙA LẠNH', title: 'Ấm áp cho bé suốt mùa đông', desc: 'Nệm, chăn và áo giữ ấm cho chó mèo.', cta: 'Mua ngay', img: 'assets/images/shop/sp-7.jpg' },
  { bg: '#05603C', eyebrow: 'PETID', title: 'Thẻ đeo QR PetID – đeo là yên tâm', desc: 'Người nhặt được quét mã là liên hệ được với bạn.', cta: 'Xem thẻ PetID', img: 'assets/images/shop/sp-5.jpg' },
  { bg: '#9A3412', eyebrow: 'NHẮC MUA LẠI', title: 'Không bao giờ hết thức ăn giữa chừng', desc: 'MyPet nhắc bạn đặt lại trước khi bao hạt sắp hết.', cta: 'Bật nhắc mua lại', img: 'assets/images/shop/sp-1.jpg' }
];

// Categories on each species page (petshop-list.html?species=…), filtering by ?category=.
// pets: species that have it, missing = all. SAMPLE: MyPet decides the real list.
const SHOP_CATEGORIES = [
  { id: 'dry-food', label: 'Thức ăn hạt', bg: '#F4E9D8' },
  { id: 'wet-food', label: 'Pate & thức ăn ướt', bg: '#E6EEF8', pets: ['dog', 'cat'] },
  { id: 'treats', label: 'Bánh thưởng', bg: '#F6EFD9', pets: ['dog', 'cat', 'small-pet'] },
  { id: 'litter', label: 'Cát vệ sinh', bg: '#EEF3E6', pets: ['cat', 'small-pet'] },
  { id: 'bowls', label: 'Bát ăn & bình nước', bg: '#E6EEF8', pets: ['dog', 'cat', 'small-pet'] },
  { id: 'collars', label: 'Vòng cổ & dây dắt', bg: '#FBE7E1', pets: ['dog', 'cat'] },
  { id: 'beds', label: 'Chuồng & nệm', bg: '#EDE6F5', pets: ['dog', 'cat', 'bird', 'reptile', 'small-pet'] },
  { id: 'toys', label: 'Đồ chơi', bg: '#FFF3D6', pets: ['dog', 'cat', 'bird', 'small-pet'] },
  { id: 'grooming-care', label: 'Sữa tắm & chải lông', bg: '#E5F0FB', pets: ['dog', 'cat', 'small-pet'] },
  { id: 'vitamin', label: 'Vitamin & bổ sung', bg: '#EAF5E4' },
  { id: 'carriers', label: 'Balo vận chuyển', bg: '#F2E8E3', pets: ['dog', 'cat', 'small-pet'] }
];

// Shop pet rail → petshop-list.html?species=<id>. img null shows bg + "Ảnh …".
const SHOP_PETS = [
  { id: 'dog', label: 'Chó', bg: '#F4E9D8', img: 'assets/images/pets/dog-corgi.jpg' },
  { id: 'cat', label: 'Mèo', bg: '#E6EEF8', img: 'assets/images/pets/cat-orange.jpg' },
  { id: 'bird', label: 'Chim', bg: '#FFF3D6', img: 'assets/images/pets/parrot.jpg' },
  { id: 'reptile', label: 'Bò sát', bg: '#EAF5E4', img: 'assets/images/shop/reptile.jpg' },
  { id: 'small-pet', label: 'Thú nhỏ', bg: '#FBE7E1', img: 'assets/images/pets/hamster.jpg' },
  { id: 'fish', label: 'Cá cảnh', bg: '#E3F0F1', img: 'assets/images/shop/fish.jpg' }
];

// { name, note }. Empty = no real brands yet, so the section is hidden.
const SHOP_BRANDS = [];

const LIST_FILTERS = [
  // pets: only on these species pages (no age / size / need data for cats yet). Missing = all.
  { title: 'Độ tuổi', key: 'age', open: true, pets: ['dog'], items: ['Chó con', 'Chó trưởng thành', 'Chó lớn tuổi'] },
  { title: 'Kích cỡ giống', key: 'size', open: true, pets: ['dog'], items: ['Giống nhỏ', 'Giống vừa', 'Giống lớn'] },
  { title: 'Nhu cầu đặc biệt', key: 'need', pets: ['dog'], items: ['Da, lông nhạy cảm', 'Kiểm soát cân nặng', 'Tiêu hóa'] },

  { title: 'Ưu đãi', key: 'deal', items: ['Freeship', 'Đang giảm giá', 'Từ 4★ trở lên'] }
];

/* Prices, shipping, product lookup (cards, detail, cart, checkout, orders) */
const shopProduct = (id) => PRODUCTS.find((p) => p.id === id) || DOG_FOOD.find((p) => p.id === id) || CAT_SHOP.find((p) => p.id === id) || null;
const salePct = (p) => (p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : 0);
// SAMPLE shipping: 30.000đ, free from 300.000đ or when every item ships free. BACKEND: real fee by address.
const SHOP_SHIPPING = { fee: 30000, freeFrom: 300000 };
// [{ price, qty, freeship }] → { count, subtotal, ship, total }
function shopTotals(lines) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const free = !lines.length || subtotal >= SHOP_SHIPPING.freeFrom || lines.every((l) => l.freeship);
  const ship = free ? 0 : SHOP_SHIPPING.fee;
  return { count: lines.reduce((s, l) => s + l.qty, 0), subtotal, ship, total: subtotal + ship };
}
// Valid only with exactly one listed value per option group, else null
function shopOpts(p, opts) {
  const groups = p.options || [];
  const o = opts && typeof opts === 'object' ? opts : {};
  if (Object.keys(o).length !== groups.length) return null;
  return groups.every((g) => g.values.includes(o[g.label])) ? Object.fromEntries(groups.map((g) => [g.label, o[g.label]])) : null;
}
// <img> filling a .ph placeholder (.ph-img in style.css); '' without a photo
const shopImg = (p) => (p && p.img ? `<img class="ph-img" src="${p.img}" alt="" loading="lazy" decoding="async">` : '');
const optsText = (opts) => Object.entries(opts || {}).map(([k, v]) => `${k}: ${v}`).join(' · ');
// 980 → "980", 1240 → "1,2k"
const soldText = (n) => (n >= 1000 ? `${(Math.round(n / 100) / 10).toLocaleString('vi-VN')}k` : String(n));
