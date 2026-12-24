/* =========================================================
   CHIẾN DỊCH CỘNG ĐỒNG – campaign.html
   Nạp sau: layout.js ($, $$, esc, Account, showToast, shareLink).
   Ký tên không cần đăng nhập; mỗi trình duyệt ký 1 lần cho mỗi chiến dịch.
   mypet_campaign_signs = { '<id chiến dịch>': { name, contact, province, showName, at } }
   BACKEND: POST /api/campaigns/{id}/signatures (chống ký trùng theo email / SĐT, có captcha)
            GET /api/campaigns/{id} → số chữ ký, mục tiêu, danh sách người cho hiện tên
            DELETE /api/campaigns/{id}/signatures/me
   ========================================================= */
const CAMPAIGN_ID = 'thit-cho-meo';
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const phoneDigits = (v) => String(v || '').replace(/[\s.-]/g, '').replace(/^\+84/, '0');
const isPhone = (v) => /^0\d{9}$/.test(phoneDigits(v));

const CampaignSign = {
  KEY: 'mypet_campaign_signs',
  all() {
    try {
      const v = JSON.parse(localStorage.getItem(this.KEY));
      return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    } catch (e) { return {}; }
  },
  get() {
    const s = this.all()[CAMPAIGN_ID];
    const str = (x) => typeof x === 'string';
    return s && str(s.name) && str(s.contact) && str(s.province) && str(s.at) ? s : null;
  },
  set(rec) {
    const all = this.all();
    if (rec) all[CAMPAIGN_ID] = rec; else delete all[CAMPAIGN_ID];
    try { localStorage.setItem(this.KEY, JSON.stringify(all)); return true; } catch (e) { return false; }
  }
};

const form = $('#cp-form');

function paint() {
  const s = CampaignSign.get();
  form.hidden = !!s;
  $('#cp-thanks').hidden = !s;
  if (s) {
    $('#cp-thanks-text').textContent = `${s.name}, chữ ký của bạn được ghi ngày ${new Date(s.at).toLocaleDateString('vi-VN')}. `
      + (s.showName ? 'Tên bạn sẽ hiện trong danh sách người ủng hộ.' : 'Tên bạn không hiện công khai.');
  }
}

// Điền sẵn từ thông tin tài khoản (nếu đã đăng nhập)
if (Account.loggedIn()) {
  const me = Account.get();
  form.name.value = me.ownerName || '';
  form.contact.value = me.ownerEmail || me.ownerPhone || '';
  form.province.value = me.ownerProvince || '';
}

const RULES = {
  name: (v) => (!v ? 'Vui lòng nhập họ và tên.' : v.length < 2 ? 'Họ tên quá ngắn.' : ''),
  contact: (v) => (!v ? 'Vui lòng nhập email hoặc số điện thoại.' : isEmail(v) || isPhone(v) ? '' : 'Email hoặc số điện thoại (10 số, bắt đầu bằng 0) chưa đúng.'),
  province: (v) => (v ? '' : 'Vui lòng nhập tỉnh / thành phố.'),
  consent: (v, el) => (el.checked ? '' : 'Vui lòng đồng ý để MyPet lưu thông tin chữ ký.')
};
function check(name) {
  const el = form[name];
  const msg = RULES[name](el.value.trim(), el);
  $(`#e-cp-${name}`).textContent = msg;
  el.setAttribute('aria-invalid', String(!!msg));
  return !msg;
}
form.addEventListener('input', (e) => {
  const n = e.target.name;
  if (RULES[n] && e.target.getAttribute('aria-invalid') === 'true') check(n);
});
form.addEventListener('change', (e) => { if (e.target.name === 'consent' && e.target.checked) check('consent'); });

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (CampaignSign.get()) { paint(); return; }   // tab khác vừa ký
  const bad = Object.keys(RULES).filter((n) => !check(n));
  if (bad.length) { form[bad[0]].focus(); return; }
  const v = (n) => form[n].value.trim();
  const contact = isEmail(v('contact')) ? v('contact') : phoneDigits(v('contact'));
  if (!CampaignSign.set({ name: v('name'), contact, province: v('province'), showName: form.showName.checked, at: new Date().toISOString() })) {
    showToast('Không lưu được chữ ký: trình duyệt đang chặn hoặc đã đầy bộ nhớ.');
    return;
  }
  paint();
  $('#cp-thanks-title').focus();
});

// Rút chữ ký: chữ ký của chính mình → rút ngay, có Hoàn tác (quy ước chung)
$('#cp-withdraw').addEventListener('click', () => {
  const old = CampaignSign.get();
  if (!old || !CampaignSign.set(null)) return;
  paint();
  form.name.focus();
  showToast('Đã rút chữ ký.', {
    undo: () => {
      if (!CampaignSign.set(old)) { showToast('Không hoàn tác được.'); return; }
      paint();
      $('#cp-thanks-title').focus();
      showToast('Đã khôi phục chữ ký.');
    }
  });
});

// Chia sẻ (link không kèm #ky-ten)
$$('[data-cp-share]').forEach((b) => b.addEventListener('click', () => shareLink({
  title: document.title,
  text: 'Cùng ký tên ủng hộ chiến dịch chống buôn bán thịt chó mèo ở Việt Nam',
  url: location.href.split('#')[0]
})));

window.addEventListener('storage', (e) => { if (e.key === CampaignSign.KEY) paint(); });
paint();
