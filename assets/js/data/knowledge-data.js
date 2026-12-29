/* Sample knowledge data. Loads after data.js (uses POSTS). Medical text must come from MyPet vets, so it stays null and shows a [placeholder].
   BACKEND: fetch('/api/articles') */

// Species chips (?loai=cho). The hub rail is dog, cat and the 4 KT_GROUPS. img null
// shows bg + "Ảnh …"; add square images of 320px or more under assets/images/knowledge/.
const KT_SPECIES = [
  { id: 'cho', label: 'Chó', bg: '#F4E3C8', img: null },
  { id: 'meo', label: 'Mèo', bg: '#E6EEF8', img: null },
  { id: 'khac', label: 'Vật nuôi khác', bg: '#EAF5E4', img: null }
];

// Groups under "other" → ?loai=khac&nhom=chim
const KT_GROUPS = [
  { id: 'chim', label: 'Chim', bg: '#FFF3D6', img: null },
  { id: 'bo-sat', label: 'Bò sát', bg: '#EAF5E4', img: null },
  { id: 'thu-nho', label: 'Thú nhỏ', bg: '#FBE7E1', img: null },
  { id: 'ca', label: 'Cá cảnh', bg: '#E3F0F1', img: null }
];

// Topics (?chu-de=dinh-duong)
const KT_TOPICS = [
  { id: 'moi-nuoi', label: 'Mới nuôi', icon: 'i-paw' },
  { id: 'dinh-duong', label: 'Dinh dưỡng', icon: 'i-bag' },
  { id: 'hanh-vi', label: 'Huấn luyện & hành vi', icon: 'i-chat' },
  { id: 'suc-khoe', label: 'Sức khỏe & tiêm phòng', icon: 'i-steth' },
  { id: 'so-cuu', label: 'Sơ cứu tại nhà', icon: 'i-alert' },
  { id: 'giong', label: 'Các giống phổ biến', icon: 'i-search' },
  { id: 'nghia-vu', label: 'Nghĩa vụ chủ nuôi', icon: 'i-shield' },
  { id: 'du-lich', label: 'Du lịch cùng thú cưng', icon: 'i-truck' }
];

// Age values used by articles and pets. The list page no longer has an age filter (removed 2026-12-16).
const KT_AGES = [
  { id: 'con-non', label: 'Con non' },
  { id: 'truong-thanh', label: 'Trưởng thành' },
  { id: 'lon-tuoi', label: 'Lớn tuổi' }
];

// The 4 real POSTS first, then samples (sample: true) to exercise
// the filters; delete them once real articles exist. Newest first.
const ARTICLES = POSTS.concat([
  { id: 5, sample: true, title: 'Dinh dưỡng cho chó trưởng thành', species: ['cho'], topic: 'dinh-duong', ages: ['truong-thanh'], products: [1] },
  { id: 6, sample: true, title: 'Dạy chó con đi vệ sinh đúng chỗ', species: ['cho'], topic: 'hanh-vi', ages: ['con-non'] },
  { id: 7, sample: true, title: 'Các giống chó phổ biến ở Việt Nam', species: ['cho'], topic: 'giong', ages: [] },
  { id: 8, sample: true, title: 'Dinh dưỡng cho mèo theo từng độ tuổi', species: ['meo'], topic: 'dinh-duong', ages: [], products: [2] },
  { id: 9, sample: true, title: 'Hiểu ngôn ngữ cơ thể của mèo', species: ['meo'], topic: 'hanh-vi', ages: [], products: [10] },
  { id: 10, sample: true, title: 'Các giống mèo phổ biến', species: ['meo'], topic: 'giong', ages: [] },
  { id: 11, sample: true, title: 'Lịch tiêm phòng cho chó mèo theo tuổi', species: ['cho', 'meo'], topic: 'suc-khoe', ages: ['con-non'] },
  { id: 12, sample: true, title: 'Chăm sóc chó mèo lớn tuổi', species: ['cho', 'meo'], topic: 'suc-khoe', ages: ['lon-tuoi'] },
  { id: 13, sample: true, title: 'Sơ cứu khi thú cưng bị hóc dị vật', species: ['cho', 'meo'], topic: 'so-cuu', ages: [] },
  { id: 14, sample: true, title: 'Nghĩa vụ của chủ nuôi chó mèo theo quy định', species: ['cho', 'meo'], topic: 'nghia-vu', ages: [] },
  { id: 15, sample: true, title: 'Đưa thú cưng đi du lịch: chuẩn bị gì?', species: ['cho', 'meo'], topic: 'du-lich', ages: [], products: [9] },
  { id: 16, sample: true, title: 'Nuôi chim cảnh cho người mới', species: ['khac'], group: 'chim', topic: 'moi-nuoi', ages: [] },
  { id: 17, sample: true, title: 'Chăm sóc thỏ và các thú nhỏ', species: ['khac'], group: 'thu-nho', topic: 'moi-nuoi', ages: [] },
  { id: 18, sample: true, title: 'Bể cá cảnh đầu tiên', species: ['khac'], group: 'ca', topic: 'moi-nuoi', ages: [] },
  { id: 19, sample: true, title: 'Nuôi bò sát: những điều cần biết trước', species: ['khac'], group: 'bo-sat', topic: 'moi-nuoi', ages: [] }
]);

// Pet species id → KT_GROUPS id. 'khac' belongs to no group.
const KT_ANIMAL_GROUP = { chim: 'chim', bosat: 'bo-sat', ca: 'ca', tho: 'thu-nho', hamster: 'thu-nho', bou: 'thu-nho' };
// Months → KT_AGES with the same thresholds as the adoption
// age filter. Unknown → '' (matches all-age articles only).
const ktAgeOf = (months) => (typeof months !== 'number' ? '' : months < 12 ? 'con-non' : months <= 84 ? 'truong-thanh' : 'lon-tuoi');

// Answers to come from MyPet vets
const KT_FAQ = [
  { q: 'Bao lâu nên tẩy giun cho chó mèo một lần?', a: null },
  { q: 'Mèo bao nhiêu tuổi thì triệt sản được?', a: null },
  { q: 'Chó con mấy tháng tuổi thì tắm được?', a: null },
  { q: 'Thú cưng bỏ ăn bao lâu thì cần đưa đi khám?', a: null },
  { q: 'Có nên đăng ký PetID cho thú cưng không?', a: null }
];
