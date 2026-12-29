/* Auth pages: login, owner and partner sign-up, forgot password. One file for 4 pages; each part runs only for its <body data-auth="...">. The demo sends nothing to a server; see the BACKEND notes.
   1 Shared · 2 Login · 3 OTP boxes · 4 Owner sign-up · 5 Partner sign-up · 6 Forgot password */

/* 1. Shared */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const PAGE = document.body.dataset.auth;

let toastTimer;
function showToast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
}

// isPhone, isEmail, prettyPhone, PHONE_MSG live in util.js.
// onlyDigits strips spaces, dots and dashes (tax code).
const onlyDigits = (v) => v.replace(/[\s.-]/g, '');

// Inline error, readable by screen readers
function setError(input, errorEl, msg) {
  errorEl.textContent = msg || '';
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (msg) input.focus();
  return !msg;
}

$$('.pw-toggle').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.getAttribute('aria-controls'));
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.textContent = show ? 'Ẩn' : 'Hiện';
    btn.setAttribute('aria-pressed', String(show));
  });
});

// Strong password: ≥ 8 characters, upper case, digit, symbol
const PW_RULES = {
  len: (p) => p.length >= 8,
  upper: (p) => /[A-ZÀ-Ỹ]/.test(p),
  digit: (p) => /\d/.test(p),
  special: (p) => /[^A-Za-z0-9À-ỹ\s]/.test(p)
};
const pwStrong = (p) => Object.values(PW_RULES).every((rule) => rule(p));

// Page to open after login: ?next=… (for example from "Nộp đơn nhận nuôi") or the account page.
// next only accepts MyPet's own "page.html?…" form, so a link cannot send the user to another site.
function nextUrl() {
  const next = new URLSearchParams(location.search).get('next') || '';
  return /^[a-z0-9-]+\.html(\?[\w=&%.-]*)?$/i.test(next) ? next : 'account.html';
}
// Shared owner info (mypet_owner, same key as Account in layout.js; these pages do not load layout.js)
function readOwner() {
  return readObj('mypet_owner');
}

/* Social login (login and owner sign-up). Zalo and Facebook are not built. Google opens a FAKE account picker; the real one is Google's sign-in window.
   BACKEND: Google Identity Services returns an ID token → POST /api/auth/google { idToken } → { session, isNew, user: { name, email, emailVerified: true, phone: string | null } }
   An email that matches an existing MyPet account is merged into it. New accounts are not asked for a phone here; the account page reminds them and verifies it by OTP. */
// Sample account in the picker comes from DemoAccount (data/demo-account.js).
// Only login and sign-up load that file, so read it when the dialog opens:
// reading it at the top breaks forgot-password and partner sign-up.
const googleDemo = () => ({ name: DemoAccount.NAME, email: DemoAccount.EMAIL });
// After login: store the session and the Google email (ownerGoogle,
// verified by Google). Existing owner name / email stay.
function googleSignIn({ name, email }) {
  try {
    const owner = readOwner();
    if (email === DemoAccount.EMAIL) DemoAccount.fill(owner);
    owner.ownerGoogle = email;
    if (!owner.ownerEmail) owner.ownerEmail = email;
    if (!owner.ownerName) owner.ownerName = name;
    localStorage.setItem('mypet_owner', JSON.stringify(owner));
    localStorage.setItem('mypet_session', '1');
  } catch (e) {
    showToast('Chưa đăng nhập được: trình duyệt đang chặn lưu dữ liệu.');
    return false;
  }
  location.href = nextUrl();
  return true;
}
function googleDialog() {
  let dlg = $('#g-dlg');
  if (dlg) return dlg;
  const demo = googleDemo();
  dlg = document.createElement('dialog');
  dlg.id = 'g-dlg';
  dlg.className = 'ask-dlg g-dlg';
  dlg.setAttribute('aria-labelledby', 'g-title');
  dlg.innerHTML = `
    <form class="auth-form" id="g-form" novalidate>
      <h2 class="g-dlg__title" id="g-title">Tiếp tục với Google</h2>
      <p class="note demo-only">Bản demo: chưa nối với Google. Bản thật mở cửa sổ đăng nhập của Google để bạn chọn tài khoản.</p>
      <fieldset class="g-accs">
        <legend class="g-accs__legend">Chọn tài khoản</legend>
        <label class="g-acc"><input type="radio" name="gacc" value="demo" checked>
          <span class="g-acc__pic" aria-hidden="true">${demo.name.split(' ').pop()[0]}</span>
          <span class="g-acc__text"><strong>${demo.name}</strong><span>${demo.email}</span></span></label>
        <label class="g-acc"><input type="radio" name="gacc" value="other">
          <span class="g-acc__pic" aria-hidden="true">+</span>
          <span class="g-acc__text"><strong>Dùng tài khoản khác</strong><span>Nhập email Google và họ tên</span></span></label>
      </fieldset>
      <div class="auth-form" id="g-other" hidden>
        <label class="f" for="g-email">Email Google
          <input id="g-email" type="email" inputmode="email" autocomplete="email" maxlength="100" placeholder="VD: ten@gmail.com" aria-describedby="g-email-error">
          <span class="f-error" id="g-email-error" role="alert"></span>
        </label>
        <label class="f" for="g-name">Họ và tên
          <input id="g-name" autocomplete="name" maxlength="60" placeholder="VD: Nguyễn Văn An" aria-describedby="g-name-error">
          <span class="f-error" id="g-name-error" role="alert"></span>
        </label>
      </div>
      <p class="hint">MyPet chỉ nhận tên và email từ tài khoản Google. Tiếp tục nghĩa là bạn đồng ý với
        <a href="policies.html#dieu-khoan">Điều khoản sử dụng</a> và <a href="policies.html#bao-mat">Chính sách bảo mật</a>.</p>
      <div class="ask-dlg__acts">
        <button type="button" class="btn btn--outline btn--sm" data-g-cancel>Hủy</button>
        <button type="submit" class="btn btn--primary btn--sm">Tiếp tục</button>
      </div>
    </form>`;
  document.body.append(dlg);
  const form = $('#g-form', dlg);
  const email = $('#g-email', dlg);
  const name = $('#g-name', dlg);
  const other = () => form.elements.gacc.value === 'other';
  form.addEventListener('change', (e) => {
    if (e.target.name !== 'gacc') return;
    $('#g-other', dlg).hidden = !other();
    if (other()) email.focus();
  });
  $('[data-g-cancel]', dlg).addEventListener('click', () => dlg.close());
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!other()) { googleSignIn(demo); return; }
    const v = email.value.trim().toLowerCase();
    const n = name.value.trim().replace(/\s+/g, ' ');
    // Check bottom field first so focus ends on the first invalid one
    const okName = setError(name, $('#g-name-error', dlg), n.length >= 2 ? '' : 'Vui lòng nhập họ và tên.');
    const okEmail = setError(email, $('#g-email-error', dlg), !v ? 'Vui lòng nhập email.' : isEmail(v) ? '' : 'Email chưa đúng định dạng.');
    if (okEmail && okName) googleSignIn({ name: n, email: v });
  });
  return dlg;
}
$$('[data-social]').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.social !== 'Google') {
    showToast(`Đăng nhập bằng ${b.dataset.social} cần đăng ký ứng dụng với ${b.dataset.social} và backend xử lý.`);
    return;
  }
  const dlg = googleDialog();
  if (!dlg.showModal) { googleSignIn(googleDemo()); return; }   // old browsers without <dialog>
  if (!dlg.open) dlg.showModal();
}));

// Links to pages that do not exist yet
$$('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  showToast(a.dataset.demo || `"${a.textContent.trim()}" sắp ra mắt.`);
}));

// Steps (.step blocks with data-step)
function showStep(n) {
  $$('.step').forEach((s) => { s.hidden = Number(s.dataset.step) !== n; });
  $$('#steps li').forEach((li, i) => {
    li.classList.toggle('is-done', i < n);
    if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  });
  const first = $(`.step[data-step="${n}"] input, .step[data-step="${n}"] h1`);
  if (first) first.focus();
}

/* 3. OTP boxes (6 boxes, auto-advance, paste the whole code) */
function setupOtp(onResend) {
  const wrap = $('.otp');
  if (!wrap) return null;
  wrap.innerHTML = Array.from({ length: 6 }, (_, i) =>
    `<input inputmode="numeric" maxlength="1" autocomplete="${i === 0 ? 'one-time-code' : 'off'}" aria-label="Số thứ ${i + 1}">`).join('');
  const boxes = $$('input', wrap);
  boxes.forEach((box, i) => {
    box.addEventListener('input', () => {
      box.value = box.value.replace(/\D/g, '').slice(-1);
      if (box.value && boxes[i + 1]) boxes[i + 1].focus();
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !box.value && boxes[i - 1]) boxes[i - 1].focus();
      if (e.key === 'ArrowLeft' && boxes[i - 1]) boxes[i - 1].focus();
      if (e.key === 'ArrowRight' && boxes[i + 1]) boxes[i + 1].focus();
    });
    box.addEventListener('paste', (e) => {
      const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
      if (!digits) return;
      e.preventDefault();
      digits.split('').forEach((d, k) => { if (boxes[k]) boxes[k].value = d; });
      (boxes[digits.length] || boxes[5]).focus();
    });
  });

  // "Gửi lại mã" countdown
  const resend = $('#resend');
  let timer;
  function countdown() {
    let left = 60;
    resend.disabled = true;
    clearInterval(timer);
    const tick = () => {
      resend.textContent = left > 0 ? `Gửi lại sau ${left} giây` : 'Gửi lại mã';
      if (left <= 0) { resend.disabled = false; clearInterval(timer); }
      left -= 1;
    };
    tick();
    timer = setInterval(tick, 1000);
  }
  resend.addEventListener('click', () => { countdown(); if (onResend) onResend(); });

  return {
    start() { boxes.forEach((b) => { b.value = ''; }); $('#otp-error').textContent = ''; countdown(); },
    stop() { clearInterval(timer); },
    value: () => boxes.map((b) => b.value).join(''),
    focus: () => boxes[0].focus()
  };
}
function checkOtp(otp) {
  if (otp.value().length === 6) return true;
  $('#otp-error').textContent = 'Vui lòng nhập đủ 6 số.';
  otp.focus();
  return false;
}

/* 2. Login */
if (PAGE === 'login') {
  const state = { partner: new URLSearchParams(location.search).get('role') === 'partner', email: false, otp: false };
  const idInput = $('#login-id');
  const pwInput = $('#login-pw');

  function paint() {
    $('#role-owner').setAttribute('aria-selected', String(!state.partner));
    $('#role-partner').setAttribute('aria-selected', String(state.partner));
    $('#by-phone').setAttribute('aria-selected', String(!state.email));
    $('#by-email').setAttribute('aria-selected', String(state.email));
    $('#login-id-label').textContent = state.email ? 'Email' : 'Số điện thoại';
    Object.assign(idInput, state.email
      ? { type: 'email', inputMode: 'email', autocomplete: 'email', placeholder: 'VD: ten@email.com' }
      : { type: 'tel', inputMode: 'tel', autocomplete: 'tel', placeholder: 'VD: 0912 345 678' });
    // Partners: no OTP, no social login
    if (state.partner || state.email) state.otp = false;
    $('#otp-toggle').hidden = state.partner || state.email;
    $('#otp-toggle').textContent = state.otp ? 'Đăng nhập bằng mật khẩu' : 'Đăng nhập bằng mã OTP';
    $('#pw-part').hidden = state.otp;
    $('#otp-note').hidden = !state.otp;
    $('#login-submit').textContent = state.otp ? 'Gửi mã OTP' : 'Đăng nhập';
    $('#login-socials').hidden = state.partner;
    $('#no-account').textContent = state.partner ? 'Cơ sở chưa là đối tác?' : 'Chưa có tài khoản?';
    $('#register-link').textContent = state.partner ? 'Đăng ký đối tác' : 'Đăng ký';
    $('#register-link').href = state.partner ? 'register-partner.html' : 'register.html';
    setError(idInput, $('#login-id-error'), '');
    setError(pwInput, $('#login-pw-error'), '');
    idInput.blur();
  }
  $('#role-owner').addEventListener('click', () => { state.partner = false; paint(); });
  $('#role-partner').addEventListener('click', () => { state.partner = true; paint(); });
  $('#by-phone').addEventListener('click', () => { state.email = false; paint(); });
  $('#by-email').addEventListener('click', () => { state.email = true; paint(); });
  $('#otp-toggle').addEventListener('click', () => { state.otp = !state.otp; paint(); });

  $('#login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = idInput.value.trim();
    let msg = '';
    if (!v) msg = state.email ? 'Vui lòng nhập email.' : 'Vui lòng nhập số điện thoại.';
    else if (state.email && !isEmail(v)) msg = 'Email chưa đúng định dạng.';
    else if (!state.email && !isPhone(v)) msg = PHONE_MSG;
    if (!setError(idInput, $('#login-id-error'), msg)) return;
    if (!state.otp && !setError(pwInput, $('#login-pw-error'), pwInput.value ? '' : 'Vui lòng nhập mật khẩu.')) return;
    // BACKEND: POST /api/login (or /api/otp/send) returns the session
    if (state.otp || state.partner) {
      showToast(state.otp ? `Đã gửi mã OTP tới ${prettyPhone(v)}.` : 'Đăng nhập đối tác trên web sắp ra mắt.');
      return;
    }
    // DEMO owner: any password works. Store the logged-in flag (same key as Account in
    // layout.js), fill the typed phone / email into an empty profile, then go to nextUrl().
    const goTo = nextUrl();
    try {
      localStorage.setItem('mypet_session', '1');
      const owner = readOwner();
      const key = state.email ? 'ownerEmail' : 'ownerPhone';
      if (!owner[key]) {
        owner[key] = state.email ? v : prettyPhone(v);
        localStorage.setItem('mypet_owner', JSON.stringify(owner));
      }
    } catch (err) { /* storage blocked: ignore */ }
    location.href = goTo;
  });
  paint();
}

/* 4. Owner sign-up */
if (PAGE === 'register') {
  const phone = $('#reg-phone');
  const otp = setupOtp(() => showToast('Đã gửi lại mã (demo).'));

  $('#send-otp').addEventListener('click', () => {
    const v = phone.value.trim();
    const msg = !v ? 'Vui lòng nhập số điện thoại.' : isPhone(v) ? '' : PHONE_MSG;
    if (!setError(phone, $('#reg-phone-error'), msg)) return;
    // BACKEND: POST /api/otp/send { phone }
    $('#phone-shown').textContent = prettyPhone(v);
    showStep(1);
    otp.start();
    otp.focus();
  });
  $('[data-go="0"]').addEventListener('click', () => { otp.stop(); showStep(0); });
  $('#verify-otp').addEventListener('click', () => {
    if (!checkOtp(otp)) return;
    // BACKEND: POST /api/otp/verify { phone, code }
    otp.stop();
    showStep(2);
  });

  // Password: tick the rules while typing; "Tạo tài khoản" enables once all pass and terms are accepted
  const pw = $('#reg-pw');
  const agree = $('#reg-agree');
  function paintRules() {
    $$('#pw-rules li').forEach((li) => li.classList.toggle('ok', PW_RULES[li.dataset.rule](pw.value)));
    $('#create-account').disabled = !(pwStrong(pw.value) && agree.checked);
  }
  pw.addEventListener('input', paintRules);
  agree.addEventListener('change', paintRules);
  $('#create-account').addEventListener('click', () => {
    // BACKEND: POST /api/register { phone, name, email, password, city, consent }
    $('#reg-form-wrap').hidden = true;
    $('#reg-done').hidden = false;
    $('#reg-done h1').focus();
  });
  showStep(0);
  phone.blur();
}

/* 5. Partner sign-up */
if (PAGE === 'partner') {
  // Province → wards. BACKEND: replace with shared administrative area data.
  const AREAS = {
    'Hà Nội': ['[Phường / xã 1]', '[Phường / xã 2]', '[Phường / xã 3]'],
    'TP. Hồ Chí Minh': ['[Phường / xã 1]', '[Phường / xã 2]'],
    'Đà Nẵng': ['[Phường / xã 1]', '[Phường / xã 2]']
  };
  const province = $('#p-province');
  const ward = $('#p-ward');
  province.insertAdjacentHTML('beforeend', Object.keys(AREAS).map((p) => `<option>${p}</option>`).join(''));
  province.addEventListener('change', () => {
    ward.disabled = false;
    ward.innerHTML = '<option value="" selected disabled>Chọn phường / xã</option>' +
      AREAS[province.value].map((w) => `<option>${w}</option>`).join('');
  });

  // Preview the picked image in the upload box
  $$('[data-preview]').forEach((input) => {
    input.addEventListener('change', () => {
      const box = input.closest('.upload');
      const file = input.files[0];
      if (box.dataset.url) URL.revokeObjectURL(box.dataset.url);
      if (!file) { box.style.backgroundImage = ''; box.classList.remove('has-img'); return; }
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { showToast('Chỉ nhận ảnh PNG, JPG hoặc WebP.'); input.value = ''; return; }
      box.dataset.url = URL.createObjectURL(file);
      box.style.backgroundImage = `url("${box.dataset.url}")`;
      box.classList.add('has-img');
    });
  });

  // Repeated password must match
  const pw = $('#p-pw');
  const pw2 = $('#p-pw2');
  const checkMatch = () => setError(pw2, $('#pw2-error'), pw2.value && pw.value !== pw2.value ? 'Mật khẩu nhập lại chưa khớp.' : '');
  pw2.addEventListener('input', () => { checkMatch(); pw2.focus(); });

  $('#partner-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const err = $('#partner-error');
    err.textContent = '';
    $('#type-error').textContent = $$('input[name="type"]:checked').length ? '' : 'Chọn ít nhất một loại hình đối tác.';
    if ($('#type-error').textContent) { $('input[name="type"]').focus(); return; }
    const bad = $$('#partner-form [required]').find((f) => !f.value.trim());
    if (bad) { err.textContent = 'Vui lòng điền đủ các ô có dấu *.'; bad.focus(); return; }
    if (!isPhone($('#p-phone').value)) { err.textContent = PHONE_MSG; $('#p-phone').focus(); return; }
    if (!isEmail($('#p-email').value)) { err.textContent = 'Email chưa đúng định dạng.'; $('#p-email').focus(); return; }
    const tax = onlyDigits($('#p-tax').value);
    if (tax && !/^(\d{10}|\d{13})$/.test(tax)) { err.textContent = 'Mã số thuế gồm 10 hoặc 13 chữ số.'; $('#p-tax').focus(); return; }
    if (!pwStrong(pw.value)) { err.textContent = 'Mật khẩu cần ít nhất 8 ký tự, có chữ hoa, chữ số và ký tự đặc biệt.'; pw.focus(); return; }
    if (!pw2.value || !checkMatch()) { setError(pw2, $('#pw2-error'), 'Mật khẩu nhập lại chưa khớp.'); return; }
    if (!$('#p-agree').checked) { err.textContent = 'Vui lòng đồng ý với Điều khoản sử dụng và Chính sách bảo mật.'; $('#p-agree').focus(); return; }
    // BACKEND: POST /api/partners (multipart: images + details), then MyPet reviews
    $('#partner-form').hidden = true;
    $('#partner-done').hidden = false;
    $('#partner-done h1').focus();
  });
}

/* 6. Forgot password */
if (PAGE === 'forgot') {
  const id = $('#fp-id');
  const otp = setupOtp(() => showToast('Đã gửi lại mã (demo).'));
  $('#fp-send').addEventListener('click', () => {
    const v = id.value.trim();
    const msg = !v ? 'Vui lòng nhập số điện thoại hoặc email.' : isPhone(v) || isEmail(v) ? '' : 'Số điện thoại hoặc email chưa đúng định dạng.';
    if (!setError(id, $('#fp-id-error'), msg)) return;
    // BACKEND: POST /api/password/forgot { id }
    $('#fp-shown').textContent = isPhone(v) ? prettyPhone(v) : v;
    showStep(1);
    otp.start();
    otp.focus();
  });
  $('#verify-otp').addEventListener('click', () => { if (checkOtp(otp)) { otp.stop(); showStep(2); } });
  $('#fp-save').addEventListener('click', () => {
    const pw = $('#fp-pw');
    const pw2 = $('#fp-pw2');
    if (!pwStrong(pw.value)) { showToast('Mật khẩu chưa đủ mạnh.'); pw.focus(); return; }
    if (!setError(pw2, $('#fp-pw2-error'), pw.value === pw2.value ? '' : 'Mật khẩu nhập lại chưa khớp.')) return;
    // BACKEND: POST /api/password/reset { id, code, password }
    showStep(3);
    $('#back-login').hidden = true;
  });
  showStep(0);
  id.blur();
}
