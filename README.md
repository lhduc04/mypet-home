# MyPet

## Cấu trúc

```
mypet-home/
├── index.html            Trang chủ
├── petshop.html          Petshop – trang chủ cửa hàng
├── petshop-list.html     Petshop – danh sách "Thức ăn cho chó" + bộ lọc
├── product.html          Petshop – chi tiết sản phẩm
├── lost.html             Thất lạc – danh sách tin + bản đồ + tra cứu PetID
├── lost-report.html      Thất lạc – form báo mất 4 bước
├── lost-detail.html      Thất lạc – chi tiết 1 tin
├── found-report.html     Thất lạc – người nhặt được khai báo (4 bước)
├── my-pets.html          Hồ sơ – danh sách thú cưng + việc sắp tới
├── pet-profile.html      Hồ sơ – hồ sơ 1 bé (5 tab + việc sắp tới)
├── add-pet.html          Hồ sơ – tạo hồ sơ / đăng ký PetID (4 bước)
├── login.html            Tài khoản – đăng nhập (Người nuôi / Đối tác)
├── register.html         Tài khoản – đăng ký người nuôi (SĐT → OTP → thông tin)
├── register-partner.html Tài khoản – đăng ký đối tác (phòng khám, spa, hotel)
├── forgot-password.html  Tài khoản – quên mật khẩu
├── assets/
│   ├── css/
│   │   ├── style.css         Dùng chung: màu, nút, header, footer, trang chủ
│   │   ├── petshop.css       Chỉ cho 3 trang Petshop
│   │   ├── lost.css          Trang Thất lạc (+ thanh bước, thẻ chọn dùng lại ở Hồ sơ)
│   │   ├── profile.css       Chỉ cho 3 trang Hồ sơ thú cưng
│   │   └── auth.css          Chỉ cho 4 trang Tài khoản
│   ├── js/
│   │   ├── core/             Dùng chung cho mọi trang
│   │   │   └── layout.js     Header, footer, icon, mega menu, giỏ hàng, tìm kiếm
│   │   ├── data/             Dữ liệu mẫu (sau này thay bằng API backend)
│   │   │   ├── data.js       Menu, mega menu, cơ sở thú y, bài viết
│   │   │   ├── shop-data.js  Sản phẩm, banner, danh mục Petshop
│   │   │   └── lost-data.js  Tin thất lạc
│   │   └── pages/            Tương tác riêng của từng khu
│   │       ├── home.js       Trang chủ: banner, bộ lọc thú y, tab hồ sơ
│   │       ├── petshop.js    3 trang Petshop
│   │       ├── lost.js       4 trang Thất lạc
│   │       ├── profile.js    3 trang Hồ sơ (kèm dữ liệu mẫu)
│   │       └── auth.js       4 trang Tài khoản (chạy riêng, không cần layout.js)
│   └── images/
│       └── banners/          3 ảnh banner trang chủ
├── README.md
└── .gitignore
```

## Các trang liên kết với nhau thế nào

1. **Header/footer viết 1 lần** trong `assets/js/core/layout.js`. Mỗi trang chỉ có 2 chỗ trống
   `<div id="site-header"></div>` và `<div id="site-footer"></div>`; `layout.js` tự chèn vào.
   → Sửa menu 1 chỗ, cả 7 trang đổi theo.
2. **Thứ tự script ở cuối mỗi trang:** `data.js` → `layout.js` → script riêng của trang.
   Script riêng dùng lại hàm của `layout.js` (`$`, `esc`, `icon`, `showToast`, `Cart`).
3. **`<body data-page="...">`** cho biết đang ở khu nào:
   `home` (trang chủ), `petshop` (hiện nút Giỏ hàng, tô sáng mục Petshop), `lost` (tô sáng nút Báo mất), `profile` (tô sáng nút Hồ sơ thú cưng).
4. **Giỏ hàng** lưu số lượng trong `localStorage` của trình duyệt → bấm "Thêm vào giỏ" ở trang sản phẩm,
   chuyển sang trang Petshop khác số vẫn giữ. Bản thật thay bằng API giỏ hàng.
5. **Link chính:**

| Bấm ở | Đi tới |
|---|---|
| Menu **Petshop** (mọi trang), lối tắt "Mua sắm phụ kiện" | `petshop.html` |
| Danh mục, "Xem thêm", chip thú cưng | `petshop-list.html` |
| Thẻ sản phẩm | `product.html?id=…` |
| Nút **Báo mất thú cưng** trên header, lối tắt "Tìm thú cưng thất lạc", mega menu Cộng đồng › Thất lạc | `lost.html` |
| Nút "Báo mất thú cưng" (trang chủ, trang Thất lạc) | `lost-report.html` |
| Thẻ tin thất lạc, nút "Tôi đã thấy bé" | `lost-detail.html?id=…` |
| "Mua thẻ đeo QR PetID" (trang Thất lạc) | `petshop.html` |
| "Xin chào / Đăng nhập" trên header (mọi trang) | `login.html` |
| Nút **Đăng ký PetID** (header, mega menu, trang chủ), "Tạo hồ sơ thú cưng" | `add-pet.html` |
| Nút **Hồ sơ thú cưng** trên header | `my-pets.html` |
| "Xem hồ sơ" trên thẻ bé | `pet-profile.html` |
| "Tôi nhặt được thú cưng" (trang chủ, trang Thất lạc) | `found-report.html` |
| Tab Người nuôi / Đối tác ở trang đăng ký | `register.html` ↔ `register-partner.html` |
| "Đăng nhập" ở trang đăng ký đối tác | `login.html?role=partner` (mở sẵn tab Đối tác) |


## Muốn sửa gì thì mở file nào

| Muốn sửa | Mở file | Tìm |
|---|---|---|
| Màu thương hiệu, bo góc, đổ bóng | `assets/css/style.css` | phần `:root` ở đầu file |
| Độ rộng trang (đang full màn hình) | `assets/css/style.css` | `--container` (đổi thành `1280px` để có lề 2 bên) và `--gutter` |
| Chữ trên banner, tiêu đề các section | `index.html` | tìm theo chữ đang hiện |
| Các mục trong mega menu | `assets/js/data/data.js` | `MEGA_MENUS` |
| Danh sách cơ sở thú y | `assets/js/data/data.js` | `CLINICS` |
| Bài viết | `assets/js/data/data.js` | `POSTS` |
| Thời gian mỗi slide banner | `assets/js/pages/home.js` | `SLIDE_MS = 5000` |
| Menu, header, footer (mọi trang) | `assets/js/core/layout.js` | `HEADER_HTML`, `FOOTER_HTML` |
| Sản phẩm, banner, danh mục Petshop | `assets/js/data/shop-data.js` | `PRODUCTS`, `SHOP_BANNERS`, `SHOP_CATEGORIES` |
| Bộ lọc trang danh sách | `assets/js/data/shop-data.js` | `LIST_FILTERS` |
| Tin thất lạc | `assets/js/data/lost-data.js` | `LOST_POSTS` |

## Những gì đã chạy được (frontend)

- **Header:** bấm từng mục để mở mega menu, bấm ra ngoài hoặc nhấn `Esc` để đóng; menu **Hỗ trợ 24/7**.
- **Màn hình đầu tiên vừa khít:** trên máy tính, header + banner + thanh lối tắt luôn vừa đúng 1 màn hình (banner tự co giãn chiều cao).
- **Banner:** tự chuyển sau 5 giây, thanh gạch chạy đầy dần, bấm gạch để nhảy slide, rê chuột vào thì dừng.
  Tự dừng nếu máy bật chế độ giảm chuyển động hoặc khi tab bị ẩn.
- **Cơ sở thú y:** chip lọc nhanh + **Bộ lọc** (khu vực, khoảng cách, dịch vụ, loài, giờ mở cửa…).
  Lọc thật trên dữ liệu trong `data.js`; số bộ lọc đang bật hiện trên nút.
- **Hồ sơ mẫu:** bấm tab Tổng quan / Sức khỏe / Lịch sử (dùng được cả phím mũi tên).
- **Form nhận tin:** kiểm tra định dạng email và ô đồng ý.
- **Petshop:** banner đổi slide, đồng hồ Flash sale, tab "Gợi ý hôm nay" + Xem thêm, bộ lọc trang danh sách
  (Hợp với Milo, độ tuổi, kích cỡ, Freeship, giảm giá), chọn khối lượng/hương vị, số lượng, thêm vào giỏ.
- **Thất lạc:** lọc theo trạng thái và loài, chuyển Danh sách/Bản đồ, form báo mất 4 bước có kiểm tra ô bắt buộc
  và bản xem trước cập nhật khi gõ, báo "Tôi đã thấy bé", sao chép link, in tờ rơi, đánh dấu "Đã tìm thấy bé".
- Responsive: trên điện thoại các khối tự xếp lại, menu tầng 2 vuốt ngang được.
