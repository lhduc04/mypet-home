/* Display settings. Loads first in <head>, before the CSS, so the theme applies before paint.
   localStorage 'mypet_ui' = { theme: 'light' | 'dark' | 'system' (follow OS), font: 'small' | 'medium' | 'large', motion: true = reduced, accent: 'green' | 'blue' | 'purple' | 'pink', homeOrder, homeHidden, quickOff, shortcuts (3–5 ids), views: per-page list view }
   Sets data-theme, data-font, data-motion and data-accent on <html> for style.css. Buttons: account.html?section=settings (account.js section 8).
   BACKEND: save per account (PATCH /api/me/preferences) */
const UIPrefs = (() => {
  const KEY = 'mypet_ui';
  const ACCENTS = ['green', 'blue', 'purple', 'pink'];
  // Home blocks that can be hidden or reordered. The banner stays first,
  // "join" and the footer stay last. id = data-home-block in index.html.
  const HOME_BLOCKS = [
    { id: 'vets', label: 'Cơ sở thú y' },
    { id: 'lost', label: 'Thú cưng thất lạc gần bạn' },
    { id: 'registration', label: 'Khai báo thông tin (PetID)' },
    { id: 'community', label: 'Cùng nhau vì thú cưng' },
    { id: 'articles', label: 'Bài viết cho người nuôi' }
  ];
  // Shortcuts under the home banner (user picks 3–5). icon = id in the layout.js sprite.
  const SHORTCUTS = [
    { id: 'booking', label: 'Đặt lịch khám thú y', href: 'vet-booking.html', icon: 'i-calendar' },
    { id: 'vets', label: 'Cơ sở thú y', href: 'vets.html', icon: 'i-pin' },
    { id: 'lost', label: 'Tìm thú cưng thất lạc', href: 'lost.html', icon: 'i-search' },
    { id: 'shop', label: 'Mua sắm phụ kiện', href: 'petshop.html', icon: 'i-bag' },
    { id: 'knowledge', label: 'Kiến thức nuôi thú cưng', href: 'knowledge.html', icon: 'i-book' },
    { id: 'adopt', label: 'Nhận nuôi thú cưng', href: 'adopt.html', icon: 'i-heart' },
    { id: 'my-pets', label: 'Thú cưng của tôi', href: 'pet-profile.html', icon: 'i-paw' },
    { id: 'found', label: 'Tôi nhặt được thú cưng', href: 'found-report.html', icon: 'i-flag' },
    { id: 'ambassadors', label: 'Đại sứ MyPet', href: 'ambassadors.html', icon: 'i-user' }
  ];
  const SHORTCUT_MIN = 3;
  const SHORTCUT_MAX = 5;
  const DEFAULTS = {
    theme: 'light', font: 'medium', motion: false, accent: 'green',
    homeOrder: HOME_BLOCKS.map((b) => b.id), homeHidden: [], quickOff: false,
    shortcuts: SHORTCUTS.slice(0, 5).map((s) => s.id),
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
