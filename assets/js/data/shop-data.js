/* =========================================================
   DỮ LIỆU MẪU – PETSHOP
   MyPet là bên bán duy nhất (không có gian hàng của shop khác).
   price / was (giá gốc khi đang giảm) là GIÁ MẪU, đơn vị đồng: trang nào hiện giá cũng ghi nhãn "Giá mẫu".
   rate (điểm ★), reviews (số đánh giá), soldN (số đã bán) là SỐ MẪU cho bản trình diễn. sold = % thanh "đã bán" của Flash sale.
   need: nhu cầu đặc biệt (bộ lọc ở trang danh sách). Chưa có thương hiệu thật → không hiện thương hiệu.
   img: ảnh MINH HỌA (Unsplash, nguồn ở README › Photo credits), không phải ảnh sản phẩm thật. Không có img → ô màu bg + chữ.
   Riêng CAT_SHOP (bên dưới) là sản phẩm THẬT của MyPet Petshop: tên, giá, ảnh, mô tả chép từ mypet.com.vn/petshop.
   options: phân loại phải chọn khi mua (VD cỡ vòng cổ), cùng một giá. Giỏ hàng lưu lựa chọn theo đúng chữ ở values.
   Khi có backend: thay bằng fetch('/api/products').
   ========================================================= */

// kind: 'cho' | 'meo' | 'all'   ·   fit: hợp với hồ sơ thú cưng đang chọn (Milo; Milo đã xóa hồ sơ thì petshop.js ẩn hết)
const PRODUCTS = [
  { id: 1, name: 'Hạt khô cho chó trưởng thành vị gà, túi 2 kg', bg: '#F4E9D8', img: 'assets/images/shop/sp-1.jpg', price: 285000, was: 320000, sale: true, freeship: true, fit: true, kind: 'cho', sold: 72, rate: 4.8, reviews: 326, soldN: 1240 },
  { id: 2, name: 'Pate cho mèo vị cá ngừ, hộp 85 g', bg: '#E6EEF8', img: 'assets/images/shop/sp-2.jpg', price: 22000, was: 25000, sale: true, freeship: true, kind: 'meo', sold: 45, rate: 4.9, reviews: 512, soldN: 3870 },
  { id: 3, name: 'Cát đậu nành cho mèo, khử mùi, túi 6 L', bg: '#EEF3E6', img: 'assets/images/shop/sp-3.jpg', price: 135000, kind: 'meo', sold: 88, rate: 4.7, reviews: 214, soldN: 960 },
  { id: 4, name: 'Vòng cổ phản quang có khắc tên', bg: '#FBE7E1', img: 'assets/images/shop/sp-4.jpg', price: 120000, was: 150000, sale: true, fit: true, kind: 'cho', sold: 30, options: [{ label: 'Cỡ', values: ['S (cổ 20–30 cm)', 'M (cổ 30–40 cm)', 'L (cổ 40–50 cm)'] }], rate: 4.6, reviews: 88, soldN: 410 },
  { id: 5, name: 'Thẻ đeo QR PetID chống nước', bg: '#DFF2E8', img: 'assets/images/shop/sp-5.jpg', price: 99000, freeship: true, fit: true, kind: 'all', sold: 64, rate: 4.9, reviews: 301, soldN: 1520 },
  { id: 6, name: 'Bánh thưởng sạch răng cho chó cỡ vừa', bg: '#F6EFD9', img: 'assets/images/shop/sp-6.jpg', price: 89000, was: 105000, sale: true, fit: true, kind: 'cho', sold: 52, rate: 4.7, reviews: 143, soldN: 780 },
  { id: 7, name: 'Nệm tròn lông mềm cho chó mèo', bg: '#EDE6F5', img: 'assets/images/shop/sp-7.jpg', price: 260000, freeship: true, kind: 'all', sold: 20, options: [{ label: 'Đường kính', values: ['50 cm', '70 cm'] }], rate: 4.8, reviews: 97, soldN: 350 },
  { id: 8, name: 'Lược chải lông rụng cho chó lông dài', bg: '#E3F0F1', img: 'assets/images/shop/sp-8.jpg', price: 95000, fit: true, kind: 'cho', sold: 40, rate: 4.5, reviews: 64, soldN: 290 },
  { id: 9, name: 'Balo vận chuyển có cửa sổ trong suốt', bg: '#F2E8E3', img: 'assets/images/shop/sp-9.jpg', price: 390000, was: 450000, sale: true, kind: 'meo', sold: 35, rate: 4.6, reviews: 72, soldN: 230 },
  { id: 10, name: 'Đồ chơi cần câu lông vũ cho mèo', bg: '#FFF3D6', img: 'assets/images/shop/sp-10.jpg', price: 45000, freeship: true, kind: 'meo', sold: 60, rate: 4.8, reviews: 189, soldN: 1110 },
  { id: 11, name: 'Sữa tắm dịu nhẹ cho chó da nhạy cảm', bg: '#E5F0FB', img: 'assets/images/shop/sp-11.jpg', price: 155000, kind: 'cho', sold: 25, rate: 4.4, reviews: 51, soldN: 180 },
  { id: 12, name: 'Bát ăn chậm chống nghẹn', bg: '#EAF5E4', img: 'assets/images/shop/sp-12.jpg', price: 79000, was: 99000, sale: true, fit: true, kind: 'all', sold: 47, rate: 4.7, reviews: 120, soldN: 640 }
];

// Sản phẩm mẫu của trang danh sách (petshop-list.html?loai=cho). Bản demo mới có sản phẩm mẫu cho Chó.
// cat: id danh mục trong SHOP_CATEGORIES (bấm danh mục trên thanh Danh mục → lọc theo cat)
const DOG_FOOD = [
  { id: 21, name: 'Hạt khô cho chó trưởng thành vị gà, túi 2 kg', bg: '#F4E9D8', img: 'assets/images/shop/sp-1.jpg', price: 285000, was: 320000, sale: true, freeship: true, fit: true, age: 'Chó trưởng thành', size: 'Giống lớn', cat: 'hat', rate: 4.8, reviews: 326, soldN: 1240 },
  { id: 22, name: 'Hạt khô cho chó trưởng thành vị bò, túi 8 kg', bg: '#F6EFD9', img: 'assets/images/shop/sp-22.jpg', price: 890000, fit: true, age: 'Chó trưởng thành', size: 'Giống lớn', cat: 'hat', rate: 4.7, reviews: 118, soldN: 420 },
  { id: 23, name: 'Hạt cho chó con giống lớn, túi 3 kg', bg: '#EEF3E6', img: 'assets/images/shop/sp-23.jpg', price: 395000, freeship: true, age: 'Chó con', size: 'Giống lớn', cat: 'hat', rate: 4.8, reviews: 156, soldN: 610 },
  { id: 24, name: 'Pate cho chó vị gà rau củ, lon 400 g', bg: '#E6EEF8', img: 'assets/images/shop/sp-24.jpg', price: 55000, was: 65000, sale: true, age: 'Chó trưởng thành', size: 'Giống vừa', cat: 'pate', rate: 4.6, reviews: 94, soldN: 530 },
  { id: 25, name: 'Hạt cho chó lớn tuổi, ít béo, túi 2 kg', bg: '#EDE6F5', img: 'assets/images/shop/sp-25.jpg', price: 310000, age: 'Chó lớn tuổi', size: 'Giống vừa', cat: 'hat', need: 'Tiêu hóa', rate: 4.5, reviews: 47, soldN: 160 },
  { id: 26, name: 'Hạt khô cho chó da nhạy cảm vị cá hồi', bg: '#E3F0F1', img: 'assets/images/shop/sp-26.jpg', price: 345000, was: 399000, sale: true, fit: true, freeship: true, age: 'Chó trưởng thành', size: 'Giống lớn', cat: 'hat', need: 'Da, lông nhạy cảm', rate: 4.9, reviews: 203, soldN: 870 },
  { id: 27, name: 'Súp thưởng cho chó vị gà, gói 4 thanh', bg: '#FFF3D6', img: 'assets/images/shop/sp-27.jpg', price: 35000, age: 'Chó trưởng thành', size: 'Giống nhỏ', cat: 'banh-thuong', rate: 4.7, reviews: 260, soldN: 1980 },
  { id: 28, name: 'Hạt cho chó giống nhỏ vị cừu, túi 1,5 kg', bg: '#FBE7E1', img: 'assets/images/shop/sp-28.jpg', price: 240000, age: 'Chó trưởng thành', size: 'Giống nhỏ', cat: 'hat', rate: 4.6, reviews: 71, soldN: 300 },
  { id: 29, name: 'Thức ăn ướt cho chó trưởng thành, khay 100 g', bg: '#EAF5E4', img: 'assets/images/shop/sp-29.jpg', price: 28000, fit: true, age: 'Chó trưởng thành', size: 'Giống lớn', cat: 'pate', rate: 4.3, reviews: 39, soldN: 220 },
  { id: 30, name: 'Hạt hữu cơ cho chó, túi 2 kg', bg: '#F2E8E3', img: 'assets/images/shop/sp-30.jpg', price: 420000, was: 480000, sale: true, age: 'Chó con', size: 'Giống nhỏ', cat: 'hat', rate: 4.8, reviews: 65, soldN: 190 },
  { id: 31, name: 'Hạt cho chó con giống nhỏ, túi 1 kg', bg: '#F4E9D8', img: 'assets/images/shop/sp-31.jpg', price: 150000, freeship: true, age: 'Chó con', size: 'Giống nhỏ', cat: 'hat', rate: 4.7, reviews: 112, soldN: 450 },
  { id: 32, name: 'Hạt kiểm soát cân nặng cho chó, túi 2 kg', bg: '#E5F0FB', img: 'assets/images/shop/sp-32.jpg', price: 330000, age: 'Chó lớn tuổi', size: 'Giống lớn', cat: 'hat', need: 'Kiểm soát cân nặng', rate: 3.9, reviews: 28, soldN: 95 }
];

// Sản phẩm THẬT đang có trên mypet.com.vn/petshop (nhà cung cấp PetBite, đồ cho mèo), chép ngày 29/12/2026.
// Trang danh sách Mèo (petshop-list.html?loai=meo) và tab "Mèo" ở trang chủ Petshop dùng danh sách này.
// real: true → giá, ảnh, mô tả là thật: không gắn nhãn "Giá mẫu". Trang nguồn ghi "Chưa có đánh giá" → không có rate / reviews / soldN,
//   thẻ sản phẩm hiện tên nhà cung cấp thay cho sao và số đã bán. Trang nguồn đang ghi "Chưa khả dụng" (chưa bán);
//   bản demo vẫn cho thêm vào giỏ để thử luồng mua.
// sku, desc, specs [[nhãn, nội dung]]: chép nguyên từ trang chi tiết (src). Ảnh: assets/images/shop/pb-*.webp, tải từ trang nguồn.
// BACKEND: lấy từ /api/products như các sản phẩm khác.
const CAT_SHOP = [
  { id: 41, real: true, brand: 'PetBite', name: 'Bát ăn kết hợp bình nước cho mèo Pet Bite 2 trong 1 tiện lợi', bg: '#E6EEF8', img: 'assets/images/shop/pb-bat-an.webp',
    price: 69960, was: 159000, sale: true, kind: 'meo', cat: 'bat-an', sku: 'BAKHBN-2IN1',
    desc: 'Bát ăn và bình cấp nước tích hợp trong cùng một đế. Bình trong suốt giúp quan sát mực nước còn lại.',
    specs: [['Chất liệu bát', 'Inox 304 theo thông tin nhà cung cấp'], ['Cấu tạo', 'Một bát ăn và một bình nước tự cấp vào khay uống.'],
      ['Cách dùng', 'Đặt trên mặt phẳng, đổ nước sạch vào bình, lắp bình và kiểm tra nước chảy xuống khay.'], ['Vệ sinh', 'Thay nước và rửa bát, khay thường xuyên.']],
    src: 'https://mypet.com.vn/petshop/san-pham/bat-an-ket-hop-binh-nuoc-cho-meo-pet-bite' },
  { id: 42, real: true, brand: 'PetBite', name: 'Cát than hoạt tính', bg: '#EEF3E6', img: 'assets/images/shop/pb-cat-than.webp',
    price: 100000, was: 179999, sale: true, kind: 'meo', cat: 'cat-ve-sinh', sku: 'CTHT',
    desc: 'Cát vệ sinh mèo từ bentonite kết hợp than hoạt tính. Hạt tạo cụm khi gặp ẩm; than hoạt tính được bổ sung để hỗ trợ kiểm soát mùi.',
    specs: [['Dung tích', '9 lít'], ['Thành phần', 'Bentonite, than hoạt tính, khoáng chất và thành phần hỗ trợ khử mùi.'],
      ['Công dụng', 'Dùng cho khay vệ sinh; hấp thụ ẩm và tạo cụm để dễ xúc dọn.']],
    src: 'https://mypet.com.vn/petshop/san-pham/cat-than-hoat-tinh' },
  { id: 43, real: true, brand: 'PetBite', name: 'Cát đất sét', bg: '#F4E9D8', img: 'assets/images/shop/pb-cat-dat-set.webp',
    price: 96000, was: 169000, sale: true, kind: 'meo', cat: 'cat-ve-sinh', sku: 'BTN9L',
    desc: 'Cát vệ sinh cho mèo từ khoáng bentonite tự nhiên. Hạt hút ẩm, gom thành cụm chắc để dễ xúc bỏ.',
    specs: [['Dung tích', '9 lít'], ['Thành phần', 'Bentonite, khoáng chất tự nhiên và thành phần hỗ trợ khử mùi.'],
      ['Đặc điểm', 'Ít bụi theo công bố của PetBite; dùng cho khay vệ sinh mèo.']],
    src: 'https://mypet.com.vn/petshop/san-pham/cat-dat-set-von-cuc-nhanh-khu-mui-hieu-qua' },
  { id: 44, real: true, brand: 'PetBite', name: 'Cát đậu nành hương sữa', bg: '#F6EFD9', img: 'assets/images/shop/pb-cat-dau-nanh-sua.webp',
    price: 125000, was: 192500, sale: true, kind: 'meo', cat: 'cat-ve-sinh', sku: 'CDN-HS',
    desc: 'Cát đậu nành cho khay vệ sinh mèo, phiên bản hương sữa. Kết cấu hạt giúp gom cát ẩm thành cụm khi dọn.',
    specs: [['Dung tích', '6 lít theo thông tin nhà cung cấp'], ['Hương', 'Sữa'],
      ['Thành phần', 'Sợi từ đậu nành, tinh bột ngô và nguyên liệu nguồn gốc tự nhiên.'], ['Đối tượng', 'Dùng cho khay vệ sinh mèo']],
    src: 'https://mypet.com.vn/petshop/san-pham/cat-dau-nanh-huong-sua' },
  { id: 45, real: true, brand: 'PetBite', name: 'Cát đậu nành hương trà xanh', bg: '#EAF5E4', img: 'assets/images/shop/pb-cat-dau-nanh-tra-xanh.webp',
    price: 125000, was: 192500, sale: true, kind: 'meo', cat: 'cat-ve-sinh', sku: 'CDN-TS',
    desc: 'Cát đậu nành cho khay vệ sinh mèo, phiên bản hương trà xanh. Hạt hút ẩm và kết thành cụm để dễ dọn.',
    specs: [['Dung tích', '6 lít theo thông tin nhà cung cấp'], ['Hương', 'Trà xanh'],
      ['Thành phần', 'Sợi từ đậu nành, tinh bột ngô và nguyên liệu nguồn gốc tự nhiên.'], ['Đối tượng', 'Dùng cho khay vệ sinh mèo']],
    src: 'https://mypet.com.vn/petshop/san-pham/cat-dau-nanh-huong-tra-xanh' },
  { id: 46, real: true, brand: 'PetBite', name: 'Hạt SP1 - Siêu mix topping', bg: '#FBE7E1', img: 'assets/images/shop/pb-hat-sp1.webp',
    price: 132000, was: 175000, sale: true, kind: 'meo', cat: 'hat', sku: 'SP1-SM',
    desc: 'Dòng SP1 dạng hạt khô phối vị bò và gà, có bổ sung nguồn dầu cá. Hàm lượng protein thô công bố là 28%.',
    specs: [['Đạm thô', '28%'], ['Dạng', 'Hạt khô phối vị'],
      ['Thành phần', 'Gà (25%), bò (20%), dầu cá, mỡ gà, men bia, tim gà, trứng, linh lăng, rong biển, bông cải xanh, omega‑3, bồ công anh, yucca, nam việt quất, táo và inulin.']],
    src: 'https://mypet.com.vn/petshop/san-pham/hat-cho-meo-sp1-sieu-mix-topping' },
  { id: 47, real: true, brand: 'PetBite', name: 'SP2 - Hạt mix ruốc chim câu', bg: '#EDE6F5', img: 'assets/images/shop/pb-hat-sp2.webp',
    price: 140000, was: 189000, sale: true, kind: 'meo', cat: 'hat', sku: 'SP2-MCC',
    desc: 'Thức ăn hạt khô dành cho mèo, phối ruốc gà và chim câu. PetBite công bố hàm lượng protein thô 30%.',
    specs: [['Dòng sản phẩm', 'SP2'], ['Dạng sản phẩm', 'Hạt khô'], ['Protein thô', '30%'], ['Đối tượng', 'Mèo ở các giai đoạn phát triển, theo thông tin nhà cung cấp'],
      ['Thành phần', 'Thịt gà (30%), cá (20%), chim câu (10%), mỡ gà, sữa dê, củ dền, dầu cá, protein huyết thanh, cà chua, việt quất, rau chân vịt, tảo xoắn, yucca, men bia, omega‑3, mã đề và kỷ tử đen.']],
    src: 'https://mypet.com.vn/petshop/san-pham/hat-sp2-dinh-duong-mix-ruoc-chim-cau' },
  { id: 48, real: true, brand: 'PetBite', name: 'SP3 - Hạt đơn 30% protein', bg: '#E3F0F1', img: 'assets/images/shop/pb-hat-sp3.webp',
    price: 129000, was: 169000, sale: true, kind: 'meo', cat: 'hat', sku: 'SP3-HD',
    desc: 'Dòng SP3 hạt khô đơn cho mèo, với hàm lượng đạm thô PetBite công bố tới 30%.',
    specs: [['Đạm thô', 'Tới 30%'], ['Dạng', 'Hạt đơn, khô'],
      ['Thành phần', 'Gà (30%), cá (20%), bồ câu (10%), mỡ gà, sữa dê, củ dền, dầu cá, protein huyết thanh, cà chua, việt quất, rau chân vịt, tảo xoắn, yucca, men bia, omega‑3, mã đề và kỷ tử đen.']],
    src: 'https://mypet.com.vn/petshop/san-pham/hat-cho-meo-sp3-pet-bite' },
  { id: 49, real: true, brand: 'PetBite', name: 'Combo ăn ngon sống khỏe cho Boss', bg: '#FFF3D6', img: 'assets/images/shop/pb-combo.webp',
    price: 339999, was: 439999, sale: true, kind: 'meo', sku: 'CB-ANSK',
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

// Danh mục: không còn ở trang chủ Petshop; hiện trong trang của từng loài (petshop-list.html?loai=…)
// dạng thanh lối tắt có mũi tên kéo ra. Bấm 1 danh mục → lọc sản phẩm (?danh-muc=…).
// pets: loài có danh mục này; không ghi pets = mọi loài.
// BẢN MẪU – danh mục thật cho từng loài do MyPet chốt (VD cá cảnh còn bể, lọc nước…).
const SHOP_CATEGORIES = [
  { id: 'hat', label: 'Thức ăn hạt', bg: '#F4E9D8' },
  { id: 'pate', label: 'Pate & thức ăn ướt', bg: '#E6EEF8', pets: ['cho', 'meo'] },
  { id: 'banh-thuong', label: 'Bánh thưởng', bg: '#F6EFD9', pets: ['cho', 'meo', 'thu-nho'] },
  { id: 'cat-ve-sinh', label: 'Cát vệ sinh', bg: '#EEF3E6', pets: ['meo', 'thu-nho'] },
  { id: 'bat-an', label: 'Bát ăn & bình nước', bg: '#E6EEF8', pets: ['cho', 'meo', 'thu-nho'] },
  { id: 'vong-co', label: 'Vòng cổ & dây dắt', bg: '#FBE7E1', pets: ['cho', 'meo'] },
  { id: 'chuong-nem', label: 'Chuồng & nệm', bg: '#EDE6F5', pets: ['cho', 'meo', 'chim', 'bo-sat', 'thu-nho'] },
  { id: 'do-choi', label: 'Đồ chơi', bg: '#FFF3D6', pets: ['cho', 'meo', 'chim', 'thu-nho'] },
  { id: 'sua-tam', label: 'Sữa tắm & chải lông', bg: '#E5F0FB', pets: ['cho', 'meo', 'thu-nho'] },
  { id: 'vitamin', label: 'Vitamin & bổ sung', bg: '#EAF5E4' },
  { id: 'balo', label: 'Balo vận chuyển', bg: '#F2E8E3', pets: ['cho', 'meo', 'thu-nho'] }
];

// Mua theo thú cưng (trang chủ Petshop): hàng ô tròn ảnh to trượt ngang, giống "Khám phá theo loài" ở Kiến thức.
// Bấm 1 loài → petshop-list.html?loai=<id>.
// img: ảnh trong ô tròn. Đang null → nền màu (bg) + chữ "Ảnh …". Có ảnh thì chép vào assets/images/shop/
//      rồi ghi đường dẫn, VD img: 'assets/images/shop/cho.jpg' (ảnh vuông, nên từ 320 × 320 px trở lên).
const SHOP_PETS = [
  { id: 'cho', label: 'Chó', bg: '#F4E9D8', img: 'assets/images/pets/cho-corgi.jpg' },
  { id: 'meo', label: 'Mèo', bg: '#E6EEF8', img: 'assets/images/pets/meo-cam.jpg' },
  { id: 'chim', label: 'Chim', bg: '#FFF3D6', img: 'assets/images/pets/vet.jpg' },
  { id: 'bo-sat', label: 'Bò sát', bg: '#EAF5E4', img: 'assets/images/shop/bo-sat.jpg' },
  { id: 'thu-nho', label: 'Thú nhỏ', bg: '#FBE7E1', img: 'assets/images/pets/hamster.jpg' },
  { id: 'ca', label: 'Cá cảnh', bg: '#E3F0F1', img: 'assets/images/shop/ca-canh.jpg' }
];

// Thương hiệu nổi bật: { name, note }. Rỗng = chưa có thương hiệu thật → petshop.js ẩn cả mục
const SHOP_BRANDS = [];

const LIST_FILTERS = [
  // pets: nhóm chỉ hiện ở trang của các loài này (sản phẩm mèo chưa có dữ liệu tuổi / cỡ / nhu cầu). Không ghi = mọi loài
  { title: 'Độ tuổi', key: 'age', open: true, pets: ['cho'], items: ['Chó con', 'Chó trưởng thành', 'Chó lớn tuổi'] },
  { title: 'Kích cỡ giống', key: 'size', open: true, pets: ['cho'], items: ['Giống nhỏ', 'Giống vừa', 'Giống lớn'] },
  { title: 'Nhu cầu đặc biệt', key: 'need', pets: ['cho'], items: ['Da, lông nhạy cảm', 'Kiểm soát cân nặng', 'Tiêu hóa'] },

  { title: 'Ưu đãi', key: 'deal', items: ['Freeship', 'Đang giảm giá', 'Từ 4★ trở lên'] }
];

/* ---------- GIÁ, PHÍ GIAO, TÌM SẢN PHẨM (dùng chung: thẻ sản phẩm, trang chi tiết, giỏ hàng, thanh toán, đơn hàng) ---------- */
const shopProduct = (id) => PRODUCTS.find((p) => p.id === id) || DOG_FOOD.find((p) => p.id === id) || CAT_SHOP.find((p) => p.id === id) || null;
const salePct = (p) => (p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : 0);
// Phí giao MẪU: 30.000đ, miễn phí khi tạm tính từ 300.000đ hoặc mọi món trong đơn đều Freeship. BACKEND: phí thật tính theo địa chỉ.
const SHOP_SHIPPING = { fee: 30000, freeFrom: 300000 };
// lines = [{ price, qty, freeship }] → { count, subtotal, ship, total }
function shopTotals(lines) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const free = !lines.length || subtotal >= SHOP_SHIPPING.freeFrom || lines.every((l) => l.freeship);
  const ship = free ? 0 : SHOP_SHIPPING.fee;
  return { count: lines.reduce((s, l) => s + l.qty, 0), subtotal, ship, total: subtotal + ship };
}
// Lựa chọn phân loại hợp lệ với sản phẩm: đủ mọi nhóm, mỗi nhóm đúng 1 giá trị có trong values. Sai → null
function shopOpts(p, opts) {
  const groups = p.options || [];
  const o = opts && typeof opts === 'object' ? opts : {};
  if (Object.keys(o).length !== groups.length) return null;
  return groups.every((g) => g.values.includes(o[g.label])) ? Object.fromEntries(groups.map((g) => [g.label, o[g.label]])) : null;
}
// Ảnh sản phẩm trong ô giữ chỗ .ph: <img> phủ kín ô (CSS .ph-img ở style.css). Không có ảnh → '' để nơi gọi giữ chữ cũ
const shopImg = (p) => (p && p.img ? `<img class="ph-img" src="${p.img}" alt="" loading="lazy" decoding="async">` : '');
const optsText = (opts) => Object.entries(opts || {}).map(([k, v]) => `${k}: ${v}`).join(' · ');
// Số đã bán gọn: 980 → "980", 1240 → "1,2k"
const soldText = (n) => (n >= 1000 ? `${(Math.round(n / 100) / 10).toLocaleString('vi-VN')}k` : String(n));
