/* =========================================================
   GIỐNG THÚ CƯNG – danh sách gợi ý cho ô "Giống" (add-pet.html)
   Mỗi loài: [tên hiển thị (giá trị lưu vào hồ sơ), ghi chú ngắn (cỡ · xuất xứ), tên gọi khác để tìm, phổ biến ở VN?]
   Loài không có danh sách (bò sát, khác) thì ô Giống bị ẩn (xem paint() ở profile.js mục 5).
   Ghi chú cỡ chỉ để nhận ra giống, không phải chuẩn cân nặng.
   BACKEND: GET /api/breeds?species=cho → cùng dạng, để thêm giống không cần sửa code.
   ========================================================= */
const BREEDS = {
  cho: [
    ['Chó ta', 'Cỡ vừa · Việt Nam', 'cho co, cho noi, cho viet', true],
    ['Poodle', 'Cỡ nhỏ · Pháp', 'tiny, toy, teacup', true],
    ['Phốc sóc', 'Cỡ rất nhỏ · Đức', 'pomeranian, phoc soc', true],
    ['Chihuahua', 'Cỡ rất nhỏ · Mexico', 'phoc huou, chi hua hua', true],
    ['Corgi', 'Cỡ vừa, chân ngắn · Anh', 'welsh corgi pembroke', true],
    ['Golden Retriever', 'Cỡ lớn · Anh', 'golden', true],
    ['Husky', 'Cỡ lớn · Nga', 'siberian husky', true],
    ['Alaska', 'Cỡ rất lớn · Mỹ', 'alaskan malamute', true],
    ['Shiba Inu', 'Cỡ vừa · Nhật Bản', 'shiba', true],
    ['Becgie', 'Cỡ lớn · Đức', 'german shepherd, chan cuu duc, berger', true],
    ['Pug', 'Cỡ nhỏ · Trung Quốc', 'mat xe', true],
    ['Phú Quốc', 'Cỡ vừa, có xoáy lưng · Việt Nam', 'phu quoc', true],
    ['H\'Mông cộc đuôi', 'Cỡ vừa · Việt Nam', 'hmong coc', true],
    ['Bắc Hà', 'Lông dày · Việt Nam', 'bac ha', false],
    ['Akita', 'Cỡ lớn · Nhật Bản', '', false],
    ['Beagle', 'Cỡ vừa · Anh', '', false],
    ['Bichon Frise', 'Cỡ nhỏ · Pháp', 'bichon', false],
    ['Border Collie', 'Cỡ vừa · Anh', 'collie', false],
    ['Bulldog Anh', 'Cỡ vừa · Anh', 'english bulldog', false],
    ['Bulldog Pháp', 'Cỡ nhỏ · Pháp', 'french bulldog, frenchie', false],
    ['Chow Chow', 'Cỡ vừa · Trung Quốc', 'chow', false],
    ['Cocker Spaniel', 'Cỡ vừa · Anh', 'cocker', false],
    ['Dachshund', 'Chân ngắn · Đức', 'lap xuong, xuc xich', false],
    ['Dalmatian', 'Cỡ lớn · Croatia', 'dom', false],
    ['Doberman', 'Cỡ lớn · Đức', '', false],
    ['Great Dane', 'Cỡ rất lớn · Đức', 'dan mach', false],
    ['Labrador Retriever', 'Cỡ lớn · Canada', 'lab, labrador', false],
    ['Maltese', 'Cỡ rất nhỏ · Malta', 'malta', false],
    ['Bắc Kinh', 'Cỡ nhỏ · Trung Quốc', 'pekingese', false],
    ['Pitbull', 'Cỡ vừa · Mỹ', 'pit bull terrier', false],
    ['Rottweiler', 'Cỡ rất lớn · Đức', 'rot', false],
    ['Saint Bernard', 'Cỡ rất lớn · Thụy Sĩ', 'st bernard', false],
    ['Samoyed', 'Cỡ lớn · Nga', 'samo', false],
    ['Schnauzer', 'Cỡ nhỏ – vừa · Đức', 'mini schnauzer', false],
    ['Shih Tzu', 'Cỡ nhỏ · Trung Quốc', 'shitzu', false],
    ['Yorkshire Terrier', 'Cỡ rất nhỏ · Anh', 'yorkie', false]
  ],
  meo: [
    ['Mèo ta', 'Mướp, tam thể… · Việt Nam', 'meo viet, meo muop, tam the', true],
    ['Anh lông ngắn', 'Mặt tròn, lông dày · Anh', 'aln, british shorthair', true],
    ['Anh lông dài', 'Lông dài · Anh', 'ald, british longhair', true],
    ['Ba Tư', 'Lông dài, mặt tịt · Iran', 'persian', true],
    ['Exotic', 'Ba Tư lông ngắn · Mỹ', 'exotic shorthair', true],
    ['Scottish Fold', 'Tai cụp · Scotland', 'tai cup', true],
    ['Munchkin', 'Chân ngắn · Mỹ', 'chan ngan', true],
    ['Mèo Xiêm', 'Lông kem, mặt sẫm · Thái Lan', 'siamese, xiem', true],
    ['Abyssinian', 'Lông ngắn, ánh đồng · Ethiopia', 'aby', false],
    ['Bengal', 'Lông đốm như báo · Mỹ', 'meo bao', false],
    ['Khao Manee', 'Trắng, mắt hai màu · Thái Lan', '', false],
    ['Maine Coon', 'Cỡ lớn · Mỹ', 'maine', false],
    ['Mèo Mỹ lông ngắn', 'Lông ngắn · Mỹ', 'american shorthair', false],
    ['Nga mắt xanh', 'Lông xám xanh · Nga', 'russian blue', false],
    ['Norwegian Forest', 'Lông dài, cỡ lớn · Na Uy', 'rung na uy', false],
    ['Ragdoll', 'Lông dài, mắt xanh · Mỹ', '', false],
    ['Sphynx', 'Không lông · Canada', 'khong long, ai cap', false]
  ],
  chim: [
    ['Chào mào', 'Chim hót', 'chao mao', true],
    ['Yến phụng', 'Vẹt nhỏ', 'budgie, vet yen phung', true],
    ['Vẹt Cockatiel', 'Vẹt cỡ vừa, có mào', 'cockatiel, vet mao', true],
    ['Vẹt Lovebird', 'Vẹt nhỏ', 'uyen uong, lovebird', true],
    ['Sáo', 'Chim nói', 'sao nau, sao da, yeng', true],
    ['Chích chòe than', 'Chim hót', 'chich choe', true],
    ['Họa mi', 'Chim hót', 'hoa mi', true],
    ['Bồ câu', 'Bồ câu cảnh', 'bo cau', false],
    ['Chích chòe lửa', 'Chim hót', 'chich choe lua', false],
    ['Cu gáy', 'Chim gáy', 'cu gay', false],
    ['Hoàng yến', 'Chim hót', 'canary', false],
    ['Khướu', 'Chim hót', 'khuou', false],
    ['Vẹt Macaw', 'Vẹt lớn · cần giấy tờ nguồn gốc', 'macaw, vet duoi dai', false],
    ['Vẹt xám châu Phi', 'Vẹt lớn · cần giấy tờ nguồn gốc', 'african grey', false]
  ],
  tho: [
    ['Thỏ ta', 'Thỏ nuôi phổ biến · Việt Nam', 'tho viet', true],
    ['Hà Lan', 'Cỡ nhỏ', 'netherland, tho ha lan', true],
    ['Mini Lop', 'Tai cụp, cỡ nhỏ', 'tai cup, lop', true],
    ['Lionhead', 'Bờm quanh đầu', 'su tu, tho su tu', true],
    ['Angora', 'Lông rất dài', '', false],
    ['Flemish Giant', 'Cỡ rất lớn', 'khong lo', false],
    ['Netherland Dwarf', 'Thỏ lùn, rất nhỏ', 'tho lun', false],
    ['New Zealand', 'Cỡ lớn, lông trắng', 'newzealand', false],
    ['Rex', 'Lông ngắn mịn như nhung', '', false]
  ],
  ca: [
    ['Cá vàng', 'Ranchu, Oranda, Ryukin…', 'ca vang, goldfish, oranda, ranchu', true],
    ['Cá betta', 'Cá xiêm, nuôi riêng từng con', 'ca xiem, ca choi, betta', true],
    ['Cá koi', 'Hồ ngoài trời', 'koi, chep nhat', true],
    ['Cá bảy màu', 'Guppy, dễ nuôi', 'guppy, bay mau', true],
    ['Cá la hán', 'Đầu gù', 'flowerhorn, la han', true],
    ['Cá rồng', 'Cỡ lớn · một số loài cần giấy tờ', 'arowana, ca rong', false],
    ['Cá dĩa', 'Discus', 'discus, ca dia', false],
    ['Cá hồng két', 'Màu đỏ cam', 'parrot, hong ket', false],
    ['Cá molly', 'Dễ nuôi', 'molly', false],
    ['Cá mún', 'Platy, dễ nuôi', 'platy', false],
    ['Cá neon', 'Bầy đàn, cỡ nhỏ', 'neon tetra', false],
    ['Cá ông tiên', 'Angelfish', 'angel, ong tien', false],
    ['Cá sặc gấm', 'Gourami', 'gourami, sac', false]
  ]
};
// Luôn có ở cuối danh sách mọi loài
const BREED_EXTRA = [['Lai', 'Lai giữa nhiều giống', 'lai, mix'], ['Chưa rõ', 'Không biết giống', 'khong ro, chua biet']];
