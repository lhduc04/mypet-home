/* Display settings. Loads first in <head>, before the CSS, so the theme applies before paint.
   localStorage 'mypet_ui' = { theme: 'light' | 'dark' | 'system' (follow OS), font: 'small' | 'medium' | 'large', motion: true = reduced, accent: 'green' | 'blue' | 'purple' | 'pink', homeOrder, homeHidden, quickOff, shortcuts (3–5 ids), views: per-page list view }
   Sets data-theme, data-font, data-motion and data-accent on <html> for style.css. Buttons: account.html?section=settings (account.js section 8).
   BACKEND: docs/api.md#account-and-login */
/* Stored data from before the English codes (2026-12-29) used Vietnamese slugs ('cho', 'cho-xac-nhan', …).
   This renames them once, before any script reads storage; mypet_codes_v = '1' marks it done.
   Corrupt or unreadable entries are left alone: each store validates what it reads. */
(function migrateCodes() {
  const DONE = 'mypet_codes_v';
  let ls;
  try { ls = localStorage; if (ls.getItem(DONE) === '1') return; } catch (e) { return; }
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const to = (map) => (v) => (typeof v === 'string' && has(map, v) ? map[v] : v);
  const list = (fn) => (v) => (Array.isArray(v) ? v.map(fn) : v);
  const rows = (fn) => (v) => (Array.isArray(v) ? v.map((x) => (x && typeof x === 'object' ? fn(x) : x)) : v);
  const keys = (map) => (o) => {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return o;
    const out = {};
    Object.keys(o).forEach((k) => { out[has(map, k) ? map[k] : k] = o[k]; });
    return out;
  };
  // field → converter, for one object
  const fields = (spec) => (o) => {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return o;
    const out = { ...o };
    Object.keys(spec).forEach((k) => { if (has(out, k)) out[k] = spec[k](out[k]); });
    return out;
  };

  const SPECIES = to({ cho: 'dog', meo: 'cat', khac: 'other', chim: 'bird', tho: 'rabbit', ca: 'fish', bou: 'guinea-pig', bosat: 'reptile' });
  const STOCK = { 'cho-golden': 'dog-golden', 'cho-corgi': 'dog-corgi', 'cho-pug': 'dog-pug', 'cho-nho': 'dog-fluffy',
    'meo-trang-nau': 'cat-white-brown', 'meo-cam': 'cat-orange', 'meo-den-trang': 'cat-black-white', 'meo-xam': 'cat-grey',
    'tho-xam': 'rabbit-grey', 'tho-trang-nau': 'rabbit-lop', 'bo-u': 'guinea-pig', vet: 'parrot' };
  const PHOTO = (v) => (typeof v === 'string'
    ? v.replace(/^assets\/images\/pets\/([a-z-]+)\.jpg$/, (m, id) => `assets/images/pets/${has(STOCK, id) ? STOCK[id] : id}.jpg`) : v);
  const MINE = (v) => (typeof v === 'string' && v.startsWith('toi-') ? `mine-${v.slice(4)}` : v);
  const HOME = to({ 'thu-y': 'vets', 'that-lac': 'lost', 'khai-bao': 'registration', 'cong-dong': 'community', 'bai-viet': 'articles' });
  const SHORTCUT = to({ 'dat-lich': 'booking', 'thu-y': 'vets', 'that-lac': 'lost', 'mua-sam': 'shop', 'kien-thuc': 'knowledge',
    'nhan-nuoi': 'adopt', 'thu-cung': 'my-pets', 'nhat-duoc': 'found', 'dai-su': 'ambassadors' });
  const CAMPAIGN = { 'thit-cho-meo': 'dog-cat-meat', 'lo-mo': 'slaughterhouse' };

  const STORES = {
    mypet_ui: fields({
      theme: to({ sang: 'light', toi: 'dark', may: 'system' }),
      font: to({ nho: 'small', vua: 'medium', lon: 'large' }),
      accent: to({ xanh: 'green', bien: 'blue', tim: 'purple', hong: 'pink' }),
      homeOrder: list(HOME), homeHidden: list(HOME), shortcuts: list(SHORTCUT),
      views: (v) => {
        const o = keys({ 'nhan-nuoi': 'adopt', 'kien-thuc': 'knowledge', 'that-lac': 'lost', 'thu-y': 'vets' })(v);
        if (o && typeof o === 'object') Object.keys(o).forEach((k) => { o[k] = to({ luoi: 'grid', hang: 'list' })(o[k]); });
        return o;
      }
    }),
    mypet_owner: fields({ ownerGender: to({ nam: 'male', nu: 'female', khac: 'other', 'khong-noi': 'unspecified' }) }),
    mypet_pets_created: rows(fields({ animal: SPECIES, species: SPECIES, photo: PHOTO })),
    mypet_pet_edits: (o) => (o && typeof o === 'object' ? Object.fromEntries(Object.entries(o)
      .map(([id, ed]) => [id, ed && typeof ed === 'object' ? fields({ photo: PHOTO })(ed) : ed])) : o),
    mypet_pet_care: (o) => (o && typeof o === 'object' ? Object.fromEntries(Object.entries(o)
      .map(([id, c]) => [id, c && typeof c === 'object'
        ? fields({ health: rows(fields({ type: to({ tiem: 'vaccination', kham: 'visit', thuoc: 'medicine', 'xet-nghiem': 'lab-test' }) })) })(c) : c])) : o),
    mypet_expenses: fields({ items: rows(fields({ cat: to({ an: 'food', yte: 'vet-care', vesinh: 'grooming', phukien: 'accessories', dichvu: 'services', khac: 'other' }) })) }),
    mypet_appointments: rows(fields({ status: to({ 'cho-xac-nhan': 'pending', 'da-xac-nhan': 'confirmed', 'da-hoan-thanh': 'completed', 'da-huy': 'cancelled', 'tu-choi': 'rejected' }) })),
    mypet_orders: rows(fields({
      status: to({ 'cho-xac-nhan': 'pending', 'dang-giao': 'shipping', 'da-giao': 'delivered', 'da-huy': 'cancelled' }),
      payStatus: to({ 'cho-thanh-toan': 'awaiting-payment', 'da-thanh-toan': 'paid', 'cho-hoan-tien': 'refund-pending', 'khong-thu': 'not-charged' })
    })),
    mypet_adopt_apps: rows(fields({
      petId: MINE,
      status: to({ 'cho-xem-xet': 'in-review', 'dang-trao-doi': 'in-talks', 'duoc-chap-nhan': 'accepted', 'da-hoan-tat': 'completed', 'da-dong': 'closed' })
    })),
    mypet_adopt_my_posts: rows(fields({
      id: MINE, species: SPECIES, poster: to({ toi: 'me' }),
      status: to({ 'san-sang': 'ready', 'dieu-tri': 'in-treatment', 'da-co-chu': 'adopted' }),
      reqs: list(to({ luoi: 'screens', rao: 'fence', dongY: 'consent', tiemNha: 'vaccinatedPets', oNha: 'someoneHome' })),
      temper: (t) => (t && typeof t === 'object' ? fields(Object.fromEntries(['kids', 'cats', 'dogs']
        .map((k) => [k, to({ co: 'yes', khong: 'no', 'chua-ro': 'unknown' })])))(t) : t)
    })),
    mypet_adopt_saved: list(MINE),
    mypet_lost_mine: fields({
      posts: rows(fields({ species: SPECIES })),
      claims: rows(fields({ status: to({ 'cho-duyet': 'under-review', 'hen-nhan': 'pickup-set', 'da-nhan': 'collected', 'da-dong': 'closed' }) }))
    }),
    mypet_members: rows(fields({ status: to({ cho: 'pending', 'da-nhan': 'accepted' }) })),
    mypet_campaign_signs: keys(CAMPAIGN),
    mypet_campaign_votes: keys(CAMPAIGN),
    mypet_declare_checklist: list(to({ anh: 'photo', chu: 'owner', diachi: 'address', loai: 'species', ma: 'code', nguon: 'source', tiem: 'vaccination' })),
    mypet_notif_read: list(to({ 'c-milo-dai': 'c-milo-rabies', 'c-mochi-giun': 'c-mochi-deworm', 'c-bong-kham': 'c-bong-checkup' }))
  };
  const run = (store, key, fn) => {
    try {
      const raw = store.getItem(key);
      if (raw !== null) store.setItem(key, JSON.stringify(fn(JSON.parse(raw))));
    } catch (e) { /* corrupt JSON or storage full: leave this key as it is */ }
  };
  Object.keys(STORES).forEach((k) => run(ls, k, STORES[k]));
  try { run(sessionStorage, 'mypet_vote_pending', fields({ id: to(CAMPAIGN) })); } catch (e) { }
  try { ls.setItem(DONE, '1'); } catch (e) { }
})();

/* Old links (bookmarks, shared posts, QR prints) use the Vietnamese params and anchors,
   e.g. account.html?muc=lich-hen or policies.html#bao-mat. Rewritten in place before any
   script reads location. Values of pet, code, q and role are user data and never touched. */
(function redirectOldLinks() {
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const PARAM = { muc: 'section', loai: 'species', nhom: 'group', 'chu-de': 'topic', 'danh-muc': 'category', 'khu-vuc': 'area',
    tuoi: 'age', gioi: 'sex', 'suc-khoe': 'health', hop: 'fit', phi: 'fee', 'tat-ca': 'all', 'go-tin': 'removed', dangnhap: 'login',
    xem: 'view', ngay: 'day', nhac: 'remind', thang: 'month', them: 'add' };
  const VALUE = {
    // account sections, lost tabs, views
    'thanh-vien': 'members', 'don-nhan-nuoi': 'adoptions', 'lich-hen': 'appointments', 'don-hang': 'orders', 'tin-that-lac': 'lost-posts',
    'cai-dat-chung': 'settings', 'that-lac': 'lost', 'tha-rong': 'stray', 'cua-toi': 'mine', 'ban-do': 'map', tuan: 'week', thang: 'month',
    // vets
    'phong-kham': 'clinic', 'benh-vien': 'hospital', 'tiem-phong': 'vaccination', 'xet-nghiem': 'lab-test', loi: 'error',
    // species, knowledge groups and topics
    cho: 'dog', meo: 'cat', khac: 'other', chim: 'bird', tho: 'rabbit', ca: 'fish', bou: 'guinea-pig', bosat: 'reptile', 'bo-sat': 'reptile',
    'thu-nho': 'small-pet', 'moi-nuoi': 'new-pet', 'dinh-duong': 'nutrition', 'hanh-vi': 'behavior', 'suc-khoe': 'health', 'so-cuu': 'first-aid',
    giong: 'breeds', 'nghia-vu': 'owner-duties', 'du-lich': 'travel', 'con-non': 'young', 'truong-thanh': 'adult', 'lon-tuoi': 'senior',
    // shop categories
    hat: 'dry-food', pate: 'wet-food', 'banh-thuong': 'treats', 'bat-an': 'bowls', 'cat-ve-sinh': 'litter', 'vong-co': 'collars',
    'chuong-nem': 'beds', 'do-choi': 'toys', 'sua-tam': 'grooming-care', balo: 'carriers',
    // campaigns
    'thit-cho-meo': 'dog-cat-meat', 'lo-mo': 'slaughterhouse'
  };
  const AGE = { non: 'young', lon: 'adult', gia: 'senior' };   // adopt.html ?tuoi=
  const HASH = { 'trang-chu': 'home-settings', 'dang-ky': 'signup', 'dai-su': 'ambassadors', 'chung-nhan': 'certificate', 'bao-mat': 'privacy',
    'dieu-khoan': 'terms', 'du-lieu': 'data-protection', 'ky-ten': 'sign', 'chinh-sach': 'policy', 'cho-be': 'for-your-pet',
    // help.html topics and questions
    'petid-la-gi': 'what-is-petid', 'the-qr-deo-o-dau': 'where-qr-tag', 'mat-the': 'lost-tag', 'phi-petid': 'petid-fee',
    'quet-qr-thay-gi': 'what-scan-shows', 'tra-cuu-petid': 'petid-lookup', 'that-lac': 'lost', 'be-di-lac': 'pet-missing', 'nhat-duoc': 'found',
    'tha-rong': 'stray', 'nhan-nuoi': 'adopt', 'nop-don': 'apply', 'phi-nhan-nuoi': 'adoption-fee', 'tim-chu-moi': 'rehome', 'thu-y': 'vets',
    'dat-lich': 'booking', 'doi-lich': 'reschedule', 'gia-kham': 'prices', 'ho-so': 'profile', 'chuyen-chu': 'transfer', 'cung-cham': 'co-carers',
    'khai-bao': 'registration', 'giao-hang': 'delivery', 'thanh-toan': 'payment', 'doi-tra': 'returns', 'tai-khoan': 'account',
    'quen-mat-khau': 'forgot-password', 'doi-sdt': 'change-phone', 'xoa-tai-khoan': 'delete-account' };
  const KEEP = ['pet', 'code', 'q', 'role'];

  function hash(h) {
    const id = h.slice(1);
    if (has(HASH, id)) return `#${HASH[id]}`;
    let m = /^chu-de-(.+)$/.exec(id);
    if (m) return `#topic-${has(HASH, m[1]) ? HASH[m[1]] : m[1]}`;
    m = /^muc-(\d+)$/.exec(id);
    return m ? `#section-${m[1]}` : h;
  }
  // Returns the rewritten URL string, or null when nothing changed. Also used on ?next=.
  function rewrite(href) {
    let url;
    try { url = new URL(href, location.href); } catch (e) { return null; }
    const out = new URLSearchParams();
    let changed = false;
    url.searchParams.forEach((v, k) => {
      const name = has(PARAM, k) ? PARAM[k] : k;
      let val = v;
      if (name === 'next') val = rewrite(v) || v;
      else if (name === 'age') val = v.split(',').map((x) => (has(AGE, x) ? AGE[x] : x)).join(',');
      else if (!KEEP.includes(name)) val = v.split(',').map((x) => (has(VALUE, x) ? VALUE[x] : x)).join(',');
      if (name !== k || val !== v) changed = true;
      out.append(name, val);
    });
    const h = url.hash ? hash(url.hash) : '';
    if (!changed && h === url.hash) return null;
    // Untouched queries keep their own encoding
    const search = !changed ? url.search : out.toString() ? `?${out}` : '';
    const rel = /^https?:/.test(href) ? url.origin + url.pathname : url.pathname.split('/').pop();
    return rel + search + h;
  }
  const now = rewrite(location.href);
  if (now) try { history.replaceState(history.state, '', now); } catch (e) { /* file:// in some browsers: keep the old URL */ }
})();

const UIPrefs = (() => {
  const KEY = 'mypet_ui';
  const ACCENTS = ['green', 'blue', 'purple', 'pink'];
  // Home blocks that can be hidden or reordered. The banner / dashboard stays first,
  // "join" and the footer stay last. id = data-home-block in index.html. 'registration' was
  // removed (2026-12-30): its replacement shows only to logged-out visitors, who cannot open settings;
  // get() drops it from saved prefs. 'community' is hidden by default (2026-12-30, shorter home page);
  // users can turn it back on in Settings › Home.
  const HOME_BLOCKS = [
    { id: 'vets', label: 'Cơ sở thú y' },
    { id: 'lost', label: 'Thú cưng thất lạc gần bạn' },
    { id: 'community', label: 'Cùng nhau vì thú cưng' },
    { id: 'articles', label: 'Bài viết cho người nuôi' }
  ];
  // "Bạn cần gì hôm nay?" tasks under the home banner (user picks 3–5). icon = id in the layout.js sprite.
  // The defaults leave out what the header already offers (Đăng ký PetID, Báo mất, Hồ sơ thú cưng).
  const SHORTCUTS = [
    { id: 'booking', label: 'Đặt lịch khám thú y', href: 'vet-booking.html', icon: 'i-calendar' },
    { id: 'emergency', label: 'Cấp cứu 24/7', href: 'vets.html?emergency=1', icon: 'i-alert' },
    { id: 'vets', label: 'Cơ sở thú y', href: 'vets.html', icon: 'i-pin' },
    { id: 'lost', label: 'Tìm thú cưng thất lạc', href: 'lost.html', icon: 'i-search' },
    { id: 'shop', label: 'Mua sắm phụ kiện', href: 'petshop.html', icon: 'i-bag' },
    { id: 'knowledge', label: 'Kiến thức nuôi thú cưng', href: 'knowledge.html', icon: 'i-book' },
    { id: 'adopt', label: 'Nhận nuôi thú cưng', href: 'adopt.html', icon: 'i-heart' },
    { id: 'my-pets', label: 'Thú cưng của tôi', href: 'account.html?section=pets', icon: 'i-paw' },
    { id: 'found', label: 'Tôi nhặt được thú cưng', href: 'found-report.html', icon: 'i-flag' },
    { id: 'ambassadors', label: 'Đại sứ MyPet', href: 'ambassadors.html', icon: 'i-user' }
  ];
  const SHORTCUT_MIN = 3;
  const SHORTCUT_MAX = 5;
  const DEFAULTS = {
    theme: 'light', font: 'medium', motion: false, accent: 'green',
    homeOrder: HOME_BLOCKS.map((b) => b.id), homeHidden: ['community'], quickOff: false,
    shortcuts: ['booking', 'emergency', 'found', 'adopt'],
    views: {}
  };
  const root = document.documentElement;
  const darkOS = matchMedia('(prefers-color-scheme: dark)');
  const reduceOS = matchMedia('(prefers-reduced-motion: reduce)');

  // Unknown or corrupt values fall back to the default for that field
  function get() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
    const p = { ...DEFAULTS, ...saved };
    const list = (v) => (Array.isArray(v) ? v : []);
    const blockIds = HOME_BLOCKS.map((b) => b.id);
    // Drops unknown ids; blocks added later go last
    p.homeOrder = [...new Set([...list(p.homeOrder).filter((id) => blockIds.includes(id)), ...blockIds])];
    p.homeHidden = list(p.homeHidden).filter((id) => blockIds.includes(id));
    const sc = [...new Set(list(p.shortcuts).filter((id) => SHORTCUTS.some((s) => s.id === id)))];
    p.shortcuts = sc.length >= SHORTCUT_MIN && sc.length <= SHORTCUT_MAX ? sc : [...DEFAULTS.shortcuts];
    p.views = p.views && typeof p.views === 'object' ? { ...p.views } : {};
    if (!ACCENTS.includes(p.accent)) p.accent = DEFAULTS.accent;
    return p;
  }
  function apply(p = get()) {
    const dark = p.theme === 'dark' || (p.theme === 'system' && darkOS.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    if (p.font === 'small' || p.font === 'large') root.dataset.font = p.font; else delete root.dataset.font;
    if (p.motion) root.dataset.motion = 'reduced'; else delete root.dataset.motion;
    if (p.accent !== 'green') root.dataset.accent = p.accent; else delete root.dataset.accent;
  }
  // Overwrites only the given fields
  function set(patch) {
    const p = { ...get(), ...patch };
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* storage blocked: still apply on this page */ }
    apply(p);
    return p;
  }
  // "Khôi phục mặc định": forget every saved setting
  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) { }
    apply();
    return get();
  }
  const onChange = (mq, fn) => (mq.addEventListener ? mq.addEventListener('change', fn) : mq.addListener(fn));   // old Safari only has addListener

  apply();
  onChange(darkOS, () => apply());                                              // "follow OS" changes with the OS
  window.addEventListener('storage', (e) => { if (e.key === KEY) apply(); });   // another tab changed it

  const reduced = () => get().motion || reduceOS.matches;
  return {
    get, set, apply, reset,
    reduced,
    scroll: () => (reduced() ? 'auto' : 'smooth'),
    // 'grid' (default) | 'list'. key = page name.
    view: (key) => (get().views[key] === 'list' ? 'list' : 'grid'),
    setView: (key, v) => set({ views: { ...get().views, [key]: v } }),
    HOME_BLOCKS, SHORTCUTS, SHORTCUT_MIN, SHORTCUT_MAX
  };
})();

/* Presenter mode. .demo-only elements ("Demo: …" buttons that play the other
   party, presenter notes) are hidden by default. ?demo=1 turns them on and
   is remembered, ?demo=0 turns them off. Sets data-demo="1" on <html>. */
const DemoMode = (() => {
  const KEY = 'mypet_demo';
  const qs = new URLSearchParams(location.search).get('demo');
  try {
    if (qs === '1') localStorage.setItem(KEY, '1');
    if (qs === '0') localStorage.removeItem(KEY);
  } catch (e) { /* storage blocked: this page only */ }
  let on = qs === '1';
  try { on = localStorage.getItem(KEY) === '1'; } catch (e) { }
  if (on) document.documentElement.dataset.demo = '1';
  return {
    on: () => on,
    off() { try { localStorage.removeItem(KEY); } catch (e) { } on = false; delete document.documentElement.dataset.demo; }
  };
})();
