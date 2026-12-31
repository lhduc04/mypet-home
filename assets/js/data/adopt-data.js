/* Sample adoption data. Poster names are made up ("mẫu"). Posts made by the user live in AdoptPosts at the end.
   BACKEND: docs/api.md#adoption */
import { readList, writeJSON } from '../core/util.js';
import { Account } from '../core/layout.js';

// short = text on the photo badge; cls = adopt.css .ast--…
export const ADOPT_PET_STATUS = {
  'ready': { label: 'Sẵn sàng tìm chủ', short: 'Sẵn sàng', cls: 'ok' },
  'in-treatment': { label: 'Đang điều trị / chưa sẵn sàng', short: 'Đang điều trị', cls: 'wait' },
  'adopted': { label: 'Đã có chủ', short: 'Đã có chủ', cls: 'done' }
};

// next = what the applicant should do next
export const ADOPT_APP_STEPS = [
  { id: 'in-review', label: 'Chờ xem xét', next: 'Bên cho nuôi sẽ đọc đơn rồi liên hệ bạn qua SĐT / tin nhắn. Bạn có thể rút đơn nếu đổi ý.' },
  { id: 'in-talks', label: 'Đang trao đổi', next: 'Hai bên trao đổi, gọi video hoặc xem chỗ ở; thống nhất điều kiện và lịch bàn giao.' },
  { id: 'accepted', label: 'Được chấp nhận', next: 'Chuẩn bị đón bé: bàn giao thực tế và nhận hồ sơ PetID (sổ tiêm, lịch sử khám).' },
  { id: 'completed', label: 'Đã hoàn tất', next: 'Cập nhật ảnh và tình hình của bé ở các mốc 7 ngày · 1 tháng · 3 tháng.' }
];
export const ADOPT_APP_CLOSED = { id: 'closed', label: 'Đã đóng' };   // rejected, withdrawn, or the pet went to someone else

export const ADOPT_TEMPER = { yes: 'Có', no: 'Không', 'unknown': 'Chưa rõ' };
export const ADOPT_SHED = ['', 'Ít', 'Vừa', 'Nhiều'];   // 1–3

// text = shown on the post; self = what the applicant ticks in step 1 (hard gate)
export const REQ = {
  screens: { text: 'Ban công / cửa sổ có lưới an toàn', self: 'Nhà tôi có lưới an toàn ở ban công / cửa sổ, hoặc sẽ lắp xong trước khi nhận bé' },
  fence: { text: 'Nhà có cổng / sân rào kín, không thả rông', self: 'Nhà tôi có cổng / sân rào kín và tôi không thả rông bé' },
  consent: { text: 'Chủ nhà / gia đình đồng ý cho nuôi', self: 'Chủ nhà (nếu ở thuê) và mọi người ở cùng đã đồng ý cho tôi nuôi bé' },
  vaccinatedPets: { text: 'Thú cưng đang có trong nhà (nếu có) đã tiêm phòng đầy đủ', self: 'Thú cưng đang có trong nhà tôi (nếu có) đã tiêm phòng đầy đủ' },
  hn: { text: 'Chỉ giao trong Hà Nội', self: 'Tôi đang sống ở Hà Nội' },
  hcm: { text: 'Chỉ giao trong TP. Hồ Chí Minh', self: 'Tôi đang sống ở TP. Hồ Chí Minh' },
  dn: { text: 'Chỉ giao trong Đà Nẵng', self: 'Tôi đang sống ở Đà Nẵng' },
  someoneHome: { text: 'Có người ở nhà phần lớn thời gian trong ngày', self: 'Nhà tôi có người ở nhà phần lớn thời gian trong ngày' }
};

export const ADOPT_POSTERS = {
  shelterA: { name: 'Trạm cứu hộ mẫu A', kind: 'Trạm cứu hộ', verified: true, rehomed: '' },
  shelterB: { name: 'Trạm cứu hộ mẫu B', kind: 'Trạm cứu hộ', verified: true, rehomed: '' },
  person1: { name: 'Người cho nuôi mẫu C', kind: 'Cá nhân', verified: true, rehomed: '' },
  person2: { name: 'Người cho nuôi mẫu D', kind: 'Cá nhân', verified: false, rehomed: '' }
};

/* species: cho | meo | khac · ageMonths drives the age filter · fee: suggested fee (0 =
   none), agreed between the two sides · monthly: running costs · medical · care · temper */
export const ADOPT_PETS = [
  {
    id: 'muop', name: 'Mướp', species: 'cat', kind: 'Mèo ta', sex: 'Cái', age: '6 tháng', ageMonths: 6, weight: '2,8 kg',
    status: 'ready', province: 'Hà Nội', ward: 'Phường Cầu Giấy', bg: '#F4E3C8', img: 'assets/images/posts/kitten-tabby.webp', poster: 'shelterA', applicants: 4,
    vaccinated: true, neutered: true, petid: true,
    medical: ['Tiêm đủ 2 mũi', 'Đã triệt sản', 'Đã tẩy giun', 'Test FIV/FeLV âm tính'],
    monthly: [['Thức ăn hạt / pate', '200–250k'], ['Cát vệ sinh', '80–100k'], ['Tẩy giun, nhỏ gáy', '~30k']], monthlyTotal: '310–380k',
    fee: 300000, feeNote: '1 mũi tiêm nhắc + một phần phí triệt sản',
    care: { shed: 2, groom: '2 lần / tuần', toilet: 'Đã dùng khay cát', move: 'Chủ yếu trong nhà' },
    temper: { note: 'Nhát người lạ 2–3 ngày đầu, sau đó rất quấn người.', kids: 'yes', cats: 'yes', dogs: 'unknown', diet: 'Không' },
    reqs: ['screens', 'consent', 'hn'],
    story: 'Mướp được nhặt ở bãi gửi xe khi khoảng 1 tháng tuổi, đã được chăm và tiêm phòng đầy đủ tại trạm. Bé thích nằm cạnh cửa sổ và chơi cần câu lông.'
  },
  {
    id: 'vang', name: 'Vàng', species: 'dog', kind: 'Chó ta', sex: 'Đực', age: '2 tuổi', ageMonths: 24, weight: '14 kg',
    status: 'ready', province: 'Hà Nội', ward: 'Phường Hà Đông', bg: '#F6E7C1', img: 'assets/images/posts/dog-yellow.webp', poster: 'person1', applicants: 2,
    vaccinated: true, neutered: false, petid: true,
    medical: ['Tiêm dại + 7 bệnh', 'Đã tẩy giun', 'Chưa triệt sản'],
    monthly: [['Thức ăn hạt', '400–500k'], ['Tẩy giun, phòng ve', '~60k'], ['Tắm, vệ sinh', '~50k']], monthlyTotal: '510–610k',
    fee: 0, feeNote: '',
    care: { shed: 2, groom: '1 lần / tuần', toilet: 'Đi vệ sinh khi được dắt ra ngoài', move: 'Cần dắt đi dạo 2 lần mỗi ngày' },
    temper: { note: 'Hiền, nghe lời, đã biết ngồi và chờ ăn.', kids: 'yes', cats: 'no', dogs: 'yes', diet: 'Không' },
    reqs: ['fence', 'consent', 'hn'],
    story: 'Gia đình chuyển vào chung cư không được nuôi chó nên cần tìm chủ mới cho Vàng. Bé quen ở nhà có sân và rất thích chạy chơi.'
  },
  {
    id: 'bong-hcm', name: 'Bông', species: 'cat', kind: 'Mèo Anh lông ngắn lai', sex: 'Cái', age: '3 tuổi', ageMonths: 36, weight: '4 kg',
    status: 'ready', province: 'TP. Hồ Chí Minh', ward: 'Phường Sài Gòn', bg: '#E6EEF8', img: 'assets/images/posts/cat-golden.webp', poster: 'shelterB', applicants: 6,
    vaccinated: true, neutered: true, petid: true,
    medical: ['Tiêm đủ 3 mũi', 'Đã triệt sản', 'Đã tẩy giun'],
    monthly: [['Thức ăn hạt / pate', '250–350k'], ['Cát vệ sinh', '100–120k'], ['Tẩy giun, nhỏ gáy', '~30k']], monthlyTotal: '380–500k',
    fee: 500000, feeNote: 'Phí triệt sản và 3 mũi tiêm',
    care: { shed: 3, groom: 'Mỗi ngày vào mùa thay lông', toilet: 'Đã dùng khay cát', move: 'Chủ yếu trong nhà' },
    temper: { note: 'Điềm tĩnh, thích được vuốt ve, không thích bị bế lâu.', kids: 'unknown', cats: 'yes', dogs: 'no', diet: 'Không' },
    reqs: ['screens', 'consent', 'vaccinatedPets', 'hcm'],
    story: 'Bông được trạm tiếp nhận khi chủ cũ đi nước ngoài. Bé đã quen nếp sinh hoạt trong nhà, ăn uống ngoan.'
  },
  {
    id: 'mit', name: 'Mít', species: 'dog', kind: 'Poodle lai', sex: 'Đực', age: '5 tuổi', ageMonths: 60, weight: '6 kg',
    status: 'ready', province: 'TP. Hồ Chí Minh', ward: 'Phường Bến Thành', bg: '#EFE3D3', img: 'assets/images/posts/dog-maltipoo.webp', poster: 'person2', applicants: 1,
    vaccinated: true, neutered: true, petid: false,
    medical: ['Tiêm dại + 7 bệnh', 'Đã triệt sản', 'Lấy cao răng 2026'],
    monthly: [['Thức ăn hạt', '250–300k'], ['Cắt tỉa lông', '~150k'], ['Tẩy giun, phòng ve', '~50k']], monthlyTotal: '450–500k',
    fee: 0, feeNote: '',
    care: { shed: 1, groom: 'Chải mỗi ngày, cắt tỉa 1–2 tháng / lần', toilet: 'Đi vệ sinh đúng tấm lót', move: 'Dắt đi dạo 1 lần mỗi ngày' },
    temper: { note: 'Quấn chủ, hay sủa khi có người lạ gõ cửa.', kids: 'yes', cats: 'yes', dogs: 'yes', diet: 'Không' },
    reqs: ['consent', 'someoneHome', 'hcm'],
    story: 'Chủ cũ lớn tuổi không còn đủ sức chăm nên nhờ đăng tin tìm nhà mới cho Mít.'
  },
  {
    id: 'tun', name: 'Tũn', species: 'cat', kind: 'Mèo mướp', sex: 'Đực', age: '2 tháng', ageMonths: 2, weight: '0,8 kg',
    status: 'in-treatment', province: 'Hà Nội', ward: 'Phường Hoàn Kiếm', bg: '#F1E6DA', img: 'assets/images/posts/kitten-small.webp', poster: 'shelterA', applicants: 0,
    vaccinated: false, neutered: false, petid: false,
    medical: ['Đang điều trị nấm da (còn khoảng 2 tuần)', 'Chưa tiêm phòng'],
    monthly: [['Pate / sữa cho mèo con', '200–300k'], ['Cát vệ sinh', '80–100k']], monthlyTotal: '280–400k',
    fee: 0, feeNote: '',
    care: { shed: 1, groom: 'Chưa cần', toilet: 'Đang tập dùng khay cát', move: 'Trong nhà' },
    temper: { note: 'Hiếu động, thích leo trèo.', kids: 'unknown', cats: 'yes', dogs: 'unknown', diet: 'Thuốc bôi nấm theo chỉ định' },
    reqs: ['screens', 'consent', 'hn'],
    story: 'Tũn được tìm thấy trong thùng các-tông cùng 2 anh chị em. Trạm sẽ nhận đơn khi bé khỏi nấm và tiêm mũi đầu.'
  },
  {
    id: 'kem', name: 'Kem', species: 'other', kind: 'Thỏ Hà Lan', sex: 'Cái', age: '1 tuổi', ageMonths: 12, weight: '1,6 kg',
    status: 'ready', province: 'Đà Nẵng', ward: 'Phường Hải Châu', bg: '#FBE7E1', img: 'assets/images/posts/rabbit-brown-white.webp', poster: 'person1', applicants: 0,
    vaccinated: false, neutered: false, petid: false,
    medical: ['Khám tổng quát 11/2026: khỏe', 'Thỏ không cần tiêm như chó mèo'],
    monthly: [['Cỏ khô, rau, cám', '150–200k'], ['Lót chuồng', '~50k']], monthlyTotal: '200–250k',
    fee: 0, feeNote: '',
    care: { shed: 2, groom: '2 lần / tuần', toilet: 'Đã dùng khay trong chuồng', move: 'Cần thả chơi ngoài chuồng 2–3 giờ mỗi ngày' },
    temper: { note: 'Nhút nhát, sợ tiếng động lớn.', kids: 'no', cats: 'no', dogs: 'no', diet: 'Không ăn rau có nước, không ăn đồ ngọt' },
    reqs: ['consent', 'dn'],
    story: 'Kem cần một gia đình yên tĩnh, có chỗ cho bé chạy nhảy ngoài chuồng mỗi ngày.'
  },
  {
    id: 'muc', name: 'Mực', species: 'dog', kind: 'Chó ta', sex: 'Cái', age: '8 tuổi', ageMonths: 96, weight: '12 kg',
    status: 'ready', province: 'Hà Nội', ward: 'Phường Long Biên', bg: '#E3E1DD', img: 'assets/images/posts/dog-black-senior.webp', poster: 'shelterB', applicants: 0,
    vaccinated: true, neutered: true, petid: true,
    medical: ['Tiêm dại + 7 bệnh', 'Đã triệt sản', 'Xét nghiệm máu: chức năng thận hơi yếu'],
    monthly: [['Thức ăn hạt cho chó lớn tuổi', '400–500k'], ['Tái khám định kỳ', '~100k']], monthlyTotal: '500–600k',
    fee: 0, feeNote: '',
    care: { shed: 2, groom: '1 lần / tuần', toilet: 'Đi vệ sinh khi được dắt ra ngoài', move: 'Đi dạo chậm 2 lần mỗi ngày' },
    temper: { note: 'Rất hiền, thích nằm cạnh người.', kids: 'yes', cats: 'yes', dogs: 'yes', diet: 'Hạt dành cho chó lớn tuổi, hạn chế muối' },
    reqs: ['fence', 'consent', 'hn'],
    story: 'Mực đã ở trạm hơn 1 năm. Bé không còn nhanh nhẹn nhưng rất tình cảm, hợp với gia đình thích sự yên bình.'
  },
  {
    id: 'sua', name: 'Sữa', species: 'cat', kind: 'Mèo ta lông trắng', sex: 'Cái', age: '1 tuổi', ageMonths: 12, weight: '3,2 kg',
    status: 'adopted', province: 'Hà Nội', ward: 'Phường Tây Hồ', bg: '#F2F6F9', img: 'assets/images/posts/cat-white.webp', poster: 'shelterA', applicants: 5,
    vaccinated: true, neutered: true, petid: true,
    medical: ['Tiêm đủ 2 mũi', 'Đã triệt sản'],
    monthly: [['Thức ăn hạt / pate', '200–250k'], ['Cát vệ sinh', '80–100k']], monthlyTotal: '280–350k',
    fee: 200000, feeNote: 'Một phần phí triệt sản',
    care: { shed: 2, groom: '2 lần / tuần', toilet: 'Đã dùng khay cát', move: 'Chủ yếu trong nhà' },
    temper: { note: 'Thân thiện.', kids: 'yes', cats: 'yes', dogs: 'unknown', diet: 'Không' },
    reqs: ['screens', 'consent', 'hn'],
    story: 'Sữa đã về nhà mới, hồ sơ PetID đã chuyển sang chủ mới.'
  }
];

/* Stores for applications and own posts. Same pattern as PetData (pet-data.js): reads return a Promise,
   writes are still synchronous in the demo and return false (or null) when the browser refuses to store.
     AdoptApps.list()           → Promise<[application]>
     AdoptApps.activeFor(petId) → Promise<application | undefined>   an open one blocks a second application
     AdoptApps.add(app)         → bool
     AdoptApps.withdraw(id)     → bool
     AdoptApps.advanceDemo(id)  → application | null   demo only: plays the poster moving it one step on
     AdoptPosts.list()          → Promise<[post]>
     AdoptPosts.add(post)       → bool   one post per pet: replaces the same id
     AdoptPosts.remove(id)      → bool
   The adoption list itself (ADOPT_PETS plus own posts, merged below at load) stays synchronous, like
   ACCOUNT_PETS: it moves to a Promise together with the other boot data. BACKEND: docs/api.md#adoption */
export const AdoptApps = {
  KEY: 'mypet_adopt_apps',
  read() { return readList(this.KEY).filter((a) => a && typeof a.id === 'string' && typeof a.petId === 'string'); },
  list() { return Promise.resolve().then(() => this.read()); },
  activeFor(petId) { return this.list().then((all) => all.find((a) => a.petId === petId && a.status !== ADOPT_APP_CLOSED.id)); },
  add(app) { return writeJSON(this.KEY, [app, ...this.read()]); },
  withdraw(id) {
    return !!this.change(id, (a) => (a.status === ADOPT_APP_CLOSED.id || a.status === 'completed' ? null
      : { status: ADOPT_APP_CLOSED.id, closedReason: 'Bạn đã rút đơn.', closedAt: new Date().toISOString() }));
  },
  advanceDemo(id) {
    return this.change(id, (a) => {
      const i = ADOPT_APP_STEPS.findIndex((s) => s.id === a.status);
      return i < 0 || i >= ADOPT_APP_STEPS.length - 1 ? null : { status: ADOPT_APP_STEPS[i + 1].id };
    });
  },
  // patch(application) → fields to merge, or null when it does not allow the change
  change(id, patch) {
    const list = this.read();
    const i = list.findIndex((a) => a.id === id);
    const p = i < 0 ? null : patch(list[i]);
    if (!p) return null;
    list[i] = { ...list[i], ...p };
    return writeJSON(this.KEY, list) ? list[i] : null;
  }
};

// Posts made by this account (adopt-post.html), stored in the browser. Same shape as ADOPT_PETS
// plus fromPet, customReqs, createdAt. Added to the start of the list with mine: true.
export const ADOPT_AREA_REQ = { 'Hà Nội': 'hn', 'TP. Hồ Chí Minh': 'hcm', 'Đà Nẵng': 'dn' };   // province → "only within …" requirement
export const AdoptPosts = {
  KEY: 'mypet_adopt_my_posts',
  // skip broken or incomplete records so the page keeps working
  valid: (p) => !!p && typeof p.id === 'string' && typeof p.name === 'string' && ['dog', 'cat', 'other'].includes(p.species)
    && Array.isArray(p.monthly) && Array.isArray(p.medical) && Array.isArray(p.reqs) && !!p.care && !!p.temper,
  read() { return readList(this.KEY).filter(this.valid); },
  list() { return Promise.resolve().then(() => this.read()); },
  add(post) { return writeJSON(this.KEY, [post, ...this.read().filter((p) => p.id !== post.id)]); },
  remove(id) { return writeJSON(this.KEY, this.read().filter((p) => p.id !== id)); }
};
(function addMyPosts() {
  const me = Account.get();
  ADOPT_POSTERS.me = { name: me.ownerName || 'Bạn', kind: 'Cá nhân', verified: false, rehomed: '' };
  AdoptPosts.read().reverse().forEach((p) => {
    (p.customReqs || []).forEach((r) => { REQ[r.key] = { text: r.text, self: `Tôi đáp ứng được: ${r.text}` }; });
    ADOPT_PETS.unshift({ ...p, poster: 'me', mine: true, applicants: 0 });
  });
}());

export const adoptPet = (id) => ADOPT_PETS.find((p) => p.id === id);
