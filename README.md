# MyPet – bản đề xuất giao diện (prototype)

Bản thử UI/UX cho nền tảng chăm sóc thú cưng MyPet, dựa trên app [mypet.com.vn](https://mypet.com.vn/app) và chuyển thể cho web.
Chỉ có **lớp giao diện**: HTML/CSS/JavaScript thuần, không build, không framework, không máy chủ.
Mọi dữ liệu là dữ liệu mẫu, lưu trong `localStorage` của trình duyệt; chỗ nào sau này gọi API đều có ghi chú `BACKEND:` trong code.

**Xem trực tiếp:** https://lhduc04.github.io/mypet-home/ (GitHub Pages, nhánh `main`)

## Chạy trên máy

Mở `index.html` bằng trình duyệt là chạy. Muốn dùng camera ở trang Tra cứu PetID thì cần HTTPS hoặc `localhost`, ví dụ:

```
python -m http.server 8000      # rồi mở http://localhost:8000
```

3 thư viện tải từ CDN: GSAP (banner phủ màn hình ở trang chủ, Đại sứ), `html5-qrcode` (quét mã), `qrcode-generator` (mã QR trên thẻ PetID). Không tải được thì trang vẫn chạy, chỉ phần đó tắt hoặc báo lỗi.

## Thử nhanh

| Muốn | Làm |
|---|---|
| Vào trạng thái đã đăng nhập | Thêm `?dangnhap=1` vào link bất kỳ (`?dangnhap=0` = đăng xuất), hoặc ở `login.html` nhập SĐT / email đúng định dạng + mật khẩu bất kỳ |
| Tra cứu PetID mẫu | `petid-lookup.html`, nút "Thử mã mẫu của Milo"; hoặc `?code=MP-6FB9E274928FF98F670CFF6AA342BBB8` |
| Tra số microchip mẫu | `985141004567891` (trên MyPet) · `956000012345678` (nơi khác) · `900164000123456` (nhiều nơi) · `977200009876543` (chưa đăng ký) |
| Chuyển chủ cho người đã có tài khoản | SĐT mẫu `0987 654 321` hoặc `0912 345 678` |
| Xem trạng thái lỗi danh sách thú y | `vets.html?demo=loi` |
| OTP (đổi SĐT, đăng ký) | 6 số bất kỳ |
| Xóa sạch dữ liệu demo | Xóa `localStorage` của trang (DevTools › Application). "Khôi phục mặc định" trong Cài đặt chung chỉ đưa giao diện về ban đầu |

## Các trang

| Khu | Trang |
|---|---|
| Trang chủ | `index.html` |
| Hồ sơ thú cưng | `pet-profile.html` (`?pet=…`), `add-pet.html`, `pet-transfer.html`, `pet-calendar.html`, `pet-expenses.html`, `my-pets.html` (chỉ chuyển hướng sang `pet-profile.html`) |
| PetID | `petid-lookup.html` (`?code=…`), `pet-declaration-guide.html` |
| Thất lạc | `lost.html` (`?tab=tha-rong\|cua-toi`), `lost-report.html`, `found-report.html`, `lost-detail.html`, `stray-detail.html` |
| Nhận nuôi | `adopt.html`, `adopt-detail.html`, `adopt-apply.html`, `adopt-post.html` |
| Thú y | `vets.html`, `vet-detail.html`, `vet-booking.html` |
| Petshop | `petshop.html`, `petshop-list.html`, `product.html` |
| Kiến thức | `knowledge.html`, `knowledge-list.html`, `article.html` |
| Cộng đồng | `ambassadors.html` |
| Tài khoản | `account.html` (`?muc=thanh-vien\|don-nhan-nuoi\|tin-that-lac\|cai-dat-chung`), `login.html`, `register.html`, `register-partner.html`, `forgot-password.html` |
| Thử nghiệm (chưa có link tới) | `pet-profile-experimental.html`, `account-members.html` |

Báo mất, nộp đơn / đăng tin nhận nuôi, chuyển chủ cần đăng nhập (chưa đăng nhập → `login.html?next=…` rồi quay lại). Báo nhặt được thì không cần, để người nhặt không bị chặn.

## Cấu trúc code

```
*.html                  Mỗi trang 1 file, header/footer để trống cho layout.js chèn
assets/
├── css/
│   ├── style.css       Dùng chung: biến màu, nút, header, footer, chế độ Tối, màu chủ đạo
│   └── <khu>.css       CSS riêng từng khu (profile, lost, adopt, vets, petshop, knowledge, account, auth…)
├── js/
│   ├── core/           prefs.js (cài đặt giao diện, nạp đầu tiên) · layout.js (header, footer, hàm dùng chung) · clinic.js (thẻ cơ sở thú y)
│   ├── data/           Dữ liệu mẫu, sau này thay bằng API: data.js, pet-data.js, pet-care-data.js, breed-data.js,
│   │                   lost-data.js, adopt-data.js, shop-data.js, knowledge-data.js, ambassador-data.js, petid-lookup.js
│   └── pages/          Script riêng từng khu (profile.js, lost.js, adopt.js, vets.js, account.js, auth.js…)
└── images/             banners/ · pets/ (12 ảnh bé có sẵn, nguồn ở cuối file)
```

**Thứ tự script ở cuối mỗi trang:** `data.js` → `layout.js` → các file dữ liệu → script của trang.
`prefs.js` nằm trong `<head>` trước `style.css` để mở trang ở chế độ Tối không bị nháy trắng.
4 trang đăng nhập / đăng ký chỉ dùng `auth.js`, không nạp `layout.js`.

**`<body data-page="…">`** cho `layout.js` biết đang ở khu nào để tô sáng menu: `home`, `profile`, `petid`, `lost`, `congdong`, `thuy`, `petshop`, `kienthuc`, `account`.

**Hàm dùng chung trong `layout.js`:** `$`, `$$`, `esc` (luôn dùng khi chèn chữ vào HTML), `icon`, `Account` (đăng nhập giả lập, thông tin người nuôi), `Cart`, `petPic`, `showToast(msg, { undo })`, `askConfirm`, `shareLink` / `copyLink`, `paintSteps` (form nhiều bước), `loginUrl(next)`.
Thuộc tính tiện dụng: `data-shortcut="search|new"` (phím `/` và `N`), `data-proxy="<selector>"` (nút trong ô trống bấm hộ nút chính của trang).

## Quy ước

- **Màu:** dùng biến ở đầu `style.css`, không viết mã màu thẳng (`--surface` cho nền thẻ, `--btn` cho nút, `--white` chỉ cho chữ trắng trên nền màu). Nhãn trạng thái luôn xanh lá thì dùng `--ok…`.
- **Cỡ chữ:** viết `font-size: calc(14px * var(--fs));` để theo cài đặt cỡ chữ.
- **Xóa:** đồ người dùng tự ghi (khoản chi, nhật ký, mũi tiêm…) xóa ngay + toast Hoàn tác; việc ảnh hưởng người khác (rút đơn, gỡ tin, xóa thành viên…) hỏi lại bằng `askConfirm`.
- **Mọi thú cưng của tài khoản đều có PetID**, cấp ngay khi tạo hồ sơ. Tin nhận nuôi / thất lạc (thú của người khác) có cờ PetID riêng.
- **Dữ liệu mẫu:** tên đơn vị chính quyền ghi "(đơn vị mẫu)"; không nêu mức phạt như sự thật; nội dung y tế để `[placeholder]` chờ bác sĩ duyệt.
- **Ô còn chờ nghiệp vụ** viết dạng `[ … ]` (ví dụ phí PetID, thông tin pháp lý ở footer).

## Kết nối backend

Mỗi file trong `assets/js/data/` là một adapter giả lập: giữ đúng hình dạng kết quả API mong muốn, nên thay bằng `fetch` mà không phải sửa trang. Tìm `BACKEND:` trong code để thấy từng điểm cần nối.

**Tra cứu PetID / microchip** (`lookupPetId(code)` trong `assets/js/data/petid-lookup.js`) trả về Promise với một trong các kết quả:

- `{ status: 'found', via: 'petid' | 'chip', pet: { name, species?, breed?, sex?, age?, color?, marks?, petId?, photo?, verified?, lost?, owner?: { name, phone, area } } }`. Ô rỗng trong `owner` = chủ nuôi chọn không hiện.
- `{ status: 'chip-elsewhere', chip: { number, format, generic, registries: [{ id, name, region, url, foundUrl, updatedAt }] } }`. Không kèm thông tin chủ; `url` chỉ nhận `https://`.
- `{ status: 'chip-unregistered', chip: { number, format, manufacturer: { name, url } } }`
- `{ status: 'not-found' }` · `{ status: 'unavailable' }` · lỗi mạng / phản hồi sai → reject (giao diện cho thử lại).

Mã hợp lệ: `MP-` + 32 ký tự hex, hoặc số chip 15 số (ISO), 9 số, 10 ký tự chữ + số.
**Quyền riêng tư do backend thực thi:** chỉ trả các trường chủ nuôi cho phép (SĐT chỉ khi bật, khu vực chỉ tới phường / xã + tỉnh); không bao giờ trả số nhà, email, số microchip hay hồ sơ sức khỏe. QR và mã vạch được đọc ngay trên trình duyệt, không gửi ảnh lên server.

## Đóng góp

- Làm trên nhánh `feature/…`, `fix/…`, `docs/…` tách từ `main`; mở PR vào `main`.
- Commit theo Conventional Commits, viết bằng tiếng Anh (`feat: …`, `fix: …`, `docs: …`); chữ trên giao diện giữ tiếng Việt.
- File dùng xuống dòng CRLF.
- Thêm hoặc đổi tên trang thì cập nhật bảng "Các trang" ở trên.

## Nguồn ảnh

Ảnh trong `assets/images/pets/` lấy từ [Unsplash](https://unsplash.com), dùng theo [Unsplash License](https://unsplash.com/license), cắt vuông 320 × 320.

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
