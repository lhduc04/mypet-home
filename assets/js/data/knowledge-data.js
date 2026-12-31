/* Sample knowledge data. Medical text must come from MyPet vets, so it stays null and the page leaves that part out.
   BACKEND: docs/api.md#content */

/* Articles from the mypet.com.vn home page, shared with Knowledge.
   species 'dog' | 'cat' | 'other' · topic (KT_TOPICS) · ages (KT_AGES, [] = all) · sections: headings · body: one text per section, no article has it yet · products: related PRODUCTS ids */
const POSTS = [
  { id: 1, img: 'assets/images/knowledge/grooming.webp', tag: 'Chó & mèo', title: 'Chải lông cho chó mèo: xây dựng thói quen dễ chịu', desc: 'Bắt đầu nhẹ nhàng, chọn dụng cụ phù hợp và chia buổi chải ngắn.',
    species: ['dog', 'cat'], topic: 'behavior', ages: [], sections: ['Bắt đầu nhẹ nhàng', 'Chọn dụng cụ phù hợp', 'Chia buổi chải ngắn'], products: [8] },
  { id: 2, img: 'assets/images/knowledge/new-puppy.webp', tag: 'Chó', title: 'Đón chó con về nhà: chuẩn bị gì trong tuần đầu?', desc: 'Góc nghỉ riêng, đồ dùng cơ bản và lịch sinh hoạt cho tuần đầu.',
    species: ['dog'], topic: 'new-pet', ages: ['young'], sections: ['Góc nghỉ riêng', 'Đồ dùng cơ bản', 'Lịch sinh hoạt tuần đầu'], products: [7, 12] },
  { id: 3, img: 'assets/images/knowledge/sleeping-spot.webp', tag: 'Chó & mèo', title: 'Góc ngủ an toàn và thoải mái cho thú cưng', desc: 'Vị trí yên tĩnh, bề mặt dễ vệ sinh và kích thước vừa với cơ thể.',
    species: ['dog', 'cat'], topic: 'new-pet', ages: [], sections: ['Vị trí yên tĩnh', 'Bề mặt dễ vệ sinh', 'Kích thước vừa với cơ thể'], products: [7] },
  { id: 4, img: 'assets/images/knowledge/new-cat.webp', tag: 'Mèo', title: 'Mèo mới về nhà: giúp bé làm quen nhẹ nhàng', desc: 'Một căn phòng yên tĩnh và quyền tự khám phá là điểm khởi đầu tốt.',
    species: ['cat'], topic: 'new-pet', ages: [], sections: ['Một căn phòng yên tĩnh', 'Để bé tự khám phá'], products: [3, 10] }
];

// Species chips (?species=dog). The hub rail is dog, cat and the 4 KT_GROUPS. img null
// shows bg + "Ảnh …". Article covers (img) are 960px wide, 3:2.
export const KT_SPECIES = [
  { id: 'dog', label: 'Chó', bg: '#F4E3C8', img: 'assets/images/pets/dog-corgi.jpg' },
  { id: 'cat', label: 'Mèo', bg: '#E6EEF8', img: 'assets/images/pets/cat-orange.jpg' },
  { id: 'other', label: 'Vật nuôi khác', bg: '#EAF5E4', img: 'assets/images/pets/rabbit-lop.jpg' }
];

// Groups under "other" → ?species=other&group=bird
export const KT_GROUPS = [
  { id: 'bird', label: 'Chim', bg: '#FFF3D6', img: 'assets/images/pets/parrot.jpg' },
  { id: 'reptile', label: 'Bò sát', bg: '#EAF5E4', img: 'assets/images/knowledge/bearded-dragon.jpg' },
  { id: 'small-pet', label: 'Thú nhỏ', bg: '#FBE7E1', img: 'assets/images/pets/hamster.jpg' },
  { id: 'fish', label: 'Cá cảnh', bg: '#E3F0F1', img: 'assets/images/knowledge/aquarium.jpg' }
];

// Topics (?topic=nutrition)
export const KT_TOPICS = [
  { id: 'new-pet', label: 'Mới nuôi', icon: 'i-paw' },
  { id: 'nutrition', label: 'Dinh dưỡng', icon: 'i-bag' },
  { id: 'behavior', label: 'Huấn luyện & hành vi', icon: 'i-chat' },
  { id: 'health', label: 'Sức khỏe & tiêm phòng', icon: 'i-steth' },
  { id: 'first-aid', label: 'Sơ cứu tại nhà', icon: 'i-alert' },
  { id: 'breeds', label: 'Các giống phổ biến', icon: 'i-search' },
  { id: 'owner-duties', label: 'Nghĩa vụ chủ nuôi', icon: 'i-shield' },
  { id: 'travel', label: 'Du lịch cùng thú cưng', icon: 'i-truck' }
];

// Age values used by articles and pets. The list page no longer has an age filter (removed 2026-12-16).
const KT_AGES = [
  { id: 'young', label: 'Con non' },
  { id: 'adult', label: 'Trưởng thành' },
  { id: 'senior', label: 'Lớn tuổi' }
];

// The 4 real POSTS first, then samples (sample: true) to exercise
// the filters; delete them once real articles exist. Newest first.
export const ARTICLES = POSTS.concat([
  { id: 5, sample: true, img: 'assets/images/knowledge/dog-food.webp', title: 'Dinh dưỡng cho chó trưởng thành', species: ['dog'], topic: 'nutrition', ages: ['adult'], products: [1] },
  { id: 6, sample: true, img: 'assets/images/knowledge/puppy-training.jpg', title: 'Dạy chó con đi vệ sinh đúng chỗ', species: ['dog'], topic: 'behavior', ages: ['young'] },
  { id: 7, sample: true, img: 'assets/images/knowledge/dog-breeds.jpg', title: 'Các giống chó phổ biến ở Việt Nam', species: ['dog'], topic: 'breeds', ages: [] },
  { id: 8, sample: true, img: 'assets/images/knowledge/food-label.webp', title: 'Dinh dưỡng cho mèo theo từng độ tuổi', species: ['cat'], topic: 'nutrition', ages: [], products: [2] },
  { id: 9, sample: true, img: 'assets/images/knowledge/cat-play.webp', title: 'Hiểu ngôn ngữ cơ thể của mèo', species: ['cat'], topic: 'behavior', ages: [], products: [10] },
  { id: 10, sample: true, img: 'assets/images/knowledge/cat-breeds.jpg', title: 'Các giống mèo phổ biến', species: ['cat'], topic: 'breeds', ages: [] },
  { id: 11, sample: true, img: 'assets/images/knowledge/vet-visit.webp', title: 'Lịch tiêm phòng cho chó mèo theo tuổi', species: ['dog', 'cat'], topic: 'health', ages: ['young'] },
  { id: 12, sample: true, img: 'assets/images/knowledge/water-bowl.webp', title: 'Chăm sóc chó mèo lớn tuổi', species: ['dog', 'cat'], topic: 'health', ages: ['senior'] },
  { id: 13, sample: true, img: 'assets/images/knowledge/care-notes.webp', title: 'Sơ cứu khi thú cưng bị hóc dị vật', species: ['dog', 'cat'], topic: 'first-aid', ages: [] },
  { id: 14, sample: true, img: 'assets/images/knowledge/declaration.webp', title: 'Nghĩa vụ của chủ nuôi chó mèo theo quy định', species: ['dog', 'cat'], topic: 'owner-duties', ages: [] },
  { id: 15, sample: true, img: 'assets/images/knowledge/walk.webp', title: 'Đưa thú cưng đi du lịch: chuẩn bị gì?', species: ['dog', 'cat'], topic: 'travel', ages: [], products: [9] },
  { id: 16, sample: true, img: 'assets/images/knowledge/budgie.jpg', title: 'Nuôi chim cảnh cho người mới', species: ['other'], group: 'bird', topic: 'new-pet', ages: [] },
  { id: 17, sample: true, img: 'assets/images/knowledge/rabbit-garden.jpg', title: 'Chăm sóc thỏ và các thú nhỏ', species: ['other'], group: 'small-pet', topic: 'new-pet', ages: [] },
  { id: 18, sample: true, img: 'assets/images/knowledge/aquarium.jpg', title: 'Bể cá cảnh đầu tiên', species: ['other'], group: 'fish', topic: 'new-pet', ages: [] },
  { id: 19, sample: true, img: 'assets/images/knowledge/bearded-dragon.jpg', title: 'Nuôi bò sát: những điều cần biết trước', species: ['other'], group: 'reptile', topic: 'new-pet', ages: [] }
]);

// Pet species id → KT_GROUPS id. 'other' belongs to no group.
export const KT_ANIMAL_GROUP = { bird: 'bird', reptile: 'reptile', fish: 'fish', rabbit: 'small-pet', hamster: 'small-pet', 'guinea-pig': 'small-pet' };
// Months → KT_AGES with the same thresholds as the adoption
// age filter. Unknown → '' (matches all-age articles only).
export const ktAgeOf = (months) => (typeof months !== 'number' ? '' : months < 12 ? 'young' : months <= 84 ? 'adult' : 'senior');

// Answers to come from MyPet vets; a question shows once it has one
export const KT_FAQ = [
  { q: 'Bao lâu nên tẩy giun cho chó mèo một lần?', a: null },
  { q: 'Mèo bao nhiêu tuổi thì triệt sản được?', a: null },
  { q: 'Chó con mấy tháng tuổi thì tắm được?', a: null },
  { q: 'Thú cưng bỏ ăn bao lâu thì cần đưa đi khám?', a: null },
  { q: 'Có nên đăng ký PetID cho thú cưng không?', a: null }
];
