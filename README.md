# MyPet – Trang chủ (HTML / CSS / JS thuần)

Bản demo giao diện trang chủ MyPet, chạy được ngay trên máy, **không cần cài Node.js hay thư viện**.

## Cách chạy trên VS Code

1. Giải nén thư mục `mypet-home`.
2. VS Code → **File › Open Folder** → chọn `mypet-home`.
3. Cài extension **Live Server** (tác giả Ritwick Dey) trong tab Extensions.
4. Chuột phải vào `index.html` → **Open with Live Server**.
5. Trình duyệt mở `http://127.0.0.1:5500`. Sửa file nào rồi lưu là trang tự tải lại.

> Có thể mở thẳng `index.html` bằng cách nhấp đúp, nhưng nên dùng Live Server để giống môi trường thật.
> Font Inter tải từ Google Fonts nên cần có mạng; không có mạng thì trang dùng font hệ thống.

## Cấu trúc

```
mypet-home/
├── index.html      Khung và nội dung trang (HTML)
├── css/style.css   Giao diện: màu, chữ, bố cục, responsive (CSS)
├── js/data.js      Dữ liệu mẫu: menu, cơ sở thú y, bài viết
├── js/main.js      Tương tác (JavaScript)
└── images/         3 ảnh banner
```

## Muốn sửa gì thì mở file nào

| Muốn sửa | Mở file | Tìm |
|---|---|---|
| Màu thương hiệu, bo góc, đổ bóng | `css/style.css` | phần `:root` ở đầu file |
| Chữ trên banner, tiêu đề các section | `index.html` | tìm theo chữ đang hiện |
| Các mục trong mega menu | `js/data.js` | `MEGA_MENUS` |
| Danh sách cơ sở thú y | `js/data.js` | `CLINICS` |
| Bài viết | `js/data.js` | `POSTS` |
| Thời gian mỗi slide banner | `js/main.js` | `SLIDE_MS = 5000` |

## Những gì đã chạy được (frontend)

- **Header:** bấm từng mục để mở mega menu, bấm ra ngoài hoặc nhấn `Esc` để đóng; menu **Hỗ trợ 24/7**.
- **Banner:** tự chuyển sau 5 giây, thanh gạch chạy đầy dần, bấm gạch để nhảy slide, rê chuột vào thì dừng.
  Tự dừng nếu máy bật chế độ giảm chuyển động hoặc khi tab bị ẩn.
- **Cơ sở thú y:** chip lọc nhanh + **Bộ lọc** (khu vực, khoảng cách, dịch vụ, loài, giờ mở cửa…).
  Lọc thật trên dữ liệu trong `data.js`; số bộ lọc đang bật hiện trên nút.
- **Hồ sơ mẫu:** bấm tab Tổng quan / Sức khỏe / Lịch sử (dùng được cả phím mũi tên).
- **Form nhận tin:** kiểm tra định dạng email và ô đồng ý.
- Responsive: trên điện thoại các khối tự xếp lại, menu tầng 2 vuốt ngang được.

## Những gì cần backend (bản demo chỉ hiện thông báo)

Tìm kiếm, đăng nhập, đăng ký PetID, đặt lịch khám, báo mất thú cưng, lưu email nhận tin.
Các link chưa có trang (`href="#"`) sẽ hiện thông báo nhỏ thay vì nhảy lên đầu trang.

## Dữ liệu còn thiếu

Trong `js/data.js`, các trường `null` là **chưa có dữ liệu thật** và hiện dạng `[placeholder]` trên trang:
điểm đánh giá, khoảng cách, giờ mở cửa, cấp cứu 24/7, nội trú, loài chữa được của từng cơ sở;
tin thú cưng thất lạc. Vì vậy khi lọc theo các tiêu chí này, trang sẽ báo *"Chưa có cơ sở phù hợp"*.
Điền giá trị thật (ví dụ `emergency247: true`, `rating: 4.6`) là bộ lọc hoạt động ngay.

Trong `index.html` còn các chỗ cần điền: `[TÊN PHÁP NHÂN]`, `[ĐỊA CHỈ]`, `[SỐ HOTLINE]`, `[EMAIL]`,
và ảnh thật cho cơ sở thú y, bài viết.

## Lưu ý về ảnh banner

Ba ảnh banner được cắt từ ảnh chụp màn hình web MyPet và kéo dài phần nền bên trái.
Khi làm thật, thay bằng **file ảnh gốc chưa có chữ** (giữ nguyên tên file trong `images/`).
