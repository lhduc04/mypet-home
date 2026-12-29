/* =========================================================
   DỮ LIỆU – TRANG ĐẠI SỨ MYPET
   AMBASSADORS chép từ mypet.com.vn/dai-su (API /api/v1/ambassadors/public, trang 1, hasMore = false), lấy ngày 29/12/2026.
   Giữ nguyên thứ tự, tên, tiêu đề, khu vực, tiểu sử, link Facebook như nguồn; không tự thêm.
   Ảnh chân dung tải từ nguồn, cắt sẵn khung 3:4 (assets/images/ambassadors/<id>.jpg). id = 2 số cuối mã nguồn demo_amb_20261111_XX.
   facebook null = nguồn không có. Bản thật lấy từ API backend.
   ========================================================= */
// Nhóm đại sứ (giống app MyPet): dùng cho chip lọc, nhãn trên thẻ đại sứ, câu hỏi "Nhóm đại sứ" trong form đăng ký và mẫu giấy chứng nhận.
// desc = 1 dòng giải thích dưới tên nhóm trong form. askJob = bắt buộc ghi nghề nghiệp / chuyên môn khi chọn nhóm này.
// cert = mẫu giấy chứng nhận của nhóm: title, short (góc trên phải), tag (danh hiệu), code (tiền tố số hiệu), seal (chữ trên dấu niêm),
//   desc (câu ghi nhận), emblem (nét vẽ SVG 24×24 trên dấu niêm, hằng do repo viết → chèn thẳng). Màu từng nhóm: [data-cert] trong ambassador.css.
//   Danh hiệu, tiền tố số hiệu là đề xuất thiết kế, MyPet chốt lại.
const AMB_ROLES = [
  { id: 'cong-dong', label: 'Đại sứ cộng đồng', desc: 'Kết nối người nuôi quanh bạn: tìm bé thất lạc, nhận nuôi, chiến dịch.',
    cert: { title: 'Đại sứ Cộng đồng', short: 'Cộng đồng', tag: 'Người kết nối', code: 'DS-CĐ', seal: 'CỘNG ĐỒNG',
      desc: 'là Đại sứ Cộng đồng MyPet, ghi nhận những đóng góp trong việc kết nối người nuôi: tìm bé thất lạc, kết nối nhận nuôi và lan tỏa các chiến dịch cộng đồng.',
      emblem: '<circle cx="12" cy="6" r="2.6"/><circle cx="5.5" cy="17" r="2.6"/><circle cx="18.5" cy="17" r="2.6"/><path d="M10.6 8.3 7 14.7M13.4 8.3l3.6 6.4M8.1 17h7.8"/>' } },
  { id: 'chuyen-mon', label: 'Đại sứ chuyên môn', desc: 'Bác sĩ thú y, huấn luyện viên, groomer… chia sẻ kiến thức chăm sóc đúng.', askJob: true,
    cert: { title: 'Đại sứ Chuyên môn', short: 'Chuyên môn', tag: 'Người dẫn đường', code: 'DS-CM', seal: 'CHUYÊN MÔN',
      desc: 'là Đại sứ Chuyên môn MyPet, ghi nhận những đóng góp trong việc chia sẻ kiến thức chăm sóc thú cưng đúng cách tới cộng đồng người nuôi.',
      emblem: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M12 8v7M8.5 11.5h7"/>' } },
  { id: 'du-lich', label: 'Đại sứ du lịch & trải nghiệm', desc: 'Giới thiệu điểm đến, quán, nơi lưu trú thân thiện với thú cưng.',
    cert: { title: 'Đại sứ Du lịch & Trải nghiệm', short: 'Du lịch', tag: 'Nhà thám hiểm', code: 'DS-DL', seal: 'DU LỊCH',
      desc: 'là Đại sứ Du lịch & Trải nghiệm MyPet, ghi nhận những đóng góp trong việc giới thiệu điểm đến, quán và nơi lưu trú thân thiện với thú cưng.',
      emblem: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>' } },
  { id: 'sang-tao', label: 'Đại sứ sáng tạo', desc: 'Nghệ sĩ, nhà sáng tạo nội dung lan tỏa việc nuôi có trách nhiệm.',
    cert: { title: 'Đại sứ Sáng tạo', short: 'Sáng tạo', tag: 'Người kể chuyện', code: 'DS-ST', seal: 'SÁNG TẠO',
      desc: 'là Đại sứ Sáng tạo MyPet, ghi nhận những đóng góp trong việc lan tỏa văn hóa nuôi thú cưng có trách nhiệm qua nội dung sáng tạo.',
      emblem: '<path d="M12 3l6 7-6 11-6-11z"/><circle cx="12" cy="11" r="1.6"/><path d="M12 12.6V21"/>' } }
];
// Nhóm trên nguồn: COMMUNITY → cong-dong, EXPERT → chuyen-mon, TRAVEL → du-lich, CREATOR → sang-tao
const AMBASSADORS = [
  { id: '05', name: 'Trung Đinh', role: 'du-lich', area: 'Thành phố Hà Nội',
    headline: 'Trải nghiệm ngoài trời cùng thú cưng',
    bio: 'Trung Đinh đồng hành cùng MyPet với chủ đề trải nghiệm ngoài trời cùng thú cưng. Một chuyến đi vui bắt đầu từ việc chọn cung đường vừa sức, chuẩn bị nước uống và chỗ nghỉ, rồi điều chỉnh lịch trình theo nhịp của bé.',
    photo: 'assets/images/ambassadors/05.jpg', facebook: 'https://www.facebook.com/dinhmanhtrung1808' },
  { id: '10', name: 'Đinh Mạnh Đức', role: 'cong-dong', area: 'Cần Thơ',
    headline: 'Kết nối cộng đồng người yêu thú cưng',
    bio: 'Đinh Mạnh Đức đại diện cho chủ đề kết nối cộng đồng người yêu thú cưng. Một cuộc trò chuyện hay buổi gặp gỡ có thể giúp người nuôi trao đổi kinh nghiệm thực tế, hỗ trợ nhau khi cần và làm quen với những người có cùng mối quan tâm.',
    photo: 'assets/images/ambassadors/10.jpg', facebook: null },
  { id: '09', name: 'Phạm Văn Sỹ', role: 'chuyen-mon', area: 'Cần Thơ',
    headline: 'Chia sẻ kiến thức chăm sóc cơ bản',
    bio: 'Phạm Văn Sỹ đồng hành cùng MyPet với chủ đề chia sẻ kiến thức chăm sóc cơ bản. Nội dung tập trung vào những việc người nuôi có thể làm hằng ngày: theo dõi ăn uống, giữ vệ sinh, ghi nhớ lịch tiêm và nhận biết khi nào cần hỏi bác sĩ thú y.',
    photo: 'assets/images/ambassadors/09.jpg', facebook: 'https://www.facebook.com/pham.van.sy.875577' },
  { id: '08', name: 'Katies Nguyễn', role: 'sang-tao', area: 'Thành phố Hà Nội',
    headline: 'Hoạt động vì cộng đồng nuôi thú cưng trách nhiệm và văn minh',
    bio: 'Katies Nguyễn đồng hành cùng MyPet với chủ đề xây dựng cộng đồng nuôi thú cưng có trách nhiệm và văn minh. Từ việc dọn vệ sinh, kiểm soát thú cưng ở nơi công cộng đến tôn trọng người xung quanh, mỗi thói quen nhỏ đều góp phần tạo nên một không gian chung dễ chịu hơn.',
    photo: 'assets/images/ambassadors/08.jpg', facebook: null },
  { id: '07', name: 'Đặng Phong Hưng', role: 'cong-dong', area: 'Thành phố Hà Nội',
    headline: 'Nhận nuôi và nuôi dưỡng có trách nhiệm',
    bio: 'Đặng Phong Hưng đồng hành cùng MyPet với chủ đề nhận nuôi và nuôi dưỡng có trách nhiệm. Trước khi đón một bé về nhà, người nhận nuôi cần tính đến thời gian, không gian sống và chi phí chăm sóc. Đón bé về là bước đầu của một cam kết lâu dài.',
    photo: 'assets/images/ambassadors/07.jpg', facebook: 'https://www.facebook.com/share/1GUieVqeb2/?mibextid=wwXIfr' },
  { id: '06', name: 'Lê Khánh An', role: 'du-lich', area: 'Đà Nẵng',
    headline: 'Khám phá không gian thân thiện với thú cưng',
    bio: 'Lê Khánh An đại diện cho chủ đề khám phá không gian thân thiện với thú cưng. Không chỉ là nơi cho phép mang thú cưng vào, một địa điểm phù hợp còn cần có lối đi an toàn, chỗ nghỉ thoải mái và quy định rõ để mọi người cùng tận hưởng không gian chung.',
    photo: 'assets/images/ambassadors/06.jpg', facebook: null },
  { id: '04', name: 'Đỗ Ngọc Mai', role: 'sang-tao', area: 'Hà Nội',
    headline: 'Nhật ký chăm mèo và câu chuyện đời thường',
    bio: 'Qua chủ đề nhật ký chăm mèo, Đỗ Ngọc Mai đưa những chuyện nhỏ trong nhà vào từng câu chuyện: một chỗ ngủ mới, thói quen chơi đùa hay cách một bé mèo làm quen với người. Những ghi chép ấy giúp người nuôi hiểu rõ hơn sở thích và nhịp sống riêng của mèo.',
    photo: 'assets/images/ambassadors/04.jpg', facebook: null },
  { id: '03', name: 'Lê Duy', role: 'sang-tao', area: 'Thành phố Hà Nội',
    headline: 'Kể chuyện và nhiếp ảnh thú cưng',
    bio: 'Lê Duy mang đến chủ đề kể chuyện và nhiếp ảnh thú cưng. Một bức ảnh hay đoạn video ngắn có thể lưu lại tính cách và những khoảnh khắc đời thường của mỗi bé. Điều quan trọng là để thú cưng được thoải mái, không ép tạo dáng chỉ để có một khung hình đẹp.',
    photo: 'assets/images/ambassadors/03.jpg', facebook: null },
  { id: '02', name: 'Nguyễn Thảo Linh', role: 'cong-dong', area: 'TP. Hồ Chí Minh',
    headline: 'Lối sống xanh cùng thú cưng',
    bio: 'Nguyễn Thảo Linh đại diện cho chủ đề lối sống xanh cùng thú cưng. Bắt đầu từ những việc nhỏ như chọn đồ dùng bền, vệ sinh đúng cách và giữ không gian chung sạch sẽ, người nuôi có thể chăm thú cưng chu đáo mà vẫn giảm lãng phí.',
    photo: 'assets/images/ambassadors/02.jpg', facebook: null },
  { id: '01', name: 'Nguyễn Long Hải', role: 'cong-dong', area: 'Tỉnh Hà Tĩnh',
    headline: 'Chăm sóc và vận động hằng ngày',
    bio: 'Nguyễn Long Hải đồng hành cùng MyPet với chủ đề chăm sóc và vận động hằng ngày. Từ những buổi đi dạo đến trò chơi tại nhà, chủ đề gợi mở cách xây dựng nếp vận động đều đặn, vừa sức và phù hợp với từng bé.',
    photo: 'assets/images/ambassadors/01.jpg', facebook: null }
];
