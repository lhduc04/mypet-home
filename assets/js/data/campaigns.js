/* =========================================================
   CHIẾN DỊCH CỘNG ĐỒNG – dữ liệu cho campaign.html
   Nguồn: mypet.com.vn/chien-dich (2 chiến dịch đang diễn ra), lấy ngày 29/12/2026.
   Nội dung, mục tiêu, ngày, số liệu, nhà tài trợ chép nguyên văn từ trang nguồn; không tự thêm.
   count = số liệu chụp ngày countAt, không phải số thật theo thời gian thực.
   body / CAMPAIGN_POLICY là HTML hằng do repo viết (không phải dữ liệu người dùng) → chèn thẳng.
   Chính sách trên trang nguồn bị cắt giữa Điều 8 ("Lựa chọn…"): chỉ chép tới đó, dẫn link nguồn.
   Đại sứ chiến dịch (4 người trên trang nguồn) không lặp lại ở đây: họ nằm trong AMBASSADORS (ambassador-data.js) trên ambassadors.html.
   BACKEND: GET /api/campaigns, GET /api/campaigns/{id}
   ========================================================= */
const CAMPAIGN_SOURCE = 'https://mypet.com.vn/chien-dich';
const CAMPAIGN_COUNT_AT = '2026-12-29';

const CAMPAIGNS = [
  {
    id: 'thit-cho-meo',            // giữ id cũ: chữ ký đã lưu trong mypet_campaign_signs vẫn dùng được
    type: 'sign',
    title: 'Chiến dịch 1 triệu chữ ký chống lại nạn buôn bán thịt chó mèo ở Việt Nam',
    summary: '1 triệu chữ ký – 1 triệu tiếng nói – Vì một Việt Nam nhân ái với động vật.',
    organizer: 'MyPet',
    sponsors: ['TPBank', 'Holacity', '5soffice'],
    goal: 1000000,
    count: 21117,
    startsAt: '2026-11-11T13:27:00.000Z',
    endsAt: '2027-11-11T13:27:00.000Z',
    banner: 'assets/images/campaigns/thit-cho-meo-banner.jpg',
    thumb: 'assets/images/campaigns/thit-cho-meo-thumb.jpg',
    bannerAlt: 'Hai đại sứ MyPet cầm bảng #NóiKHÔNG với buôn bán, tiêu thụ thịt chó mèo',
    textSide: 'left',
    sourceUrl: 'https://mypet.com.vn/chien-dich-1-trieu-chu-ky-chong-lai-nan-buon-ban-thit-cho-meo-o-viet-nam.html',
    body: `
<h3>1. Thông điệp chiến dịch</h3>
<p><strong>1 triệu chữ ký – 1 triệu tiếng nói – Vì một Việt Nam nhân ái với động vật.</strong></p>
<p>Chó và mèo không chỉ là vật nuôi mà còn là những người bạn đồng hành, gắn bó với hàng triệu gia đình Việt Nam. Chúng mang đến niềm vui, sự sẻ chia và những tình cảm chân thành trong cuộc sống.</p>
<p>Thế nhưng, tình trạng bắt trộm, vận chuyển, buôn bán và tiêu thụ thịt chó, mèo vẫn là vấn đề đáng quan tâm, đặt ra nhiều lo ngại về phúc lợi động vật, an toàn thực phẩm, nguy cơ lây truyền dịch bệnh và trật tự xã hội.</p>
<p><strong>Đã đến lúc chúng ta cùng lên tiếng để tạo nên sự thay đổi.</strong></p>
<p>MyPet phát động <strong>“Chiến dịch 1 triệu chữ ký chống lại nạn buôn bán thịt chó, mèo tại Việt Nam”</strong>, với mong muốn kết nối cộng đồng, lan tỏa lòng nhân ái và thúc đẩy những hành động thiết thực nhằm bảo vệ chó, mèo.</p>
<p>Mỗi chữ ký là một lời cam kết. Mỗi lượt chia sẻ là một cơ hội để thông điệp được lan tỏa. Và mỗi người tham gia chính là một phần của sự thay đổi.</p>
<h3>2. Mục tiêu chiến dịch</h3>
<p><strong>Hướng tới 1.000.000 chữ ký ủng hộ</strong> từ người dân Việt Nam và cộng đồng yêu động vật.</p>
<p>Chiến dịch tập trung vào các mục tiêu:</p>
<ul>
<li><strong>Nâng cao nhận thức cộng đồng:</strong> Lan tỏa thông điệp yêu thương, tôn trọng sự sống và đối xử nhân đạo với chó, mèo.</li>
<li><strong>Phản đối nạn bắt trộm, vận chuyển và buôn bán chó, mèo trái pháp luật:</strong> Khuyến khích cộng đồng phát hiện, phản ánh và phối hợp với cơ quan chức năng xử lý các hành vi vi phạm.</li>
<li><strong>Thúc đẩy giảm nhu cầu tiêu thụ thịt chó, mèo:</strong> Khuyến khích thay đổi thói quen theo hướng văn minh, nhân ái và có trách nhiệm.</li>
<li><strong>Kiến nghị hoàn thiện chính sách:</strong> Tổng hợp ý kiến cộng đồng, đề xuất các giải pháp tăng cường quản lý, bảo vệ phúc lợi động vật và từng bước hướng tới chấm dứt hoạt động kinh doanh thịt chó, mèo.</li>
<li><strong>Xây dựng cộng đồng hành động:</strong> Kết nối các cá nhân, tổ chức, cơ sở thú y, nhóm cứu hộ và doanh nghiệp cùng chung tay bảo vệ động vật.</li>
</ul>
<h3>3. Lời kêu gọi cộng đồng</h3>
<p>Một triệu chữ ký không đơn thuần là một con số.</p>
<p>Đó là một triệu tiếng nói thể hiện mong muốn về một xã hội nơi chó, mèo được đối xử nhân đạo, nơi những hành vi bắt trộm và buôn bán trái pháp luật không còn đất tồn tại, và nơi tình yêu thương động vật trở thành một phần trong văn hóa cộng đồng.</p>
<p>Chúng tôi tin rằng sự thay đổi có thể bắt đầu từ những hành động rất nhỏ.</p>
<p><strong>Hãy ký tên hôm nay để góp một tiếng nói bảo vệ những người bạn bốn chân.</strong></p>
<p>Hãy chia sẻ chiến dịch đến gia đình, bạn bè và cộng đồng để cùng hướng tới mục tiêu một triệu chữ ký.</p>
<h3>4. Kiến nghị từ chiến dịch</h3>
<p>Thông qua việc thu thập chữ ký và ý kiến ủng hộ, MyPet hướng tới việc tổng hợp, công bố kết quả minh bạch và chuyển kiến nghị đến các cơ quan, tổ chức có thẩm quyền để xem xét:</p>
<ul>
<li>Tăng cường phòng ngừa, phát hiện và xử lý hành vi trộm cắp, vận chuyển, kinh doanh chó, mèo trái pháp luật.</li>
<li>Tăng cường kiểm soát nguồn gốc, kiểm dịch, an toàn thực phẩm và phòng chống bệnh dại.</li>
<li>Nghiên cứu lộ trình phù hợp để từng bước chấm dứt hoạt động kinh doanh thịt chó, mèo tại Việt Nam.</li>
<li>Thúc đẩy các chương trình giáo dục về phúc lợi động vật và trách nhiệm của người nuôi.</li>
<li>Khuyến khích các mô hình kinh doanh, sinh kế thay thế phù hợp cho những người chịu tác động.</li>
</ul>
<h3>5. Cam kết minh bạch</h3>
<p>MyPet cam kết tổ chức hoạt động ghi nhận chữ ký trên tinh thần tự nguyện, công khai và minh bạch.</p>
<ul>
<li>Mỗi người tham gia được ghi nhận một chữ ký hợp lệ theo quy định của chiến dịch.</li>
<li>Thông tin cá nhân được thu thập và sử dụng theo chính sách bảo vệ dữ liệu cá nhân đã công bố.</li>
<li>Số lượng chữ ký hợp lệ và tiến độ chiến dịch được cập nhật công khai.</li>
<li>Kết quả chiến dịch được tổng hợp và sử dụng phục vụ mục tiêu truyền thông, vận động chính sách và kiến nghị tới cơ quan có thẩm quyền.</li>
<li>Việc ký tên thể hiện sự ủng hộ tự nguyện và không đồng nghĩa với việc cơ quan nhà nước đã tiếp nhận hoặc chấp thuận kiến nghị.</li>
</ul>
<h3>6. Cùng MyPet tạo nên sự thay đổi</h3>
<p><strong>Một chữ ký của bạn. Một tương lai tốt đẹp hơn cho chó, mèo.</strong></p>
<p>Đừng để tình yêu thương chỉ dừng lại ở cảm xúc. Hãy biến sự quan tâm thành hành động.</p>
<p><strong>HÃY KÝ TÊN – CHIA SẺ – LAN TỎA!</strong></p>
<p>MyPet – Kết nối yêu thương, chung tay bảo vệ động vật.</p>`
  },
  {
    id: 'lo-mo',
    type: 'vote',
    title: 'Chiến dịch đóng cửa lò mổ Chó Mèo tại Việt Nam',
    summary: 'Hội An, thành phố đầu tiên ở Việt Nam cam kết không tiêu thụ thịt chó, mèo.\nHãy hành động chấm dứt giết mổ chó, mèo – Vì một Việt Nam nhân ái.\nĐừng để những người bạn bốn chân trở thành nạn nhân của hoạt động buôn bán và giết mổ.',
    organizer: 'MyPet',
    sponsors: [],
    goal: 500000,
    count: 6,
    startsAt: '2026-11-15T13:27:00.000Z',
    endsAt: '2027-11-17T13:27:00.000Z',
    banner: 'assets/images/campaigns/lo-mo-banner.jpg',
    thumb: 'assets/images/campaigns/lo-mo-thumb.jpg',
    bannerAlt: 'Chó và mèo đeo khăn xanh, bên cạnh cánh cửa lò mổ bị gạch chéo',
    textSide: 'right',             // chó mèo ở nửa trái ảnh → chữ đặt bên phải
    sourceUrl: 'https://mypet.com.vn/chien-dich-dong-cua-lo-mo-cho-meo-tai-viet-nam.html',
    body: `
<h3>1. Thông điệp chiến dịch</h3>
<p>Chó và mèo từ lâu đã trở thành những người bạn thân thiết trong cuộc sống của hàng triệu gia đình Việt Nam. Chúng không chỉ mang đến niềm vui, sự gắn bó mà còn là những thành viên được yêu thương và chăm sóc.</p>
<p>Thế nhưng, ở một số nơi, hoạt động thu gom, vận chuyển, buôn bán và giết mổ chó, mèo vẫn đang diễn ra, đặt ra nhiều vấn đề đáng lo ngại về phúc lợi động vật, nguồn gốc vật nuôi, vệ sinh thú y và nguy cơ lây truyền dịch bệnh.</p>
<p>Mỗi chú chó, mèo đều xứng đáng được đối xử nhân đạo.</p>
<p><strong>MyPet phát động “Chiến dịch đóng cửa lò mổ chó, mèo tại Việt Nam” nhằm kêu gọi cộng đồng cùng lên tiếng, ủng hộ việc kiểm tra và xử lý nghiêm các cơ sở giết mổ vi phạm pháp luật, đồng thời thúc đẩy xây dựng lộ trình tiến tới chấm dứt hoạt động giết mổ chó, mèo để kinh doanh thương mại trên phạm vi toàn quốc.</strong></p>
<p>Chúng tôi tin rằng, một xã hội văn minh không chỉ được thể hiện qua cách con người đối xử với nhau, mà còn qua cách chúng ta bảo vệ những sinh vật cùng chung sống.</p>
<h3>2. Mục tiêu chiến dịch</h3>
<p><strong>Mục tiêu trọng tâm: Huy động 1 triệu tiếng nói cộng đồng ủng hộ lộ trình chấm dứt hoạt động giết mổ chó, mèo vì mục đích thương mại tại Việt Nam.</strong></p>
<p>Chiến dịch hướng tới năm mục tiêu:</p>
<p><strong>Thứ nhất – Tăng cường kiểm tra và xử lý vi phạm.</strong><br>Kiến nghị các cơ quan có thẩm quyền tăng cường kiểm tra nguồn gốc động vật, điều kiện vệ sinh thú y và việc tuân thủ pháp luật tại các cơ sở thu gom, vận chuyển, kinh doanh và giết mổ chó, mèo; xử lý hoặc đình chỉ hoạt động đối với cơ sở vi phạm theo quy định.</p>
<p><strong>Thứ hai – Xây dựng lộ trình chấm dứt hoạt động giết mổ chó, mèo thương mại.</strong><br>Vận động nghiên cứu, ban hành chính sách và lộ trình phù hợp nhằm từng bước chấm dứt hoạt động giết mổ chó, mèo để kinh doanh, có đánh giá tác động xã hội và điều kiện thực hiện cụ thể.</p>
<p><strong>Thứ ba – Ngăn chặn nguồn cung từ hành vi trái pháp luật.</strong><br>Tăng cường phòng ngừa, phát hiện và xử lý hành vi trộm cắp chó, mèo, vận chuyển động vật không đáp ứng quy định và hoạt động kinh doanh trái pháp luật.</p>
<p><strong>Thứ tư – Thúc đẩy chuyển đổi sinh kế.</strong><br>Khuyến khích các chương trình tư vấn, đào tạo nghề và hỗ trợ chuyển đổi hoạt động kinh doanh phù hợp đối với những cá nhân, hộ kinh doanh chịu tác động từ lộ trình chuyển đổi.</p>
<p><strong>Thứ năm – Xây dựng cộng đồng yêu thương động vật.</strong><br>Lan tỏa văn hóa nuôi thú cưng có trách nhiệm, giáo dục phúc lợi động vật và khuyến khích các hoạt động cứu hộ, nhận nuôi chó, mèo.</p>
<h3>3. Lời kêu gọi biểu quyết</h3>
<p><strong>BẠN CÓ ỦNG HỘ ĐÓNG CỬA CÁC LÒ MỔ CHÓ, MÈO TẠI VIỆT NAM?</strong></p>
<p>MyPet kêu gọi cộng đồng cùng bày tỏ quan điểm về việc tăng cường xử lý các cơ sở giết mổ vi phạm và xây dựng lộ trình chấm dứt hoạt động giết mổ chó, mèo vì mục đích thương mại.</p>
<p>Mỗi lượt biểu quyết là một tiếng nói.<br>Mỗi chữ ký là một sự đồng thuận.<br>Mỗi lượt chia sẻ góp phần đưa thông điệp nhân ái đến gần hơn với cộng đồng.</p>
<p><strong>Hãy biểu quyết và ký tên ủng hộ trên MyPet để cùng thúc đẩy sự thay đổi.</strong></p>
<h3>4. Nội dung kiến nghị</h3>
<p>Thông qua chiến dịch, MyPet mong muốn tổng hợp ý kiến và đề xuất tới các cơ quan có thẩm quyền:</p>
<ul>
<li>Rà soát, kiểm tra hoạt động của các cơ sở giết mổ chó, mèo và xử lý nghiêm các hành vi vi phạm pháp luật.</li>
<li>Tăng cường kiểm tra nguồn gốc, kiểm dịch và giám sát vận chuyển chó, mèo phục vụ hoạt động thương mại.</li>
<li>Nghiên cứu xây dựng lộ trình chấm dứt hoạt động giết mổ chó, mèo thương mại tại Việt Nam.</li>
<li>Có chính sách hỗ trợ chuyển đổi nghề nghiệp, sinh kế phù hợp cho các cơ sở và người lao động bị ảnh hưởng.</li>
<li>Khuyến khích sự tham gia của các tổ chức bảo vệ động vật, cơ sở thú y và cộng đồng trong hoạt động truyền thông, cứu hộ và chăm sóc động vật.</li>
</ul>
<h3>5. Hành động cùng MyPet</h3>
<p>Bạn có thể chung tay bằng những hành động đơn giản:</p>
<ul>
<li>Biểu quyết thể hiện quan điểm về mục tiêu chiến dịch.</li>
<li>Ký tên ủng hộ bản kiến nghị.</li>
<li>Chia sẻ chiến dịch tới bạn bè, gia đình và cộng đồng.</li>
<li>Nói không với việc mua bán chó, mèo không rõ nguồn gốc.</li>
<li>Ủng hộ hoạt động cứu hộ và nhận nuôi có trách nhiệm.</li>
<li>Phản ánh các dấu hiệu vi phạm pháp luật đến cơ quan có thẩm quyền.</li>
</ul>
<p>Không tự ý xâm nhập, cản trở hoạt động của cơ sở kinh doanh hoặc thực hiện các hành vi trái pháp luật.</p>
<h3>6. Cam kết minh bạch</h3>
<p>MyPet cam kết việc ghi nhận ý kiến ủng hộ được thực hiện trên nguyên tắc tự nguyện, minh bạch và tôn trọng quyền riêng tư.</p>
<p>Mỗi người tham gia chỉ được ghi nhận một lượt biểu quyết hợp lệ trong một chiến dịch, theo chính sách của nền tảng.</p>
<p>Kết quả biểu quyết được công khai dưới dạng thống kê tổng hợp và có cơ chế kiểm tra, loại bỏ lượt tham gia không hợp lệ.</p>
<p>Kết quả chiến dịch là ý kiến của những người tự nguyện tham gia, không phải kết quả trưng cầu ý dân chính thức hay đại diện cho toàn bộ dân số Việt Nam.</p>
<p>Các kiến nghị được tổng hợp để xem xét chuyển đến cơ quan, tổ chức có thẩm quyền phù hợp.</p>
<h3>7. Lời kết</h3>
<p><strong>Một triệu tiếng nói – Một hành động chung – Một tương lai nhân ái hơn.</strong></p>
<p>Chó, mèo xứng đáng được yêu thương và đối xử nhân đạo.</p>
<p>Hãy cùng MyPet xây dựng một cộng đồng biết trân trọng sự sống, thúc đẩy những thay đổi tích cực và hướng tới chấm dứt hoạt động giết mổ chó, mèo vì mục đích thương mại tại Việt Nam.</p>
<p><strong>BIỂU QUYẾT NGAY HÔM NAY!</strong></p>
<p><strong>MyPet.com.vn – Kết nối yêu thương, chung tay bảo vệ động vật.</strong></p>`
  }
];

// Nhãn lựa chọn biểu quyết (đúng chữ trên trang nguồn)
const CAMPAIGN_VOTE_OPTIONS = [
  { v: 'agree', label: 'Tôi đồng ý' },
  { v: 'disagree', label: 'Tôi không đồng ý' },
  { v: 'abstain', label: 'Tôi không bỏ phiếu (biểu quyết)' }
];

// Câu hỏi thường gặp: giống nhau ở cả 2 chiến dịch. Link đăng ký đại sứ đổi sang trang của repo; sửa lỗi gõ "hưởng ướng".
const CAMPAIGN_FAQ = [
  { q: 'Tôi muốn trở thành Đại sứ của MyPet thì làm thế nào?',
    a: 'Để trở thành đại sứ của MyPet bạn khai báo thông tin tại <a href="ambassadors.html#dang-ky">trang Đại sứ MyPet</a> và được phê duyệt.' },
  { q: 'Nhiệm vụ của Đại sứ và Tình nguyện viên là gì?',
    a: 'Khi đăng ký làm Đại sứ hoặc Tình nguyện viên của MyPet bạn được cấp giấy chứng nhận và ghi nhận sự đóng góp bằng các công việc cụ thể như vận động tuyên truyền các thành viên hưởng ứng các chiến dịch do MyPet và Đối tác tổ chức.' }
];

// Chính sách ghi nhận chữ ký (phiên bản v1.0, dùng chung). Nguồn cắt giữa Điều 8 → dừng ở mục cuối còn đủ câu.
const CAMPAIGN_POLICY = `
<p>Áp dụng trên nền tảng MyPet – mypet.com.vn</p>
<h4>Điều 1. Mục đích</h4>
<p>Chính sách này quy định nguyên tắc đăng ký tham gia, xác nhận, ghi nhận, quản lý và sử dụng chữ ký ủng hộ các chiến dịch cộng đồng được tổ chức trên nền tảng MyPet.</p>
<p>Việc ghi nhận chữ ký nhằm xác định sự đồng thuận tự nguyện của người tham gia đối với nội dung, mục tiêu và thông điệp của từng chiến dịch; đồng thời bảo đảm tính minh bạch, chính xác và bảo vệ quyền lợi của người tham gia.</p>
<h4>Điều 2. Đối tượng tham gia</h4>
<p>Cá nhân có tài khoản hợp lệ trên nền tảng MyPet và đồng ý với nội dung chiến dịch có thể tham gia ký tên ủng hộ.</p>
<p>Người tham gia phải cung cấp thông tin trung thực, sử dụng tài khoản thuộc quyền quản lý hợp pháp của mình.</p>
<p>Người chưa đủ 16 tuổi chỉ được tham gia theo cơ chế có sự đồng ý của cha, mẹ hoặc người đại diện hợp pháp, phù hợp với quy định pháp luật.</p>
<p>Việc tham gia hoàn toàn tự nguyện, không yêu cầu đóng góp tài chính hoặc mua sản phẩm, dịch vụ.</p>
<p>Mỗi cá nhân chỉ được ghi nhận một chữ ký hợp lệ cho mỗi chiến dịch.</p>
<h4>Điều 3. Phương thức ghi nhận chữ ký</h4>
<p>Người tham gia thực hiện theo quy trình sau:</p>
<ol>
<li>Truy cập trang chiến dịch trên nền tảng MyPet.</li>
<li>Đăng nhập hoặc đăng ký tài khoản MyPet.</li>
<li>Đọc nội dung, mục tiêu chiến dịch và chính sách ghi nhận chữ ký.</li>
<li>Tích chọn xác nhận đồng ý với chính sách và việc tham gia chiến dịch.</li>
<li>Nhấn nút “Ký tên ủng hộ” để gửi xác nhận.</li>
</ol>
<p>Hệ thống ghi nhận thông tin xác nhận của người tham gia, bao gồm mã tài khoản, mã chiến dịch, thời điểm tham gia, trạng thái chữ ký và thông tin kỹ thuật cần thiết để kiểm tra tính hợp lệ.</p>
<p>Sau khi hoàn tất, hệ thống hiển thị thông báo ghi nhận chữ ký thành công hoặc thông báo trạng thái cần xác minh.</p>
<p>Chữ ký ủng hộ trên MyPet là hình thức xác nhận ý chí tham gia chiến dịch bằng phương tiện điện tử, không mặc nhiên được coi là chữ ký số hoặc chữ ký điện tử có giá trị tương đương chữ ký tay trong mọi giao dịch pháp lý.</p>
<h4>Điều 4. Điều kiện công nhận chữ ký hợp lệ</h4>
<p>Chữ ký được tính vào tổng số chữ ký của chiến dịch khi đáp ứng đầy đủ các điều kiện:</p>
<ul>
<li>Được gửi từ tài khoản hợp lệ.</li>
<li>Người tham gia đã chủ động xác nhận đồng ý với nội dung chiến dịch.</li>
<li>Không trùng lặp với chữ ký đã được ghi nhận của cùng một cá nhân trong chiến dịch.</li>
<li>Không có dấu hiệu giả mạo danh tính, sử dụng công cụ tự động hoặc can thiệp trái phép vào hệ thống.</li>
<li>Không thuộc trường hợp đã rút lại chữ ký hoặc bị hủy theo chính sách.</li>
</ul>
<p>MyPet có quyền tạm dừng ghi nhận để xác minh những chữ ký có dấu hiệu bất thường. Việc từ chối hoặc hủy chữ ký phải dựa trên căn cứ hợp lý và có lưu vết xử lý.</p>
<h4>Điều 5. Công khai và minh bạch kết quả</h4>
<p>MyPet công khai trên trang chiến dịch các thông tin:</p>
<ul>
<li>Tổng số chữ ký hợp lệ đã được ghi nhận.</li>
<li>Mục tiêu chữ ký của chiến dịch.</li>
<li>Tỷ lệ hoàn thành mục tiêu.</li>
<li>Thời gian triển khai và trạng thái chiến dịch.</li>
<li>Các cập nhật quan trọng, kết quả vận động và hoạt động tiếp theo.</li>
</ul>
<p>Thông tin cá nhân của người tham gia không được công khai nếu chưa có sự đồng ý phù hợp.</p>
<p>Người tham gia có thể lựa chọn hiển thị tên công khai hoặc tham gia ở chế độ không công khai danh tính.</p>
<h4>Điều 6. Thu thập và bảo vệ dữ liệu cá nhân</h4>
<p>MyPet chỉ thu thập và xử lý những thông tin cần thiết nhằm xác minh người tham gia, quản lý chữ ký, ngăn chặn gian lận và tổng hợp kết quả chiến dịch.</p>
<p>Thông tin có thể bao gồm:</p>
<ul>
<li>Họ và tên hoặc tên hiển thị.</li>
<li>Mã tài khoản MyPet.</li>
<li>Email hoặc số điện thoại xác thực khi cần thiết.</li>
<li>Thông tin về chiến dịch đã tham gia.</li>
<li>Thời gian và trạng thái xác nhận.</li>
<li>Dữ liệu kỹ thuật cần thiết để bảo đảm an toàn hệ thống.</li>
</ul>
<p>MyPet cam kết:</p>
<ul>
<li>Không mua bán dữ liệu cá nhân của người tham gia.</li>
<li>Không sử dụng dữ liệu chữ ký để quảng cáo, tiếp thị khi chưa có cơ sở pháp lý và sự đồng ý phù hợp.</li>
<li>Không công khai số điện thoại, email hoặc thông tin định danh riêng tư.</li>
<li>Áp dụng các biện pháp bảo mật và kiểm soát quyền truy cập.</li>
<li>Chỉ chia sẻ dữ liệu với các bên liên quan khi có căn cứ pháp lý phù hợp.</li>
<li>Thực hiện việc lưu trữ, xóa hoặc hạn chế xử lý dữ liệu theo quy định pháp luật và chính sách bảo vệ dữ liệu cá nhân được công bố.</li>
</ul>
<h4>Điều 7. Sử dụng chữ ký và kết quả chiến dịch</h4>
<p>Các chữ ký hợp lệ được sử dụng nhằm:</p>
<ul>
<li>Thống kê mức độ ủng hộ đối với nội dung chiến dịch.</li>
<li>Tổng hợp các báo cáo, kiến nghị hoặc đề xuất gửi đến cơ quan, tổ chức có liên quan.</li>
<li>Công bố kết quả thực hiện và đánh giá tác động xã hội.</li>
<li>Phục vụ hoạt động truyền thông cộng đồng phù hợp với mục tiêu chiến dịch.</li>
</ul>
<p>Khi chuyển kết quả đến các cơ quan, tổ chức liên quan, MyPet ưu tiên sử dụng số liệu tổng hợp hoặc dữ liệu đã được ẩn danh.</p>
<p>Việc cung cấp thông tin định danh của người tham gia chỉ được thực hiện khi có căn cứ pháp lý phù hợp và đáp ứng các yêu cầu bảo vệ dữ liệu cá nhân.</p>
<p>MyPet không được tự ý thay đổi nội dung kiến nghị đã được người tham gia đồng ý theo cách làm sai lệch mục đích hoặc ý chí ủng hộ ban đầu.</p>
<h4>Điều 8. Quyền của người tham gia</h4>
<p>Người tham gia có quyền:</p>
<ul>
<li>Tự nguyện ký tên hoặc từ chối tham gia.</li>
<li>Xem trạng thái chữ ký của mình.</li>
<li>Yêu cầu chỉnh sửa thông tin cá nhân không chính xác.</li>
<li>Yêu cầu rút lại chữ ký đã ghi nhận.</li>
</ul>`;
