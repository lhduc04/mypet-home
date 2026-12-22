# MyPet

## Cấu trúc

```
mypet-home/
├── index.html            Trang chủ
├── vets.html             Thú y – danh sách cơ sở + bản đồ + bộ lọc (dùng ô tìm kiếm, nút khu vực trên header)
├── vet-detail.html       Thú y – chi tiết 1 cơ sở (?id=…)
├── vet-booking.html      Thú y – gửi yêu cầu đặt lịch (4 bước + màn hình xác nhận)
├── petshop.html          Petshop – trang chủ cửa hàng
├── petshop-list.html     Petshop – danh sách "Thức ăn cho chó" + bộ lọc
├── product.html          Petshop – chi tiết sản phẩm
├── lost.html             Thất lạc – 3 tab (Thất lạc · Thả rông · Tin của tôi, ?tab=tha-rong|cua-toi) + bản đồ + tra cứu PetID
├── lost-report.html      Thất lạc – form báo mất 4 bước, cần đăng nhập
├── lost-detail.html      Thất lạc – chi tiết 1 tin
├── found-report.html     Thất lạc – người nhặt được khai báo (4 bước)
├── stray-detail.html     Thất lạc – thông báo thả rông (đơn vị tiếp nhận đăng) + đơn nhận lại vật nuôi (?id=tb-…)
├── pet-profile.html      Hồ sơ – trang chính: danh sách bé bên trái + hồ sơ bé đang chọn bên phải (?pet=…, 5 tab: Tổng quan · Sổ sức khỏe · Nhật ký · Hồ sơ & giấy tờ · Lịch sử; hộp Sửa hồ sơ, Thêm vào sổ sức khỏe, Nhắc nhở, Nhật ký, Thẻ PetID & mã QR)
├── pet-calendar.html     Hồ sơ – Lịch chăm sóc của mọi bé: xem tuần / tháng, lọc theo bé, bấm ngày xem chi tiết (?xem=tuan|thang, ?ngay=yyyy-mm-dd, ?pet=…) của mọi bé: theo tháng / toàn bộ, lọc theo bé, theo hạng mục, 6 tháng gần nhất (?pet=…, ?thang=yyyy-mm | tat-ca, ?them=1)
├── my-pets.html          Hồ sơ – trang cũ, chỉ còn tự chuyển sang pet-profile.html (giữ để link cũ không lỗi)
├── add-pet.html          Hồ sơ – tạo hồ sơ, luôn cấp mã PetID (2 bước: Thông tin → Sức khỏe & PetID; màn hình xong hiện mã vừa cấp; 9 loài gồm cả Hamster, Bọ ú; chủ nuôi lấy từ tài khoản; ô Giống chọn từ danh sách theo loài, gõ không dấu để tìm)
├── pet-transfer.html     Hồ sơ – chuyển chủ / tặng bé (3 bước: Chọn bé → Chủ mới → Xem lại & gửi; ?pet=… chọn sẵn bé), cần đăng nhập
├── petid-lookup.html     PetID – tra cứu mã (gõ, dán link, quét QR / mã vạch bằng camera hoặc ảnh; ?code=… tra luôn)
├── pet-declaration-guide.html  PetID – hướng dẫn khai báo với phường / xã (3 bước + danh sách giấy tờ đánh dấu được, in được)
├── account.html          Tài khoản – hồ sơ người dùng: mục "Thông tin cá nhân", "Thành viên & quyền" (?muc=thanh-vien), "Đơn nhận nuôi" (?muc=don-nhan-nuoi), "Tin thất lạc của tôi" (?muc=tin-that-lac), "Cài đặt chung" (?muc=cai-dat-chung); mục khác: Sắp có
├── login.html            Tài khoản – đăng nhập (Người nuôi / Đối tác)
├── register.html         Tài khoản – đăng ký người nuôi (SĐT → OTP → thông tin)
├── register-partner.html Tài khoản – đăng ký đối tác (phòng khám, spa, hotel)
├── forgot-password.html  Tài khoản – quên mật khẩu
├── ambassadors.html      Cộng đồng – Đại sứ MyPet (giới thiệu, danh sách đại sứ, giấy chứng nhận mẫu, form đăng ký)
├── adopt.html            Cộng đồng – Nhận nuôi: danh sách bé cần chủ mới + bộ lọc
├── adopt-detail.html     Cộng đồng – Nhận nuôi: chi tiết 1 bé (?id=…): chi phí, điều kiện bắt buộc, nút nộp đơn
├── adopt-apply.html      Cộng đồng – Nhận nuôi: form nộp đơn 3 bước (?id=…), cần đăng nhập
├── adopt-post.html       Cộng đồng – Nhận nuôi: form đăng tin cho nuôi 3 bước (Bé & khu vực → Chăm sóc & tính cách → Điều kiện & phí; ?pet=… chọn sẵn bé), cần đăng nhập
├── knowledge.html        Kiến thức – trang chính (loài, dành cho bé, bài mới, hỏi đáp)
├── knowledge-list.html   Kiến thức – trang 1 loài / danh sách bài: thanh chủ đề (5 + nút mở thêm 3), lưới bài viết
├── article.html          Kiến thức – chi tiết 1 bài (?id=…): mục lục, sản phẩm liên quan, bài liên quan
├── assets/
│   ├── css/
│   │   ├── style.css         Dùng chung: màu, nút, header, footer, trang chủ
│   │   ├── petshop.css       Chỉ cho 3 trang Petshop
│   │   ├── lost.css          Trang Thất lạc (+ thanh bước, thẻ chọn dùng lại ở Hồ sơ, Thú y)
│   │   ├── lost-tabs.css     Tab Thất lạc / Thả rông / Tin của tôi, trang thông báo thả rông (cả account.html)
│   │   ├── vets.css          Chỉ cho 3 trang Dịch vụ thú y
│   │   ├── profile.css       4 trang Hồ sơ thú cưng (hồ sơ, chi phí nuôi, tạo hồ sơ, chuyển chủ) + trang Hướng dẫn khai báo; màu hạng mục chi phí --cat-1…6
│   │   ├── petid-lookup.css  Chỉ cho trang Tra cứu PetID
│   │   ├── ambassador.css    Chỉ cho trang Đại sứ MyPet
│   │   ├── knowledge.css     Chỉ cho 3 trang Kiến thức
│   │   ├── account.css       Chỉ cho trang hồ sơ người dùng (account.html)
│   │   ├── adopt.css         Chỉ cho 4 trang Nhận nuôi, kể cả form đăng tin (nạp sau lost.css)
│   │   └── auth.css          Chỉ cho 4 trang đăng nhập / đăng ký / quên mật khẩu
│   ├── js/
│   │   ├── core/             Dùng chung cho mọi trang
│   │   │   ├── prefs.js      Cài đặt giao diện (Sáng / Tối, cỡ chữ, giảm chuyển động, màu chủ đạo, bố cục trang chủ, kiểu xem Lưới / Hàng) – nạp đầu tiên trong <head>
│   │   │   ├── layout.js     Header, footer, icon, mega menu, giỏ hàng, tìm kiếm, đăng nhập giả lập (Account)
│   │   │   └── clinic.js     Thẻ cơ sở thú y, giờ mở cửa, sắp xếp (trang chủ + 3 trang Thú y)
│   │   ├── data/             Dữ liệu mẫu (sau này thay bằng API backend)
│   │   │   ├── data.js       Menu, mega menu, cơ sở thú y, bài viết, 3 bé mẫu của tài khoản (ACCOUNT_PETS: Milo, Mochi, Bông + phần đã sửa ở trang Hồ sơ)
│   │   │   ├── shop-data.js  Sản phẩm, banner, danh mục Petshop
│   │   │   ├── lost-data.js  Tin thất lạc, thông báo thả rông, "Tin của tôi" (LostMine) + thẻ tin dùng chung
│   │   │   ├── ambassador-data.js  Đại sứ, 4 nhóm đại sứ (như app)
│   │   │   ├── adopt-data.js Nhận nuôi: các bé (tin mẫu), điều kiện bắt buộc, trạng thái đơn, đơn của tài khoản (AdoptApps), tin bạn tự đăng (AdoptPosts)
│   │   │   ├── petid-lookup.js     Tra cứu PetID: lookupPetId (bản demo tìm trong ACCOUNT_PETS; sau này thay bằng API)
│   │   ├── breed-data.js       Danh sách giống theo loài (chó, mèo, chim, thỏ, cá, hamster, bọ ú) cho ô Giống ở add-pet.html
│   │   ├── pet-care-data.js    Chăm sóc: nhật ký, nhắc nhở, bản ghi khám / thuốc / xét nghiệm từng bé (mypet_pet_care) + chi phí nuôi (mypet_expenses), dữ liệu mẫu, hàm tính tổng
│   │   │   └── knowledge-data.js   Kiến thức: loài, chủ đề, bài viết (POSTS + bài mẫu), hỏi đáp
│   │   └── pages/            Tương tác riêng của từng khu
│   │       ├── home.js       Trang chủ: bố cục theo Cài đặt chung (thứ tự / ẩn khối, lối tắt), banner, bộ lọc thú y, tab hồ sơ
│   │       ├── home-fullscreen.js  Trang chủ + Đại sứ (bản thử): banner phủ kín màn hình, chuyển cảnh bằng GSAP
│   │       ├── petshop.js    3 trang Petshop
│   │       ├── lost.js       5 trang Thất lạc (kể cả stray-detail.html)
│   │       ├── vets.js       3 trang Dịch vụ thú y (danh sách, chi tiết, đặt lịch)
│   │       ├── profile.js    4 trang Hồ sơ: hồ sơ thú cưng (danh sách bé + 5 tab, sổ sức khỏe, nhắc nhở, nhật ký, thẻ PetID), tạo hồ sơ, chuyển chủ / tặng, lịch chăm sóc (kèm dữ liệu mẫu từng bé)
│   │       ├── pet-expenses.js     Trang Chi phí nuôi: chọn tháng, lọc bé, biểu đồ, thêm / sửa / xóa khoản chi
│   │       ├── petid-lookup.js     Trang Tra cứu PetID: nhập / quét mã, hiện kết quả
│   │       ├── pet-declaration-guide.js  Trang Hướng dẫn khai báo: danh sách giấy tờ (đánh dấu, lưu lại, in)
│   │       ├── ambassador.js Trang Đại sứ: lọc đại sứ, xem giấy chứng nhận cỡ lớn, form đăng ký
│   │       ├── knowledge.js  3 trang Kiến thức (trang chính, danh sách, chi tiết bài)
│   │       ├── adopt.js      4 trang Nhận nuôi (danh sách, chi tiết, form nộp đơn, form đăng tin)
│   │       ├── account.js    Trang hồ sơ người dùng: các ô có nút Sửa, đổi SĐT bằng OTP, ảnh đại diện, quét QR, Thành viên & quyền, Đơn nhận nuôi, Cài đặt chung (kéo thả khối trang chủ)
│   │       └── auth.js       4 trang đăng nhập / đăng ký (chạy riêng, không cần layout.js)
│   └── images/
│       ├── banners/          3 ảnh banner trang chủ
│       └── pets/             12 ảnh bé có sẵn (320 × 320) cho hộp "Ảnh của bé" – nguồn ở cuối README
├── README.md
└── .gitignore
```

## Các trang liên kết với nhau thế nào

1. **Header/footer viết 1 lần** trong `assets/js/core/layout.js`. Mỗi trang chỉ có 2 chỗ trống
   `<div id="site-header"></div>` và `<div id="site-footer"></div>`; `layout.js` tự chèn vào.
   → Sửa menu 1 chỗ, cả 7 trang đổi theo.
2. **Thứ tự script ở cuối mỗi trang:** `data.js` → `layout.js` → script riêng của trang.
   Script riêng dùng lại hàm của `layout.js` (`$`, `esc`, `icon`, `showToast`, `Cart`,
   `quickExpand` = thanh lối tắt có mũi tên kéo ra (Chủ đề ở Kiến thức, Danh mục ở Petshop),
   `circleRail` = hàng ô tròn ảnh to trượt ngang (Kiến thức "Khám phá theo loài", Petshop "Mua theo thú cưng"),
   `layoutToggle` = nút Lưới / Hàng ở 5 trang danh sách, nhớ lựa chọn riêng cho từng trang,
   `Account` = đăng nhập giả lập + thông tin người nuôi dùng chung, xem mục 5).
3. **`<body data-page="...">`** cho biết đang ở khu nào:
   `home` (trang chủ), `petshop` (hiện nút Giỏ hàng, tô sáng mục Petshop), `lost` (tô sáng nút Báo mất), `profile` (tô sáng nút Hồ sơ thú cưng), `congdong` (tô sáng mục Cộng đồng), `thuy` (tô sáng mục Thú y), `kienthuc` (tô sáng mục Kiến thức), `petid` (2 trang Tra cứu PetID + Hướng dẫn khai báo, chưa tô sáng mục nào).
   Trang Thú y nạp thêm `clinic.js` sau `layout.js`: `data.js` → `layout.js` → `clinic.js` → `vets.js`.
4. **Giỏ hàng** lưu số lượng trong `localStorage` của trình duyệt → bấm "Thêm vào giỏ" ở trang sản phẩm,
   chuyển sang trang Petshop khác số vẫn giữ. Bản thật thay bằng API giỏ hàng.
5. **Đăng nhập (giả lập, chưa có máy chủ):** `Account` trong `layout.js`, lưu trong `localStorage`.
   - Vào trạng thái đã đăng nhập: ở `login.html` tab Người nuôi, nhập SĐT / email đúng định dạng + mật khẩu bất kỳ
     → tự chuyển sang `account.html` (link có `?next=ten-trang.html…` thì quay lại trang đó, VD từ nút "Nộp đơn nhận nuôi");
     hoặc thêm `?dangnhap=1` vào link bất kỳ (`?dangnhap=0` = đăng xuất).
   - Đã đăng nhập: nút "Xin chào" trên header có ảnh / chữ cái đầu + tên gọi, bấm mở menu (Hồ sơ của tôi, Thú cưng của tôi,
     Lịch hẹn, Đơn hàng, Cài đặt chung, Đăng xuất); mục "Dành cho bé nhà bạn" ở Kiến thức hiện ra.
   - Đã đăng nhập: chuông **Thông báo** cạnh nút tài khoản, số chưa đọc ở góc. Bảng thông báo (mẫu, ngày tính từ hôm nay): nhóm
     "Lịch chăm sóc sắp tới" (khớp `TODOS` ở `profile.js`, bấm mở `pet-calendar.html` đúng ngày, đúng bé) và "Cập nhật MyPet"
     (lời mời cùng chăm, bé thất lạc gần bạn, sổ sức khỏe, PetID). Bấm 1 thông báo = đã đọc; "Đánh dấu đã đọc hết".
     Đã đọc lưu trong `mypet_notif_read`. Màn ≤ 600px: bảng rộng gần hết màn hình, mở ngay dưới chuông.
   - Thông tin người nuôi (`mypet_owner`) **dùng chung**: sửa ở `account.html` thì form Đại sứ, form Đặt lịch khám tự điền theo,
     form tạo hồ sơ thú cưng hiện dòng "Chủ nuôi: tên · SĐT" (form này cần đăng nhập, không hỏi lại thông tin người nuôi).
6. **Cài đặt giao diện:** `assets/js/core/prefs.js` nạp **đầu tiên** trong `<head>` của cả 30 trang (trước file CSS),
   đọc `localStorage` `mypet_ui` rồi gắn `data-theme` / `data-font` / `data-motion` / `data-accent` lên thẻ `<html>` trước khi vẽ trang
   → mở trang ở chế độ Tối không bị nháy trắng. Trang mới nhớ thêm dòng `<script src="assets/js/core/prefs.js"></script>`
   ngay trước `style.css`. **Quy ước khi viết CSS mới** (để chế độ Tối và cỡ chữ tự đúng):
   - Màu: dùng biến ở đầu `style.css`, không viết mã màu thẳng. Nền thẻ / khung trắng → `--surface`;
     nền nút xanh → `--btn`; nền navy → `--navy-bg`; nền cam đặc → `--orange-solid`.
     `--white` chỉ dùng cho **chữ** trắng trên nền màu (và chỗ luôn trắng như núm công tắc, chấm trên ảnh banner).
   - Màu chủ đạo: nhóm biến `--green…` / `--mint…` / `--btn` **đổi theo màu người dùng chọn** (Xanh biển / Tím / Hồng).
     Nhãn trạng thái phải luôn xanh lá (Sẵn sàng, Đã chấp nhận, dấu ✓…) → thêm class vào danh sách "giữ màu xanh"
     ở mục 1c của `style.css`, hoặc dùng thẳng biến `--ok…`.
   - Cỡ chữ: viết `font-size: calc(14px * var(--fs));` thay cho `font-size: 14px;`.
7. **Link chính:**

| Bấm ở | Đi tới |
|---|---|
| Menu **Petshop** (mọi trang), lối tắt "Mua sắm phụ kiện" | `petshop.html` |
| Ô tròn "Mua theo thú cưng" (trang chủ Petshop) | `petshop-list.html?loai=…` (trang của loài đó, có thanh Danh mục; `&danh-muc=…` = chọn sẵn danh mục) |
| "Xem thêm" và các link Petshop khác không ghi loài | `petshop-list.html` (mặc định trang Chó) |
| Thẻ sản phẩm | `product.html?id=…` |
| Nút **Báo mất thú cưng** trên header, lối tắt "Tìm thú cưng thất lạc", mega menu Cộng đồng › Thất lạc | `lost.html` |
| Nút "Báo mất thú cưng" (trang chủ, trang Thất lạc) | `lost-report.html`; chưa đăng nhập → `login.html?next=…` rồi quay lại form |
| Thẻ tin thất lạc, nút "Tôi đã thấy bé" | `lost-detail.html?id=…` |
| "Mua thẻ đeo QR PetID" (trang Thất lạc) | `petshop.html` |
| "Xin chào / Đăng nhập" trên header (mọi trang, chưa đăng nhập) | `login.html` |
| Đăng nhập xong (tab Người nuôi, bản demo) · "Hồ sơ của tôi" trong menu tài khoản | `account.html` |
| Nút **Đăng ký PetID** (header, mega menu, trang chủ), "Tạo hồ sơ thú cưng" | `add-pet.html` |
| Tra cứu PetID (banner, mega menu, trang thất lạc hoặc biểu mẫu tìm chủ) | `petid-lookup.html` (`?code=…` điền và tra mã) |
| Mega menu PetID › Hướng dẫn khai báo, footer "Hướng dẫn khai báo" | `pet-declaration-guide.html` |
| Mega menu PetID › Chuyển chủ / Tặng, link "chuyển chủ / tặng bé" trong trang Hướng dẫn khai báo | `pet-transfer.html` (chưa đăng nhập → `login.html?next=…` rồi quay lại) |
| Nút **Hồ sơ thú cưng** trên header, "Thú cưng của tôi" (menu "Xin chào", menu trái trang Tài khoản, lối tắt trang chủ) | `pet-profile.html` (mặc định bé đầu tiên; `?pet=mochi` = mở sẵn bé đó) |
| Bấm 1 bé ở cột trái trang Hồ sơ | đổi hồ sơ ngay, link thành `pet-profile.html?pet=…` (nút Back quay lại bé trước) |
| Nút "Thêm ▾" › Chia sẻ với bác sĩ · Chuyển chủ / tặng · Đăng tin cho nuôi · Báo mất (trang Hồ sơ) | mở hộp chia sẻ · `pet-transfer.html?pet=…` · `adopt-post.html?pet=…` (chọn sẵn bé đang xem) · `lost-report.html` |
| "Về hồ sơ của bé" (sau khi gửi yêu cầu chuyển chủ) | `pet-profile.html?pet=…` |
| "Lịch chăm sóc" (cột trái trang Hồ sơ) · "Xem trên lịch chăm sóc" ở thẻ Việc sắp tới | `pet-calendar.html` · `pet-calendar.html?pet=…` | · "Xem chi tiết" ở ô Chi phí tháng này · "Thêm khoản chi" khi bé chưa có khoản nào | `pet-expenses.html` · `pet-expenses.html?pet=…` · `pet-expenses.html?pet=…&them=1` |
| Mã QR trên Thẻ PetID (quét bằng camera), "Sao chép link tra cứu" | `petid-lookup.html?code=…` (tra luôn mã của bé) |
| "Tôi nhặt được thú cưng" (trang chủ, trang Thất lạc) | `found-report.html` |
| Banner Thú y "Đặt lịch khám", lối tắt "Đặt lịch khám thú y", mega menu Thú y › Đặt lịch | `vet-booking.html` (bước 1 có ô chọn cơ sở) |
| Banner Thú y "Cấp cứu 24/7 gần bạn", mega menu Thú y › Cấp cứu 24/7 | `vets.html?emergency=1` |
| Lối tắt "Cơ sở thú y", nút "Xem tất cả cơ sở thú y" (trang chủ) | `vets.html` |
| "Xem bản đồ tất cả cơ sở" (trang chủ), mega menu Thú y › Tìm cơ sở thú y | `vets.html?view=map` |
| Mega menu Thú y › Phòng khám / Bệnh viện / Tiêm phòng / Xét nghiệm / Pet hotel / Spa, cột Dịch vụ ở footer | `vets.html?type=…`, `?service=…`, `?stay=1` (tiêu đề đổi theo mục) |
| "Xem chi tiết" trên thẻ cơ sở | `vet-detail.html?id=…` |
| "Gửi yêu cầu đặt lịch" (trang chi tiết) | `vet-booking.html?id=…` (đã chọn sẵn cơ sở) |
| "Đặt lịch khám" ở hồ sơ thú cưng, việc sắp tới | `vet-booking.html?pet=milo` (chọn sẵn bé) |
| "Gặp đại sứ" (trang chủ), mega menu Cộng đồng › Đại sứ MyPet | `ambassadors.html` |
| "Đăng ký đại sứ" (trang chủ) | `ambassadors.html#dang-ky` (cuộn tới form) |
| "Xem các bé →" (trang chủ), mega menu Cộng đồng › Nhận nuôi | `adopt.html` (`?loai=cho` / `meo` / `khac`, `&khu-vuc=…` = chọn sẵn bộ lọc) |
| Thẻ 1 bé (trang Nhận nuôi) | `adopt-detail.html?id=…` |
| "Nộp đơn nhận nuôi" (trang chi tiết) | `adopt-apply.html?id=…`; chưa đăng nhập → `login.html?next=…` rồi quay lại form |
| "Đăng tin cho nuôi" (trang Nhận nuôi) | `adopt-post.html` (`?pet=mochi` = chọn sẵn bé); chưa đăng nhập → `login.html?next=…` |
| "Xem tin" (sau khi đăng), thẻ có nhãn "Tin của bạn" | `adopt-detail.html?id=toi-…` (có nút "Gỡ tin" → về `adopt.html?go-tin=1`) |
| "Xem đơn của tôi" (sau khi gửi đơn), menu trái trang Tài khoản › Đơn nhận nuôi | `account.html?muc=don-nhan-nuoi` |
| Menu trái trang Tài khoản › Thành viên & quyền | `account.html?muc=thanh-vien` |
| Tab **Thả rông** (trang Thất lạc), link sau khi báo mất | `lost.html?tab=tha-rong` |
| Thẻ thông báo thả rông | `stray-detail.html?id=tb-…` |
| Tab **Tin của tôi**, "Theo dõi ở Tin của tôi" sau khi đăng tin / gửi đơn | `lost.html?tab=cua-toi` |
| Menu trái trang Tài khoản › Tin thất lạc của tôi | `account.html?muc=tin-that-lac` |
| "Cài đặt chung" (menu "Xin chào", menu trái trang Tài khoản) | `account.html?muc=cai-dat-chung` |
| "Tùy chỉnh trang chủ" (cuối trang chủ, chỉ hiện khi đã đăng nhập) | `account.html?muc=cai-dat-chung#trang-chu` |
| "Xem trang chủ →" (thẻ Trang chủ trong Cài đặt chung) | `index.html` |
| Mục **Kiến thức** trên menu (mọi trang, không mở mega menu), lối tắt "Kiến thức nuôi thú cưng", "Xem tất cả bài viết" (trang chủ), footer "Kiến thức chăm sóc" | `knowledge.html` |
| Ảnh loài Chó / Mèo / Chim / Bò sát / Thú nhỏ / Cá cảnh (trang Kiến thức) | `knowledge-list.html?loai=…&nhom=…&chu-de=…` (chọn sẵn bộ lọc) |
| "Đọc tiếp" (bài viết ở trang chủ), thẻ bài viết | `article.html?id=…` |
| Tab Người nuôi / Đối tác ở trang đăng ký | `register.html` ↔ `register-partner.html` |
| "Đăng nhập" ở trang đăng ký đối tác | `login.html?role=partner` (mở sẵn tab Đối tác) |


## Tích hợp tra cứu PetID

Trang tra cứu chưa kết nối backend. Bản demo: `lookupPetId(code)` trong `assets/js/data/petid-lookup.js` tìm mã (không phân biệt hoa / thường) trong 3 bé mẫu `ACCOUNT_PETS` của `data.js`; hiện chỉ Milo có mã (`MP-6FB9E274928FF98F670CFF6AA342BBB8`), nút **"Thử mã mẫu của Milo"** điền sẵn mã đó. phần chủ nuôi lọc theo 3 công tắc "Khi ai đó quét QR PetID" ở trang Tài khoản (mặc định: chỉ tên gọi + khu vực, ẩn SĐT); không bao giờ hiện số microchip. Nút "Báo cho chủ nuôi" chỉ hiện thông báo, chưa gửi gì. `lookupPetId` là điểm thay bằng adapter sau khi hai nhóm thống nhất API. Mã được bỏ khoảng trắng, giữ nguyên chữ hoa/thường và dấu gạch; URL HTTP(S) được lấy tham số `code` hoặc thành phần cuối của đường dẫn. Giao diện chấp nhận mã `MP-` + 32 ký tự hex và số microchip 15 số (ISO), 9 số hoặc 10 ký tự chữ + số (chip đời cũ); dấu cách, `.`, `-`, `:`, `/`, `*`, `_` trong số chip được bỏ. Cần điều chỉnh quy tắc nếu hợp đồng PetID thực tế khác.

**Microchip (chỉ phần giao diện):** việc tìm chip đang nằm ở hệ thống đăng ký nào là của backend; bản demo giả lập bằng `DEMO_CHIPS` và hiện 4 trường hợp, mỗi trường hợp có nút "Thử số chip" ở cuối khung kết quả: chip trên MyPet (`985141004567891`, hiện như tra mã PetID) · chip ở nơi khác (`956000012345678`, tên nơi đăng ký, lần cập nhật, link "Tra số chip" / "Báo tìm thấy") · chip dòng 900 có thể ở nhiều nơi (`900164000123456`, danh sách để tra lần lượt) · chip chưa đăng ký (`977200009876543`, tên hãng + 3 bước tra ngược nơi bán chip). Không tìm thấy → gợi ý công cụ tra chéo của AAHA. Danh bạ `CHIP_REGISTRIES` chỉ ghi trang web chính thức (PetLink, Animal-ID.net, MCHIP), không ghi SĐT / email; các số chip trên là số mẫu, không phải hồ sơ thật ở các hệ thống đó.

Trang tải thư viện `html5-qrcode` phiên bản 2.3.8 từ unpkg; QR, Code 128, EAN và UPC được đọc trên trình duyệt, không gửi ảnh hoặc video lên server. Có thể chọn, dán hoặc kéo thả ảnh JPG, PNG, WebP. Camera cần HTTPS (hoặc localhost), quyền truy cập và thiết bị tương thích; nếu thư viện không tải được hoặc camera không khả dụng, người dùng có thể nhập mã thủ công. Đầu đọc USB HID có thể nhập mã rồi gửi Enter vào ô đang focus. Điện thoại không thể trực tiếp đọc microchip thú cưng 134,2 kHz; trang chưa hỗ trợ Web NFC.

Adapter trả Promise với một trong các kết quả:

- `{ status: 'found', via: 'petid' | 'chip', pet: { name, species?, breed?, sex?, age?, color?, marks?, petId?, photo?, verified?, lost?, owner?: { name, phone, area } } }`: thông tin công khai; `name` là bắt buộc, `verified` / `lost` là boolean nếu biết; ô nào trong `owner` rỗng = chủ nuôi chọn không hiện.
- `{ status: 'chip-elsewhere', chip: { number, format, generic, registries: [{ id, name, region, url, foundUrl, updatedAt }] } }`: chip không thuộc MyPet; nhiều phần tử = nhiều nơi có thể giữ hồ sơ. Không kèm thông tin chủ nuôi. `url` / `foundUrl` chỉ nhận `https://`.
- `{ status: 'chip-unregistered', chip: { number, format, manufacturer: { name, url } } }`: chưa nơi nào giữ hồ sơ, chỉ biết hãng sản xuất.
- `{ status: 'not-found' }`: backend xác nhận không tìm thấy.
- `{ status: 'unavailable' }`: dịch vụ chưa được cấu hình hoặc chưa khả dụng.
- Lỗi kết nối hoặc phản hồi không hợp lệ: throw/reject; giao diện báo lỗi và cho phép thử lại.

Chỉ gửi về các trường chủ nuôi cho phép công khai (SĐT chỉ khi chủ bật "hiện SĐT"; khu vực chỉ ở mức phường / xã + tỉnh); không trả số nhà, email, số microchip, hồ sơ sức khỏe hay dữ liệu nhạy cảm khác cho trang này. Backend phải tự thực thi quyền riêng tư. Biểu mẫu tìm thấy hiện chỉ là minh họa; hành động liên hệ hoặc báo chủ cần thiết kế và tích hợp riêng, không suy ra từ việc tra cứu. Khi kết nối thật, cập nhật thông báo chưa kết nối trên trang và thống nhất chính sách xử lý mã trong URL/log, giới hạn truy vấn và cách xác thực với nhóm backend.

## Muốn sửa gì thì mở file nào

| Muốn sửa | Mở file | Tìm |
|---|---|---|
| Màu thương hiệu, bo góc, đổ bóng | `assets/css/style.css` | phần `:root` ở đầu file |
| Bảng màu chế độ Tối | `assets/css/style.css` | `html[data-theme="dark"]` (mục 1b) |
| Mức cỡ chữ Nhỏ / Lớn | `assets/css/style.css` | `html[data-font="nho"]`, `html[data-font="lon"]` (`--fs`) |
| Các lựa chọn trong "Cài đặt chung" | `account.html` + `assets/js/pages/account.js` (mục 8) | khối `data-muc="cai-dat-chung"`, nút `data-ui-set` |
| Mặc định khi chưa chọn gì (đang: Sáng, Vừa, không giảm chuyển động, Xanh MyPet, 5 lối tắt đầu, đủ 5 khối, Lưới) | `assets/js/core/prefs.js` | `DEFAULTS` |
| Mã màu của Xanh biển / Tím / Hồng (Sáng + Tối) | `assets/css/style.css` | mục 1c `html[data-accent="…"]` |
| Nhãn luôn giữ màu xanh lá khi đổi màu chủ đạo | `assets/css/style.css` | mục 1c, danh sách bắt đầu bằng `.cert, .badge--green` |
| Các khối trang chủ được kéo thả / ẩn, các lối tắt được chọn (tối thiểu 3, tối đa 5) | `assets/js/core/prefs.js` (danh sách) + `index.html` (`data-home-block`) | `HOME_BLOCKS`, `SHORTCUTS`, `SHORTCUT_MIN`, `SHORTCUT_MAX` |
| Kiểu xem **Hàng** của từng trang danh sách | CSS của trang đó (`petshop.css`, `vets.css`, `adopt.css`, `lost.css`, `knowledge.css`) | `.is-rows` |
| Độ rộng trang (đang full màn hình) | `assets/css/style.css` | `--container` (đổi thành `1280px` để có lề 2 bên) và `--gutter` |
| Chữ trên banner, tiêu đề các section | `index.html` | tìm theo chữ đang hiện |
| Các mục trong mega menu | `assets/js/data/data.js` | `MEGA_MENUS` |
| Danh sách cơ sở thú y (2 cơ sở `sample: true` là dữ liệu mẫu, xóa khi có thật) | `assets/js/data/data.js` | `CLINICS` |
| Lựa chọn bộ lọc thú y (dịch vụ, loài, khoảng cách, tỉnh) | `assets/js/data/data.js` | `FILTER_OPTIONS` |
| Thẻ cơ sở thú y (trang chủ + trang Thú y) | `assets/js/core/clinic.js` | `clinicCard` |
| Khung giờ đặt lịch, thú cưng mẫu | `assets/js/pages/vets.js` | `SLOTS`, `MY_PETS_SAMPLE` |
| Giá dịch vụ của từng cơ sở (form đặt lịch) | `assets/js/data/data.js` | `prices` trong `CLINICS` (`{ 'kham-tong-quat': [thấp, cao] }`) |
| Thời gian, cần chuẩn bị, các bước của từng dịch vụ (nội dung nháp, cần bác sĩ duyệt) | `assets/js/data/data.js` | `SERVICE_GUIDE` (`unit` = tính theo mũi…, `afterExam` = báo giá sau khám) |
| Thời gian mỗi slide banner | `assets/js/pages/home.js` | `SLIDE_MS = 5000` |
| Tốc độ chuyển banner ⇄ nội dung (bản thử GSAP) | `assets/js/pages/home-fullscreen.js` | `DURATION`, `FADE`, `RISE` |
| Menu, header, footer (mọi trang) | `assets/js/core/layout.js` | `HEADER_HTML`, `FOOTER_HTML` |
| Sản phẩm, banner, danh mục Petshop | `assets/js/data/shop-data.js` | `PRODUCTS`, `DOG_FOOD` (sản phẩm mẫu trang Chó, `cat` = danh mục), `SHOP_BANNERS`, `SHOP_CATEGORIES` (`pets` = loài có danh mục đó) |
| Ảnh loài trong ô tròn "Mua theo thú cưng" (Petshop) | `assets/js/data/shop-data.js` | `img` trong `SHOP_PETS` |
| Cỡ ô tròn trượt ngang | Petshop: `assets/css/style.css` (160px) · Kiến thức: `assets/css/knowledge.css` (135px) | `--circle` |
| Bộ lọc trang danh sách | `assets/js/data/shop-data.js` | `LIST_FILTERS` |
| Tin thất lạc, thông báo thả rông, giấy tờ / các bước đơn nhận lại | `assets/js/data/lost-data.js` | `LOST_POSTS`, `STRAY_NOTICES` (`keepDays` = số ngày lưu giữ), `CLAIM_PROOFS`, `CLAIM_STEPS` |
| Tích hợp tra cứu PetID | `assets/js/data/petid-lookup.js` | `lookupPetId` và hướng dẫn bên dưới |
| Danh sách đại sứ, 4 nhóm đại sứ (chip lọc, nhãn thẻ, câu hỏi trong form) | `assets/js/data/ambassador-data.js` | `AMBASSADORS`, `AMB_ROLES` (`askJob` = bắt buộc ghi nghề nghiệp khi chọn nhóm) |
| 4 bài viết thật (trang chủ + Kiến thức) | `assets/js/data/data.js` | `POSTS` |
| Bài mẫu, loài, chủ đề, độ tuổi, hỏi đáp | `assets/js/data/knowledge-data.js` | `ARTICLES`, `KT_TOPICS`, `KT_FAQ` |
| Ảnh loài trong ô tròn Chó / Mèo / Chim… (trang Kiến thức) | `assets/js/data/knowledge-data.js` | `img` trong `KT_SPECIES`, `KT_GROUPS` |
| Mục nào trên menu là link thẳng (không mở mega menu) | `assets/js/data/data.js` | `NAV_ITEMS`: thêm `href` |
| Menu tài khoản trên header (khi đã đăng nhập) | `assets/js/core/layout.js` | `accountHeaderHTML` |
| Thông báo mẫu trên chuông header | `assets/js/core/layout.js` (mục 1b) | `notifList` · `NOTIF_READ_SEED` (thông báo coi như đã đọc lúc đầu) |
| Các ô thông tin cá nhân: dòng hiện, báo lỗi | `assets/js/pages/account.js` | `CARDS` |
| Mặc định quét QR (ẩn SĐT, hiện khu vực, ẩn họ tên đầy đủ) | `assets/js/pages/account.js` | `QR_DEFAULT` |
| Các bé nhận nuôi (tin mẫu), bên cho nuôi | `assets/js/data/adopt-data.js` | `ADOPT_PETS`, `ADOPT_POSTERS` |
| Câu điều kiện bắt buộc (hiện trên tin + câu người xin tự tick) | `assets/js/data/adopt-data.js` | `REQ` (`text`, `self`); mỗi bé chọn trong `reqs` |
| Các bước của đơn nhận nuôi + dòng "Tiếp theo" | `assets/js/data/adopt-data.js` | `ADOPT_APP_STEPS` |
| Câu hỏi trong form nộp đơn | `adopt-apply.html` | khối `.q` (`data-msg` = bắt buộc + câu báo lỗi) |
| Thêm 1 mục vào trang Tài khoản | `account.html` + `assets/js/pages/account.js` | khối `data-muc="…"` + `MUC` |
| 3 bé mẫu của tài khoản (dùng ở Hồ sơ thú cưng, Chuyển chủ, Đăng tin cho nuôi, Thành viên & quyền, Tra cứu PetID) | `assets/js/data/data.js` | `ACCOUNT_PETS` (chỉ Milo có `petId`) |
| Mũi tiêm, lần khám, cân nặng, giấy tờ, lịch sử mẫu của từng bé · việc sắp tới | `assets/js/pages/profile.js` (mục 1) | `PET_SAMPLE` · `TODOS` (`vac` = nút "Ghi lại" mở hộp Thêm vào sổ sức khỏe, loại Tiêm chủng). Ngày mẫu ghi bằng `relDay(±N)` (tính từ hôm nay) và `dueIn` (còn N ngày) nên "Còn N ngày / Quá hạn" luôn khớp; tên phòng khám, bác sĩ là tên giả định (`SAMPLE_CLINIC`, `SAMPLE_VET`) |
| Loại bản ghi sổ sức khỏe (nhãn, ô hiện theo loại) | `assets/js/data/pet-care-data.js` · `assets/js/pages/profile.js` (mục 4j) | `HEALTH_TYPES` · `REC_FORM` |
| Danh sách giống trong ô Giống (Tạo hồ sơ), ghi chú cỡ · xuất xứ, tên gọi khác để tìm | `assets/js/data/breed-data.js` · `assets/js/pages/profile.js` (`breedPicker`) | `BREEDS` (`true` = nhóm Phổ biến ở Việt Nam) · `BREED_EXTRA` (Lai / Chưa rõ) |
| Bài nhật ký, bản ghi thuốc / xét nghiệm mẫu từng bé | `assets/js/data/pet-care-data.js` | `CARE_SAMPLE` (ngày tính lùi từ hôm nay) |
| Hạng mục chi phí (thứ tự = màu `--cat-1…6` ở `profile.css`) · khoản chi mẫu 6 tháng | `assets/js/data/pet-care-data.js` | `EXPENSE_CATS` · `EXPENSE_PLAN` |
| Nội dung mặt trước / mặt sau Thẻ PetID, ảnh QR tải về | `assets/js/pages/profile.js` (mục 4n) | `openCard`, `qrSvg` |
| Các ô trong hộp "Sửa hồ sơ" và điều kiện kiểm tra | `pet-profile.html` (thẻ `<dialog id="pp-edit">`) + `assets/js/pages/profile.js` (mục 4i) | `PET_EDIT_FIELDS` ở `data.js` = các ô được lưu |
| Ảnh bé có sẵn · kiểm tra ảnh trước khi dùng · cách vẽ ảnh bé | `assets/js/data/data.js` · `assets/js/core/layout.js` | `PET_STOCK`, `petPhotoOk` · `petPic(p, class)` |
| Thứ tự các bé (mọi trang) | `assets/js/data/data.js` · hộp Sắp xếp ở `profile.js` (mục 4a') | `PET_ORDER_KEY`, `applyPetOrder` |
| Hộp xác nhận · toast Hoàn tác · phím tắt `/` `N` · nút trong ô trống · chia sẻ | `assets/js/core/layout.js` | `askConfirm`, `showToast(msg, { undo })`, `data-shortcut`, `data-proxy`, `shareLink` / `copyLink` |
| Hiện bước / thanh bước / nút Quay lại · Tiếp · Gửi của form nhiều bước | `assets/js/core/layout.js` | `paintSteps` (focus, tóm tắt, kiểm tra ô vẫn ở script của từng form) |
| Điều kiện kiểm tra form Chuyển chủ (tên, SĐT, email, ngày bàn giao trong 1 năm…) | `assets/js/pages/profile.js` (mục 6) | `RULES`, `STEP_FIELDS` |
| Câu hỏi trong form đăng tin cho nuôi | `adopt-post.html` | khối `.q` (`data-msg` = bắt buộc, `data-check` = kiểm tra định dạng, `data-min` = số ký tự tối thiểu) |
| Điều kiện có sẵn khi đăng tin · điều kiện "Chỉ giao trong …" theo tỉnh | `assets/js/pages/adopt.js` (mục 5) · `assets/js/data/adopt-data.js` | `BASE_REQS` · `ADOPT_AREA_REQ` |
| Các quyền của thành viên, 3 nút chọn nhanh, thành viên mẫu | `assets/js/pages/account.js` (mục 9) | `PERMS`, `PRESETS`, `SEED` |
| Nội dung 3 bước khai báo, danh sách giấy tờ cần chuẩn bị | `pet-declaration-guide.html` | khối `.gd-step`, ô `data-key` |

## Những gì đã chạy được (frontend)

- **Header:** bấm từng mục để mở mega menu, bấm ra ngoài hoặc nhấn `Esc` để đóng; menu **Hỗ trợ 24/7**.
- **Tiện ích dùng chung (`layout.js`):**
  - **Phím tắt:** `/` đặt con trỏ vào ô tìm của trang, `N` mở "thêm mới" (khoản chi, thành viên…). Không chạy khi đang gõ hoặc có hộp thoại mở.
  - **Xóa đồ tự ghi** (khoản chi, mũi tiêm, bản ghi sức khỏe, nhắc nhở, nhật ký, lần cân): xóa ngay, không hỏi lại. Toast có nút **Hoàn tác** (hoặc Ctrl/⌘ + Z) trong 7 giây, dừng đếm khi rê chuột vào.
  - **Việc ảnh hưởng người khác** (rút đơn, gỡ tin, xóa thành viên, hủy chuyển chủ, bỏ quyền chưa lưu, khôi phục cài đặt): vẫn hỏi lại, bằng hộp xác nhận cùng kiểu trang (`askConfirm`). Nút Hủy được chọn sẵn.
  - **Chia sẻ:** trên điện thoại có nút mở bảng chia sẻ của máy, máy tính thì sao chép link (tin thất lạc, thông báo thả rông).
  - **Ô "chưa có gì":** có hình minh họa (theo màu chủ đạo, chế độ tối) và nút làm việc tiếp theo (thêm bản ghi, xem tất cả loài, xóa ô tìm…).
- **Cài đặt chung (`account.html?muc=cai-dat-chung`):** vào từ menu "Xin chào" › Cài đặt chung hoặc menu trái trang Tài khoản.
  Thẻ Giao diện: **Chế độ màu** Sáng / Tối / Theo máy (theo chế độ sáng tối của điện thoại, máy tính; máy đổi là trang đổi theo),
  **Cỡ chữ** Nhỏ / Vừa / Lớn (×0,9 / ×1 / ×1,125; ô nhập luôn ≥ 16px), **Giảm chuyển động** (tắt hiệu ứng trượt, mờ dần,
  banner tự chạy, cuộn mượt). Bấm là đổi ngay, lưu trong trình duyệt, áp cho mọi trang (kể cả trang đăng nhập / đăng ký)
  và các tab đang mở. Riêng banner phủ màn hình (trang chủ, Đại sứ) đổi theo "Giảm chuyển động" khi tải lại trang.
  Giấy chứng nhận Đại sứ giữ màu giấy kem ở chế độ Tối. Chưa đăng nhập thì chưa có chỗ chỉnh (vẫn theo cài đặt đã lưu).
  **Màu chủ đạo** Xanh MyPet / Xanh biển / Tím / Hồng: đổi màu logo, nút bấm, đường link, mục đang chọn (có bảng màu riêng
  cho chế độ Tối); nhãn trạng thái (Sẵn sàng, Đã chấp nhận…) và giấy chứng nhận Đại sứ vẫn xanh lá.
  Thẻ **Trang chủ:** bấm giữ một khối rồi kéo lên / xuống để đổi thứ tự (chuột: kéo ở bất kỳ đâu trên dòng;
  điện thoại: kéo ở nút 6 chấm bên trái; bàn phím: Tab tới nút 6 chấm rồi bấm ↑ ↓), công tắc Hiện / Ẩn từng khối.
  Banner luôn ở đầu, "Lối tắt" luôn ngay dưới banner (chỉ bật / tắt được), "Gia nhập cộng đồng + chân trang" luôn ở cuối.
  Chọn 3–5 lối tắt (chọn quá 5 hoặc bỏ dưới 3 sẽ báo và không cho). Nút **Khôi phục mặc định** (hỏi lại trước khi xóa)
  đưa mọi lựa chọn về như ban đầu.
- **Lưới / Hàng** ở 5 trang danh sách (Petshop, Thú y, Nhận nuôi, Thất lạc, danh sách Kiến thức): Hàng = mỗi thẻ một dòng,
  ảnh bên trái. Mỗi trang nhớ lựa chọn riêng. Ở Thú y và Thất lạc, nút Bản đồ vẫn nằm cùng nhóm.
- **Banner trang chủ phủ kín màn hình (bản thử, dùng GSAP + Observer từ CDN):** đang ở banner mà cuộn / vuốt xuống
  (hoặc phím ↓ PageDown Space) thì nội dung hiện ngay tại chỗ banner (mờ → rõ 0,3 giây, nhích lên 40px trong 0,5 giây),
  banner được gỡ khỏi trang nên cuộn lên không lộ một phần banner. Ở đầu trang mà cuộn / vuốt lên tiếp (phím ↑ PageUp Home)
  thì banner hiện lại. Không tải được GSAP hoặc máy / menu tài khoản bật "giảm chuyển động" → trang như cũ: header + banner + lối tắt
  vừa đúng 1 màn hình. Trang Đại sứ (`ambassadors.html`) dùng chung hiệu ứng này (thanh số liệu thay cho thanh lối tắt).
  **Gỡ bản thử ở 1 trang:** xóa script nhỏ trong `<head>` và 3 thẻ `<script>` GSAP / `home-fullscreen.js` ở cuối trang đó.
- **Banner:** tự chuyển sau 5 giây, thanh gạch chạy đầy dần, bấm gạch để nhảy slide, rê chuột vào thì dừng.
  Tự dừng nếu máy hoặc menu tài khoản bật chế độ giảm chuyển động, hoặc khi tab bị ẩn.
- **Cơ sở thú y (trang chủ):** chip lọc nhanh + **Bộ lọc** (khu vực, khoảng cách, dịch vụ, loài, giờ mở cửa…).
  Lọc thật trên dữ liệu trong `data.js`; số bộ lọc đang bật hiện trên nút; hiện 4 cơ sở + nút "Xem tất cả".
- **Dịch vụ thú y (`vets.html`):** bộ lọc cột trái lọc ngay khi bấm (điện thoại: bảng trượt từ dưới lên, nút "Xem N kết quả"),
  ô tìm kiếm trên header lọc danh sách (gõ không dấu được), nút "Hà Nội" mở hộp chọn khu vực,
  chuyển Danh sách / Bản đồ vẫn giữ bộ lọc, bấm ghim → thẻ tóm tắt + Chỉ đường. Bộ lọc ghi lên link nên tải lại vẫn giữ.
  Chỉ xin quyền vị trí khi người dùng chọn khoảng cách hoặc bấm "Dùng vị trí hiện tại".
  Có khung xám khi đang tải; thêm `?demo=loi` vào link để xem trạng thái lỗi + nút Thử lại.
- **Chi tiết cơ sở (`vet-detail.html`):** giờ mở cửa hôm nay + trạng thái Đang mở / Đã đóng (tính theo giờ máy),
  lịch 7 ngày tô đậm hôm nay, bảng dịch vụ theo nhóm, nút Chỉ đường mở Google Maps. Mục Đánh giá chỉ hiện khi có đánh giá thật.
- **Đặt lịch (`vet-booking.html`):** 4 bước có báo lỗi đỏ dưới ô, khung giờ tự khóa ngoài giờ mở cửa / giờ đã qua,
  điền sẵn họ tên + SĐT từ hồ sơ người nuôi, nút gửi bị khóa khi đang gửi, màn hình xác nhận có mã yêu cầu + trạng thái "Chờ xác nhận".
  Bước 1: tích dịch vụ nào thì khung chi tiết mở ngay dưới dịch vụ đó (giá ở cơ sở đang chọn, thời gian, cần chuẩn bị gì,
  các bước); bỏ tích là đóng. Ô **Tạm tính** cộng giá các dịch vụ đã tích (hiện cả ở cột xem trước và màn hình đã gửi).
  Phẫu thuật luôn ghi "Báo giá sau khi khám". Chưa chọn cơ sở → "Chọn cơ sở để xem giá"; cơ sở chưa gửi bảng giá
  (4 cơ sở PetHealth hiện tại) → "Cơ sở chưa cập nhật giá". Chỉ 2 cơ sở mẫu có giá, kèm nhãn "Giá mẫu".
- **Hồ sơ thú cưng (`pet-profile.html`, bố cục theo PR #2):** cột trái là 3 bé (Milo, Mochi, Bông) + "Thêm thú cưng", dính khi cuộn; mỗi bé 1 dòng gọn (mọi bé đều có PetID), nhiều bé thì danh sách cuộn trong khung và từ 6 bé hiện ô tìm theo tên / giống;
  bấm bé nào thì cột phải đổi ngay sang hồ sơ bé đó. Phần đầu: ảnh (bấm để mở hộp **Ảnh của bé**: tải ảnh lên – cắt vuông 320 × 320, nén JPEG, lưu trong trình duyệt – hoặc chọn 1 trong 12 ảnh có sẵn, cùng loài lên trước; "Bỏ ảnh" về ô màu + chữ cái đầu; ảnh hiện ở mọi chỗ có ảnh bé qua `petPic()` ở `layout.js`), nhãn "PetID đã kích hoạt", mã PetID
  + nút Sao chép, nhãn "Đang chờ chủ mới xác nhận" nếu có yêu cầu chuyển chủ; 3 nút gọn (desktop: góc phải; điện thoại: 1 hàng)
  Sửa hồ sơ · Thẻ PetID (mã QR) · "Thêm ▾" (Chia sẻ với bác sĩ, Chuyển chủ / tặng, Đăng tin cho nuôi, Báo mất). 5 tab (phím ← → Home End): **Tổng quan** (4 ô số, thông tin của bé,
  Việc sắp tới + nhắc nhở, Làm nhanh, Chi phí tháng này) · **Sổ sức khỏe** (2 cột: lịch sử sức khỏe 4 loại + lọc | Sắp tới + Cân nặng;
  cân nặng = số mới nhất + chênh lệch, biểu đồ 6 lần, nhật ký cân có ngày, ghi / sửa / xóa; ≤ 1100px xếp 1 cột) · **Nhật ký** · **Hồ sơ & giấy tờ** (định danh + thẻ PetID, nhắc lịch qua SMS / Email / App, giấy tờ)
  · **Lịch sử** (mỗi lần sửa thêm 1 dòng). Chi tiết phần Chăm sóc ở mục ngay dưới.
  Hộp **Sửa hồ sơ**: tên, giống, giới tính, ngày sinh (tự tính tuổi), cân nặng, màu lông, microchip (15 số), đặc điểm, dị ứng;
  báo lỗi đỏ dưới ô. Sửa xong mọi trang dùng `ACCOUNT_PETS` thấy tên / cân nặng mới (Chuyển chủ, Đăng tin, Tra cứu PetID…).
  Nút "Ghi lại" (tẩy giun) mở hộp Thêm vào sổ sức khỏe (loại Tiêm chủng) điền sẵn, ghi xong việc tự tick. Mọi thay đổi lưu trong trình duyệt
  (`mypet_pet_edits`, `mypet_pet_records`, `mypet_pet_care`), tải lại vẫn còn; giấy tờ tải lên chỉ giữ trong lần mở trang (cần backend).
  Màn hình ≤ 900px: các bé thành hàng vuốt ngang ở trên. `my-pets.html` cũ tự chuyển sang trang này.
  Mở lại trang (không có `?pet=`) thì về bé xem lần trước (`mypet_last_pet`). **Sắp xếp** (đầu danh sách, hoặc "Thêm ▾" › Sắp xếp thứ tự các bé):
  kéo ⠿ hoặc bấm ↑ ↓, lưu `mypet_pet_order`; `data.js` áp thứ tự này cho mọi trang. Ô Giống trong Sửa hồ sơ dùng ô chọn giống như form thêm bé.
  Sửa cân nặng trong Sửa hồ sơ thì thêm (hoặc thay) lần cân hôm nay. "Thêm ▾" › Báo mất mở form báo mất chọn sẵn bé đang xem.
  **Chăm sóc (bổ sung theo app MyPet):**
  - **Sổ sức khỏe** (thay tab "Sức khỏe & tiêm phòng"): "Lịch chăm sóc sắp tới" (nhắc nhở chưa xong, mũi sắp đến hạn / quá hạn,
    thuốc đang dùng) + "Lịch sử sức khỏe" gộp 4 loại **Tiêm chủng · Khám bệnh · Thuốc · Xét nghiệm**, chip lọc có đếm số,
    bản ghi tự thêm (có ngày thật) lên đầu, xóa được. Hộp "+ Thêm bản ghi" dùng chung cho 4 loại: chọn loại thì nhãn / ô đổi theo
    (thuốc: ngày bắt đầu – kết thúc + liều dùng; xét nghiệm: kết quả). Tiêm chủng vẫn lưu ở `mypet_pet_records` như trước
    (nút "Ghi lại" ở Việc sắp tới mở hộp này, loại Tiêm chủng). Cân nặng ở cột phải: mỗi lần cân có ngày (chọn được ngày đã qua), sửa / xóa được, kể cả lần cân mẫu; cân nặng trên hồ sơ theo lần cân mới nhất.
  - **Nhắc nhở:** "+ Tạo nhắc nhở" (thẻ Việc sắp tới, Sổ sức khỏe): giờ nhắc phải sau bây giờ, việc cần nhắc (có gợi ý), ghi chú;
    hiện đầu Việc sắp tới với nhãn hạn (Hôm nay / Ngày mai / Còn N ngày / Quá hạn), tick xong, Sửa / Xóa.
    Mỗi việc là 1 hàng gọn (tên việc, "Hạn dd/mm · Còn N ngày" tô màu theo mức gấp); việc đã xong gom vào nút "Xem việc đã xong (N)".
    Hộp ghi rõ đang nhắc qua kênh nào (theo công tắc "Nhắc lịch qua", nút "Đổi cách nhắc"). Bản demo không gửi SMS / Email thật.
  - **Nhật ký:** "+ Viết nhật ký": ngày giờ (không sau bây giờ), tiêu đề, ảnh (cắt vuông 520 × 520, nén JPEG, lưu cùng bài), nội dung.
    Mới nhất ở trên, bài tự viết có Sửa / Xóa. Bộ nhớ trình duyệt đầy → báo và không mất bài.
  - **Thẻ PetID & mã QR** (nút ở phần đầu hồ sơ + thẻ Định danh; 3 nút gọn: Mặt sau / Tải QR / Sao chép link): mặt trước giống thẻ trong app
    (tên, giới tính, ngày sinh, giống / loài, mã PetID), "Xem mặt sau" lật thẻ ra mã QR mở `petid-lookup.html?code=…`
    (quét ra đúng hồ sơ Milo). Tải mã QR (PNG), Sao chép link tra cứu. QR tạo trên trình duyệt bằng `qrcode-generator` 1.4.4 (unpkg, có SRI);
    không tải được thì mặt sau báo lỗi và khóa nút tải. QR luôn màu tối trên nền trắng (cả chế độ Tối).
  - **Ô "Chi phí tháng này"** ở Tổng quan: tổng của bé trong tháng, so với tháng trước, thanh chia theo hạng mục + danh sách, link sang trang Chi phí nuôi.
  Lưu trong `mypet_pet_care` (nhật ký, nhắc nhở, bản ghi khám / thuốc / xét nghiệm).
- **Lịch chăm sóc (`pet-calendar.html`):** chung cho mọi bé, chỉ để xem (thêm / sửa ở hồ sơ từng bé). Xem Tuần / Tháng, ‹ ›, "Hôm nay", lọc Tất cả bé / từng bé. (khác app: app xem từng tháng, web có thêm tổng quan nhiều tháng).
  Chọn 1 ngày từ hôm nay trở đi → nút "+ Nhắc nhở ngày này" mở hồ sơ bé với hộp Tạo nhắc nhở điền sẵn ngày đó, 9:00 (`?nhac=yyyy-mm-dd`).
  Thanh chọn tháng (‹ 3 tháng ›, không đi quá tháng này, lùi tối đa 2 năm) hoặc "Toàn bộ thời gian" (có trung bình / tháng); lọc Tất cả bé / từng bé.
  Thẻ **Tổng chi** (so với tháng trước) + **Theo hạng mục** (thanh chia phần + tên, %, số tiền), **6 tháng gần nhất** (cột 1 màu,
  tháng đang xem đậm; bấm cột để chuyển tháng, rê / Tab hiện số), **Theo thú cưng** (bấm để lọc bé). Danh sách khoản chi mới nhất trước, mỗi khoản 1 dòng
  (ngày · tên · hạng mục · bé · số tiền), 10 khoản / trang; đổi tháng / bé thì về trang 1.
  Hộp Thêm / Sửa: số tiền tự thêm dấu chấm (1.000 – 100.000.000 đ), nội dung, hạng mục, bé, ngày (không sau hôm nay), ghi chú;
  thêm khoản thuộc tháng khác thì tự chuyển sang tháng đó. Khoản mẫu (6 tháng gần nhất, tính lùi từ hôm nay) hiện như khoản thường;
  sửa khoản mẫu = tạo khoản của bạn thay thế. Bộ lọc ghi lên link. Lưu trong `mypet_expenses`.
  Ô tìm (nội dung, ghi chú, hạng mục, tên bé). Trong hộp Sửa có "Ghi lại hôm nay" (tạo khoản mới giống hệt, ngày hôm nay).
  **Xuất CSV** đúng các khoản đang xem (có BOM cho Excel; ô bắt đầu bằng = + - @ được thêm `'` để Excel không chạy như công thức).
- **Tài khoản (`account.html`, mục Thông tin cá nhân):** menu trái (ảnh, tên, SĐT + các mục; mục chưa làm ghi "Sắp có";
  màn hình ≤ 900px thành hàng tab vuốt ngang). 5 ô: Thông tin cơ bản (ảnh đại diện, họ tên, ngày sinh, giới tính),
  Liên hệ (SĐT đã xác minh, email), Địa chỉ (tỉnh + phường / xã, không có quận / huyện), Người liên hệ khẩn cấp,
  Khi ai đó quét QR PetID (3 công tắc bật / tắt là lưu ngay + khung "Người quét sẽ thấy").
  Bấm **Sửa** → chỉ ô đó thành form, Lưu / Hủy (`Esc` = Hủy), báo lỗi đỏ dưới ô; lưu xong tên / ảnh trên header đổi theo.
  Đổi SĐT phải qua mã OTP (demo: 6 số bất kỳ, "Gửi lại mã" sau 60 giây). Ảnh đại diện được cắt vuông, thu về 192px rồi lưu.
  Chưa đăng nhập → hiện khối "Bạn chưa đăng nhập" + nút Đăng nhập. Không thu số CCCD.
- **Nhận nuôi – phía người xin (`adopt.html`, `adopt-detail.html`, `adopt-apply.html`, `account.html?muc=don-nhan-nuoi`):**
  danh sách lọc theo loài, khu vực + "Bộ lọc" (tuổi, giới tính, sức khỏe, hợp với trẻ / chó / mèo, không phí), mọi bộ lọc ghi lên link (`?loai=meo&tuoi=non&suc-khoe=vaccinated&tat-ca=1`…);
  mặc định chỉ hiện bé "Sẵn sàng tìm chủ". Trang chi tiết: ảnh bên trái (nhãn trạng thái ở góc ảnh); bên phải là 6 tab
  **Tổng quan** (tên, loài, khu vực, tiêm / triệt sản / PetID, bên cho nuôi) · Chi phí hằng tháng · Y tế (kèm phí hỗ trợ) ·
  Vệ sinh & sinh hoạt · Sức khỏe & tính cách · Câu chuyện (phím ← → chuyển tab); dưới các tab là khối cố định
  Nộp đơn / Lưu (♡) / Chia sẻ / số người đã nộp. Máy tính: cả khung vừa 1 màn hình dưới header (ảnh co theo chiều cao,
  màn thấp < 700px tự thu gọn; tab dài thì cuộn trong vùng tab); không đủ chỗ cho 6 tab thì hàng tab cuộn ngang, mép mờ.
  Bên dưới: quy trình 5 bước. Không còn khung "Điều kiện bắt buộc" ở trang này (vẫn hiện + chặn cứng ở bước 1 form).
  Điện thoại có nút "Nộp đơn" dính đáy màn hình. Nút nộp đơn đổi theo tình huống: bé chưa sẵn sàng → khóa;
  đã nộp → "Xem đơn của bạn"; chưa đăng nhập → sang `login.html` rồi quay lại form.
  Form 3 bước (Bạn & tài chính → Chỗ ở & chăm sóc → Cam kết & gửi) **chặn cứng**: chưa tick đủ điều kiện bắt buộc / chưa trả lời câu bắt buộc thì không sang bước sau
  (báo lỗi đỏ, con trỏ nhảy tới câu đầu tiên bị thiếu); câu an toàn đổi theo loài (mèo → lưới, chó → cổng rào);
  đi thuê → thêm ô "chủ nhà đã đồng ý"; bé chưa triệt sản → thêm cam kết triệt sản; điền sẵn từ hồ sơ người dùng;
  bước 3 gom phần không bắt buộc (kinh nghiệm, PetID, lời nhắn…) + cam kết + tóm tắt để xem lại. **Phí hỗ trợ** chỉ là mức bên cho nuôi đề xuất, hai bên tự thỏa thuận, MyPet không thu hộ.
  Gửi xong có mã đơn `NN-…`; trang Tài khoản › Đơn nhận nuôi có thanh 4 bước (Chờ xem xét → Đang trao đổi →
  Được chấp nhận → Đã hoàn tất), Rút đơn, và nút "Demo: sang bước tiếp" (vì chưa làm phía bên cho nuôi).
  Mỗi bé chỉ nộp 1 đơn (rút rồi thì nộp lại được). Tin và tên bên cho nuôi `[ … ]` là dữ liệu mẫu.
- **Nhận nuôi – đăng tin cho nuôi (`adopt-post.html`, cần đăng nhập):** form 3 bước (Bé & khu vực → Chăm sóc & tính cách →
  Điều kiện & phí) chọn 1 trong 3 bé của tài khoản; bé đang có tin thì bị khóa, kèm link "Tin bạn đang đăng".
  Tỉnh / phường điền sẵn từ hồ sơ người dùng. Cột phải là **thẻ xem trước** đổi ngay khi gõ. Câu bắt buộc chặn cứng như form nộp đơn
  (tính cách, câu chuyện ≥ 20 ký tự…); phí hỗ trợ không bắt buộc, tối đa 5.000.000 đ, gõ phí thì hiện ô ghi chú phí.
  Điều kiện: 5 câu có sẵn + "Chỉ giao trong [tỉnh]" + tự thêm câu riêng. Đăng xong tin hiện **đầu tiên** ở `adopt.html` với nhãn
  "Tin của bạn"; trang chi tiết có nút "Gỡ tin" (hỏi lại trước khi gỡ) và không cho tự nộp đơn vào tin của mình.
  Lưu trong `localStorage` `mypet_adopt_my_posts`.
- **Chuyển chủ / tặng (`pet-transfer.html`, cần đăng nhập):** 3 bước Chọn bé → Chủ mới → Xem lại & gửi, cột phải xem trước bé. Không hỏi "chủ mới đã có tài khoản chưa": MyPet tự tra theo số điện thoại (có tài khoản → gửi vào tài khoản, hiện tên đã che "Trần Minh C***"; chưa có → tin nhắn mời). Số mẫu có tài khoản: 0987 654 321, 0912 345 678.
  Kiểm tra: SĐT 10 số bắt đầu bằng 0 và không trùng SĐT của bạn; email không bắt buộc, không trùng email của bạn;
  ngày bàn giao từ hôm nay tới 1 năm sau (theo giờ máy, không lệch múi giờ); phải tick ô đồng ý. Nhấn Enter giữa form = sang bước sau
  (không gửi luôn). Gửi xong có mã `TR-…` (nút sao chép), nút "Hủy yêu cầu"; bé đang chờ hiện dòng nhắc ở bước 1, gửi lại cho
  cùng bé thì thay yêu cầu cũ. Bản demo chỉ lưu yêu cầu (`mypet_transfers`), chưa chuyển hồ sơ thật.
- **Thành viên & quyền (`account.html?muc=thanh-vien`):** mời người cùng chăm bé bằng email (+ tên gọi; báo lỗi khi trống,
  sai định dạng, trùng email của bạn hoặc đã mời). Danh sách có dòng Chủ nuôi + từng thành viên (Chờ nhận lời / Đã nhận lời,
  nút "Demo: đã nhận lời"). "Sửa quyền" mở bảng từng bé × Xem / Thêm / Sửa / Xóa (tick Thêm / Sửa / Xóa tự tick Xem; bỏ Xem
  thì bỏ hết), 3 nút chọn nhanh, Lưu / Hoàn tác, Xóa thành viên. Đổi mà chưa lưu → hỏi lại khi chuyển người hoặc rời trang.
  1 thành viên mẫu `[Người cùng chăm]`; xóa hết thì không tự tạo lại. Lưu trong `mypet_members`.
- **Tra cứu PetID (`petid-lookup.html`):** gõ / dán mã hoặc link, quét QR / mã vạch (xem mục "Tích hợp tra cứu PetID").
  Nút "Thử mã mẫu của Milo" → hiện ảnh, loài, giống, màu, đặc điểm, nhãn "Dữ liệu mẫu" và phần Chủ nuôi theo cài đặt quét QR
  (bật hiện SĐT thì có nút Gọi). Mã sai → "Không tìm thấy".
- **Hướng dẫn khai báo với phường / xã (`pet-declaration-guide.html`):** 3 bước bấm để mở / đóng, link sang hồ sơ thú cưng,
  chuyển chủ và Cổng Dịch vụ công. Cột phải: 7 giấy tờ cần chuẩn bị, tick là lưu (`mypet_declare_checklist`), thanh tiến độ,
  nút "In danh sách" (chỉ in khung danh sách) và "Làm lại". Nội dung là hướng dẫn chung, cần kiểm tra lại với phường / xã.
- **Form nhận tin:** kiểm tra định dạng email và ô đồng ý.
- **Petshop:** banner đổi slide, "Mua theo thú cưng" là hàng ô tròn ảnh to trượt ngang (giống Kiến thức), đồng hồ Flash sale,
  tab "Gợi ý hôm nay" + Xem thêm. Bấm 1 loài → trang của loài đó ("Mua sắm cho chó"): thanh Danh mục riêng của loài
  (5 mục + mũi tên kéo ra phần còn lại; bấm để lọc, bấm lại để bỏ; ghi lên link), bộ lọc bên trái
  (Hợp với Milo, độ tuổi, kích cỡ, Freeship, giảm giá). Bản demo mới có sản phẩm mẫu cho Chó; loài khác báo "chưa có sản phẩm mẫu".
  Trang sản phẩm: chọn khối lượng/hương vị, số lượng, thêm vào giỏ.
- **Thất lạc:** 3 tab (chuẩn ARIA, phím ←/→); tab, loài và kiểu xem Bản đồ ghi lên link (`?tab=tha-rong&loai=meo&xem=ban-do`): **Thất lạc** lọc theo loài, chuyển Lưới/Hàng/Bản đồ;
  **Thả rông** là thông báo của đơn vị tiếp nhận (UBND phường, xã) có nhãn "Thông báo chính quyền", hạn nhận lại, trạng thái
  Đang chờ chủ nhận / Chủ đã nhận lại / Hết hạn (dữ liệu mẫu, ghi rõ "đơn vị mẫu", không phải thông báo thật);
  **Tin của tôi** (cần đăng nhập) gom tin bạn đăng + đơn nhận lại, dùng chung với Tài khoản › Tin thất lạc của tôi.
  Form báo mất / nhặt được 4 bước có kiểm tra ô bắt buộc, bản xem trước cập nhật khi gõ; form báo mất liệt kê mọi bé của tài khoản (có ảnh, `?pet=` chọn sẵn); gửi xong tin được lưu (`mypet_lost_mine`)
  và hiện đầu danh sách với nhãn "Tin của bạn". Trang tin: báo "Tôi đã thấy bé", sao chép link, in tờ rơi; nút "Đã tìm thấy bé"
  chỉ hiện với tin của chính bạn. Trang thông báo thả rông: đơn nhận lại (chọn bé từ hồ sơ, giấy tờ chứng minh, ngày đến nhận
  trong hạn, cam kết), mỗi thông báo 1 đơn còn hiệu lực; đơn đi qua Chờ xác minh → Đã hẹn nhận → Đã nhận lại bé ("Demo: sang bước tiếp").
- **Kiến thức:** bấm "Kiến thức" trên menu → trang chính (không banner): 1 khối (không khung viền) gồm
  "Khám phá theo loài" (ô tròn ảnh 135×135, chỉ ghi tên, trượt ngang; thiếu chỗ thì hiện nút ‹ ›, điện thoại vuốt tay)
  + Bài viết mới; "Dành cho bé nhà bạn" chỉ hiện khi đã đăng nhập, chọn bé → gợi ý bài đúng loài, độ tuổi
  (demo: đăng nhập ở `login.html` hoặc thêm `?dangnhap=1` vào link); hỏi đáp bấm để mở. Trên máy tính khối Loài + Bài viết mới
  giãn kín màn hình (thẻ bài nhỏ cao tối thiểu 150px nên màn hình thấp dưới ~820px phải cuộn nhẹ). Bấm 1 loài → trang loài: thanh chủ đề kiểu "Lối tắt" ở trang chủ, hiện 5 chủ đề, mũi tên nhỏ ở mép dưới
  kéo ra 3 chủ đề còn lại (bấm chủ đề để lọc, bấm lại để bỏ, số bài tính theo loài đang xem); không có chip loài / độ tuổi;
  ghi bộ lọc lên link, "Xem thêm" 8 bài / lần.
  Trang bài viết có mục lục (dính bên phải; màn hình hẹp chuyển lên đầu bài), sản phẩm Petshop liên quan, bài liên quan,
  nút "Bài này có hữu ích?". 15 bài mẫu, mọi nội dung y tế (thân bài, câu trả lời hỏi đáp) là `[placeholder]`
  chờ bác sĩ thú y MyPet cung cấp.
- Responsive: trên điện thoại các khối tự xếp lại, menu tầng 2 vuốt ngang được.

## Nguồn ảnh

Ảnh trong `assets/images/pets/` lấy từ [Unsplash](https://unsplash.com), dùng theo [Unsplash License](https://unsplash.com/license) (miễn phí, không bắt buộc ghi nguồn; ghi lại để tiện tra cứu). Đã cắt vuông 320 × 320.

| File | Tác giả | Ảnh gốc |
|---|---|---|
| `cho-golden.jpg` | Victor G | https://unsplash.com/photos/x5oPmHmY3kQ |
| `cho-corgi.jpg` | Alvan Nee | https://unsplash.com/photos/rRhnANi1yb0 |
| `cho-pug.jpg` | charlesdeluvio | https://unsplash.com/photos/K4mSJ7kc0As |
| `cho-nho.jpg` | Karsten Winegeart | https://unsplash.com/photos/nwe2qgAhT4k |
| `meo-trang-nau.jpg` | Zoë Gayah Jonker | https://unsplash.com/photos/G7kUPmzi80E |
| `meo-cam.jpg` | Kabo | https://unsplash.com/photos/ng9yenZfeuI |
| `meo-den-trang.jpg` | Paul Hanaoka | https://unsplash.com/photos/o6RbK3y7mK4 |
| `tho-xam.jpg` | Janan | https://unsplash.com/photos/302xfiIGOfE |
| `tho-trang-nau.jpg` | Sandy Millar | https://unsplash.com/photos/kKAaCeGf5wY |
| `hamster.jpg` | Ricky Kharawala | https://unsplash.com/photos/adK3Vu70DEQ |
| `bo-u.jpg` | Jack Catalano | https://unsplash.com/photos/6aY_0S-epZQ |
| `vet.jpg` | Zdeněk Macháček | https://unsplash.com/photos/OlKkCmToXEs |