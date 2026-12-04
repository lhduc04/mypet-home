# MyPet – Trang chủ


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
