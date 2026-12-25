/* =========================================================
   TÀI KHOẢN – account.html: mục "Thông tin cá nhân" + "Thành viên & quyền" (?muc=thanh-vien)
   + "Đơn nhận nuôi" (?muc=don-nhan-nuoi) + "Lịch hẹn thú y" (?muc=lich-hen) + "Đơn hàng Petshop" (?muc=don-hang)
   + "Tin thất lạc của tôi" (?muc=tin-that-lac) + "Cài đặt chung" (?muc=cai-dat-chung)
   Nạp sau: data.js (ACCOUNT_PETS cho mục Thành viên) → layout.js (Account, avatarHTML, paintAccountHeader, $, $$, esc, icon, showToast)
   → adopt-data.js (AdoptApps, ADOPT_PETS… cho mục Đơn nhận nuôi) → lost-data.js (LostMine, myLostHTML, bindMyLost)
   → appointment-data.js (Appointments, APPT_STATUS, apptBadge cho mục Lịch hẹn thú y)
   → shop-data.js (shopMoney, shopProduct, shopOpts) + order-data.js (Orders, ORDER_STATUS, PAY_STATUS, PayMock) cho mục Đơn hàng.
   Dữ liệu đọc / ghi bằng Account.get() / Account.save() trong layout.js: DÙNG CHUNG với
   form tạo hồ sơ thú cưng (dòng "Chủ nuôi"), form Đại sứ, form Đặt lịch (sửa ở đây thì các form kia điền theo).
   Bản demo lưu trong trình duyệt. Chỗ cần máy chủ có ghi chú "BACKEND".
   1. Tiện ích          4. Các ô có nút Sửa             7. Chọn mục (?muc=…) + Đơn nhận nuôi + Tin thất lạc
   2. Chưa đăng nhập    5. Đổi số điện thoại (mã OTP)   8. Cài đặt chung (giao diện)
   3. Ảnh đại diện      6. Quét QR PetID                9. Thành viên & quyền
   ========================================================= */

/* ---------- 1. TIỆN ÍCH ---------- */
const phoneDigits = (v) => String(v || '').replace(/[\s.-]/g, '').replace(/^\+84/, '0');
const isPhone = (v) => /^0\d{9}$/.test(phoneDigits(v));
const prettyPhone = (v) => phoneDigits(v).replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');   // 0912345678 → 0912 345 678
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const vnDate = (iso) => (iso ? iso.split('-').reverse().join('/') : '');                    // 1995-08-20 → 20/08/1995
const todayISO = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const GENDERS = { nam: 'Nam', nu: 'Nữ', khac: 'Khác', 'khong-noi': 'Không muốn nói' };
const EMPTY = '<span class="acc-empty">Chưa cập nhật</span>';
const show = (v) => (v ? esc(v) : EMPTY);

// Báo lỗi ngay dưới ô: viền đỏ + chữ đỏ (ô chữ lỗi được nối với ô nhập bằng aria-describedby → trình đọc màn hình đọc được)
function setErr(input, msg) {
  const box = document.getElementById(input.getAttribute('aria-describedby'));
  if (box) box.textContent = msg || '';
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

/* ---------- 2. CHƯA ĐĂNG NHẬP → chỉ hiện khối "Bạn chưa đăng nhập" ---------- */
// BACKEND: bản thật chuyển thẳng sang login.html rồi quay lại trang này sau khi đăng nhập.
if (!Account.loggedIn()) {
  $('#acc-gate').hidden = false;
  // Đăng nhập xong quay lại đúng mục đang mở (VD "Tra cứu lịch hẹn" ở menu Hỗ trợ → ?muc=lich-hen)
  // Chỉ giữ ?muc=: mang theo ?dangnhap=0 thì đăng nhập xong lại bị đăng xuất
  const back = new URLSearchParams(location.search).get('muc');
  $('#acc-gate a').href = loginUrl(back && /^[a-z-]+$/.test(back) ? `account.html?muc=${back}` : 'account.html');
} else {
  $('#acc').hidden = false;

  /* ---------- 3. ẢNH ĐẠI DIỆN + TÊN (menu trái, ô Thông tin cơ bản, header) ---------- */
  const paintMe = () => {
    const me = Account.get();
    $('#acc-me').innerHTML = `${avatarHTML(me, 'avatar-me avatar-me--xl')}
      <span class="acc-me__text"><strong>${esc(me.ownerName || 'Chưa có tên')}</strong>
      <span>${esc(me.ownerPhone || 'Chưa có số điện thoại')}</span></span>`;
    $('#acc-photo').innerHTML = avatarHTML(me, 'avatar-me avatar-me--photo');
    $('#photo-remove').hidden = !me.ownerAvatar;
    paintAccountHeader();
  };

  // Cắt giữa cho vuông, thu về 192×192 rồi lưu dạng chữ (data URL, khoảng 15 KB) để tải lại trang vẫn còn ảnh.
  // BACKEND: tải ảnh gốc lên máy chủ (POST /api/me/avatar), chỉ lưu link ảnh.
  function squareImage(file, size = 192) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const s = Math.min(img.naturalWidth, img.naturalHeight);
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = size;
          canvas.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } catch (e) { reject(e); }
        URL.revokeObjectURL(url);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(); };
      img.src = url;
    });
  }
  $('#photo-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    e.target.value = '';   // chọn lại đúng ảnh cũ vẫn chạy
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { showToast('Chỉ nhận ảnh PNG, JPG hoặc WebP.'); return; }
    squareImage(file)
      .then((src) => { Account.save({ ownerAvatar: src }); paintMe(); showToast('Đã đổi ảnh đại diện.'); })
      .catch(() => showToast('Không đọc được ảnh này, bạn thử ảnh khác.'));
  });
  $('#photo-remove').addEventListener('click', () => {
    Account.save({ ownerAvatar: '' });
    paintMe();
    $('#photo-input').focus();   // nút Xóa vừa ẩn → đưa con trỏ về nút Đổi ảnh
    showToast('Đã xóa ảnh đại diện.');
  });

  /* ---------- 4. CÁC Ô CÓ NÚT SỬA ----------
     Mỗi ô (data-card) có: fields = tên các ô nhập (cũng là tên trường dữ liệu),
     view = các dòng hiện khi xem, check = báo lỗi từng ô ('' = hợp lệ), clean = chuẩn hóa trước khi lưu. */
  const CARDS = {
    basic: {
      fields: ['ownerName', 'ownerBirthday', 'ownerGender'],
      view: (d) => [
        ['Họ và tên', show(d.ownerName)],
        ['Ngày sinh', show(vnDate(d.ownerBirthday))],
        ['Giới tính', show(GENDERS[d.ownerGender])]
      ],
      check: (v) => ({
        ownerName: !v.ownerName ? 'Vui lòng nhập họ và tên.' : v.ownerName.length < 2 ? 'Họ tên quá ngắn.' : '',
        ownerBirthday: v.ownerBirthday && (v.ownerBirthday > todayISO() || v.ownerBirthday < '1900-01-01') ? 'Ngày sinh chưa hợp lệ.' : ''
      })
    },
    contact: {
      fields: ['ownerEmail'],
      view: (d) => [
        ['Số điện thoại', d.ownerPhone
          ? `${esc(d.ownerPhone)} <span class="acc-ok">${icon('i-check', 'icon icon--xs')}Đã xác minh</span> <button type="button" class="acc-link" data-phone-open>Đổi số</button>`
          : `${EMPTY} <button type="button" class="acc-link" data-phone-open>Thêm số</button>
             <span class="acc-hint">Nên thêm để người nhặt được bé gọi được cho bạn.</span>`],
        // Email trùng email Google đã đăng nhập (ownerGoogle, auth.js) = Google đã xác minh. Sửa sang email khác → lại "Chưa xác minh".
        ['Email', !d.ownerEmail ? EMPTY
          : d.ownerGoogle && d.ownerEmail.trim().toLowerCase() === d.ownerGoogle
            ? `${esc(d.ownerEmail)} <span class="acc-ok">${icon('i-check', 'icon icon--xs')}Đã xác minh · Google</span>`
            : `${esc(d.ownerEmail)} <span class="acc-tag">Chưa xác minh</span> <button type="button" class="acc-link" data-verify-email>Gửi link xác minh</button>`]
      ],
      check: (v) => ({ ownerEmail: v.ownerEmail && !isEmail(v.ownerEmail) ? 'Email chưa đúng định dạng, VD: ten@gmail.com' : '' })
    },
    address: {
      fields: ['ownerProvince', 'ownerWard', 'ownerStreet'],
      view: (d) => [['Địa chỉ', show([d.ownerStreet, d.ownerWard, d.ownerProvince].filter(Boolean).join(', '))]],
      check: (v) => ({
        ownerProvince: v.ownerProvince ? '' : 'Vui lòng nhập tỉnh / thành phố.',
        ownerWard: v.ownerWard ? '' : 'Vui lòng nhập phường / xã.'
      })
    },
    emergency: {
      fields: ['emergencyName', 'emergencyPhone', 'emergencyRelation'],
      view: (d) => (d.emergencyName
        ? [['Họ và tên', esc(d.emergencyName)], ['Số điện thoại', esc(d.emergencyPhone)], ['Quan hệ', show(d.emergencyRelation)]]
        : [['Người liên hệ', '<span class="acc-empty">Chưa có. Nên thêm 1 người phòng khi bé thất lạc.</span>']]),
      // Không bắt buộc; nhưng đã điền thì cần đủ họ tên + SĐT, và SĐT phải là của người khác
      check: (v) => {
        const any = v.emergencyName || v.emergencyPhone || v.emergencyRelation;
        const mine = phoneDigits(Account.get().ownerPhone);
        return {
          emergencyName: any && !v.emergencyName ? 'Vui lòng nhập họ tên người liên hệ.' : '',
          emergencyPhone: !any ? ''
            : !v.emergencyPhone ? 'Vui lòng nhập số điện thoại.'
            : !isPhone(v.emergencyPhone) ? 'Số điện thoại cần 10 chữ số, bắt đầu bằng 0.'
            : mine && phoneDigits(v.emergencyPhone) === mine ? 'Nên là số của người khác, không phải số của bạn.' : ''
        };
      },
      clean: (v) => ({ ...v, emergencyPhone: v.emergencyPhone ? prettyPhone(v.emergencyPhone) : '' })
    }
  };

  const repaint = {};   // repaint.contact() … vẽ lại phần xem của từng ô
  $$('[data-card]').forEach((card) => {
    const name = card.dataset.card;
    const cfg = CARDS[name];
    const form = $('[data-form]', card);
    const view = $('[data-view]', card);
    const editBtn = $('[data-edit]', card);
    const title = $('h2', card).textContent.toLowerCase();

    const paint = () => {
      view.innerHTML = cfg.view(Account.get()).map(([dt, dd]) => `<dt>${dt}</dt><dd>${dd}</dd>`).join('');
    };
    repaint[name] = paint;

    // Đổ dữ liệu đang lưu vào form, xóa báo lỗi cũ
    function fill() {
      const d = Account.get();
      cfg.fields.forEach((k) => {
        const el = form.elements[k];
        if (el instanceof RadioNodeList) { [...el].forEach((r) => { r.checked = r.value === d[k]; }); return; }
        el.value = d[k] || '';
        setErr(el, '');
      });
    }
    function setEditing(on) {
      form.hidden = !on;
      view.hidden = on;
      editBtn.hidden = on;
      if (on) { fill(); $('input, select', form).focus(); } else editBtn.focus();
    }
    editBtn.addEventListener('click', () => setEditing(true));
    $('[data-cancel]', form).addEventListener('click', () => setEditing(false));
    form.addEventListener('keydown', (e) => { if (e.key === 'Escape') setEditing(false); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = {};
      cfg.fields.forEach((k) => { v[k] = (form.elements[k].value || '').trim(); });
      const errors = cfg.check(v);
      let first = null;
      Object.entries(errors).forEach(([k, msg]) => {
        setErr(form.elements[k], msg);
        if (msg && !first) first = form.elements[k];
      });
      if (first) { first.focus(); return; }
      Account.save(cfg.clean ? cfg.clean(v) : v);   // BACKEND: PATCH /api/me
      paint();
      paintMe();
      paintQr();
      setEditing(false);
      showToast(`Đã lưu ${title}.`);
    });
    paint();
  });
  $('#f-birthday').max = todayISO();

  /* ---------- 5. ĐỔI SỐ ĐIỆN THOẠI (mã OTP) ----------
     SĐT là tài khoản đăng nhập nên phải xác minh số mới: nhập số → gửi mã 6 số → nhập mã → đổi. */
  const contactCard = $('[data-card="contact"]');
  const flow = $('#phone-flow');
  const step1 = $('#phone-step1');
  const step2 = $('#phone-step2');
  const newPhone = $('#f-newphone');
  const otpInput = $('#f-otp');
  const resend = $('#otp-resend');
  let timer;
  let pending = '';

  function setPhoneFlow(on) {
    flow.hidden = !on;
    clearInterval(timer);
    if (on) {
      step1.hidden = false;
      step2.hidden = true;
      newPhone.value = '';
      setErr(newPhone, '');
      newPhone.focus();
    } else {
      $('[data-phone-open]', contactCard).focus();
    }
  }
  // Đếm ngược 60 giây rồi mới cho "Gửi lại mã"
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

  // Nút trong phần xem được vẽ lại mỗi lần lưu → bắt sự kiện ở cả ô Liên hệ
  contactCard.addEventListener('click', (e) => {
    if (e.target.closest('[data-phone-open]')) setPhoneFlow(true);
    if (e.target.closest('[data-phone-cancel]')) setPhoneFlow(false);
    if (e.target.closest('[data-verify-email]')) showToast('Bản thật: MyPet gửi link xác minh tới email này (cần backend).');
  });
  flow.addEventListener('keydown', (e) => { if (e.key === 'Escape') setPhoneFlow(false); });

  step1.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = newPhone.value.trim();
    const mine = phoneDigits(Account.get().ownerPhone);
    const msg = !v ? 'Vui lòng nhập số điện thoại mới.'
      : !isPhone(v) ? 'Số điện thoại cần 10 chữ số, bắt đầu bằng 0.'
      : phoneDigits(v) === mine ? 'Đây đang là số của bạn.' : '';
    setErr(newPhone, msg);
    if (msg) { newPhone.focus(); return; }
    pending = prettyPhone(v);
    // BACKEND: POST /api/otp/send { phone }
    $('#otp-to').textContent = pending;
    step1.hidden = true;
    step2.hidden = false;
    otpInput.value = '';
    setErr(otpInput, '');
    otpInput.focus();
    countdown();
  });
  otpInput.addEventListener('input', () => { otpInput.value = otpInput.value.replace(/\D/g, '').slice(0, 6); });
  resend.addEventListener('click', () => { countdown(); showToast(`Đã gửi lại mã tới ${pending} (demo).`); });
  step2.addEventListener('submit', (e) => {
    e.preventDefault();
    if (otpInput.value.length !== 6) { setErr(otpInput, 'Vui lòng nhập đủ 6 số.'); otpInput.focus(); return; }
    // BACKEND: POST /api/me/phone { phone, code } → máy chủ kiểm tra mã đúng rồi mới đổi
    Account.save({ ownerPhone: pending });
    repaint.contact();
    paintMe();
    paintQr();
    setPhoneFlow(false);
    showToast(`Đã đổi số điện thoại thành ${pending}.`);
  });

  /* ---------- 6. QUÉT QR PETID: chọn thông tin được hiện, bật / tắt là lưu ngay ----------
     Mặc định giống ghi chú ở trang tạo hồ sơ thú cưng: ẩn số điện thoại. */
  const QR_DEFAULT = { qrShowPhone: false, qrShowArea: true, qrShowFullName: false };
  const qrSettings = () => {
    const d = Account.get();
    return Object.fromEntries(Object.entries(QR_DEFAULT).map(([k, def]) => [k, typeof d[k] === 'boolean' ? d[k] : def]));
  };
  function paintQr() {
    const d = Account.get();
    const s = qrSettings();
    const name = s.qrShowFullName ? d.ownerName : Account.firstName(d.ownerName);
    const area = [d.ownerWard, d.ownerProvince].filter(Boolean).join(', ');
    $('#qr-preview').innerHTML = [
      'Tên, ảnh và ghi chú của bé',
      `Chủ nuôi: <strong>${name ? esc(name) : 'chưa nhập tên'}</strong>`,
      s.qrShowArea ? `Khu vực: <strong>${area ? esc(area) : 'chưa có địa chỉ'}</strong>` : '',
      s.qrShowPhone
        ? `Điện thoại: <strong>${d.ownerPhone ? esc(d.ownerPhone) : '[chưa có số]'}</strong>`
        : 'Nút <strong>Báo cho chủ nuôi</strong> (số điện thoại của bạn được ẩn)'
    ].filter(Boolean).join('<br>');
  }
  $$('#qr-opts input').forEach((box) => {
    box.checked = qrSettings()[box.name];
    box.addEventListener('change', () => {
      Account.save({ [box.name]: box.checked });   // BACKEND: PATCH /api/me/qr-privacy
      paintQr();
      showToast('Đã lưu cài đặt quét QR.');
    });
  });

  paintMe();
  paintQr();

  /* ---------- 7. CHỌN MỤC (?muc=…) + ĐƠN NHẬN NUÔI + TIN THẤT LẠC CỦA TÔI ----------
     account.html → Thông tin cá nhân · account.html?muc=don-nhan-nuoi → Đơn nhận nuôi.
     Mỗi mục là 1 khối <div class="acc-main" data-muc="…"> trong account.html; muốn thêm mục: thêm khối + 1 dòng vào MUC.
     Đơn được nộp ở adopt-apply.html, lưu bằng AdoptApps (adopt-data.js). BACKEND: GET /api/me/adoption-applications */
  const MUC = { 'thanh-vien': 'Thành viên & quyền', 'don-nhan-nuoi': 'Đơn nhận nuôi', 'lich-hen': 'Lịch hẹn thú y', 'don-hang': 'Đơn hàng Petshop', 'tin-that-lac': 'Tin thất lạc của tôi', 'cai-dat-chung': 'Cài đặt chung' };
  const mucQS = new URLSearchParams(location.search).get('muc');
  const muc = MUC[mucQS] ? mucQS : '';
  $$('[data-muc]').forEach((box) => { box.hidden = box.dataset.muc !== muc; });
  $$('[data-muc-link]').forEach((a) => {
    if (a.dataset.mucLink !== muc) { a.removeAttribute('aria-current'); return; }
    a.setAttribute('aria-current', 'page');
    const nav = a.parentElement;
    nav.scrollLeft = a.offsetLeft - nav.offsetLeft - 16;   // điện thoại: menu là hàng tab vuốt ngang → cuộn tới tab đang mở
  });
  if (muc) {
    document.title = `${MUC[muc]} – Tài khoản MyPet`;
    $('#acc-crumbs').innerHTML = `<a href="index.html">Trang chủ</a> › <a href="account.html">Tài khoản</a> › <span aria-current="page">${MUC[muc]}</span>`;
  }

  const STEP_IDS = ADOPT_APP_STEPS.map((s) => s.id);   // cho-xem-xet → dang-trao-doi → duoc-chap-nhan → da-hoan-tat
  const appsBox = $('#adopt-apps');

  // 1 thẻ đơn: bé + bên cho nuôi + trạng thái + thanh 4 bước + việc tiếp theo + nút
  function appCard(a) {
    const p = adoptPet(a.petId);
    const poster = ADOPT_POSTERS[p.poster];
    const closed = a.status === ADOPT_APP_CLOSED.id;
    const at = STEP_IDS.indexOf(a.status);
    const url = `adopt-detail.html?id=${p.id}`;
    const canWithdraw = !closed && a.status !== 'da-hoan-tat';
    return `
      <article class="panel app-card${closed ? ' is-closed' : ''}" aria-labelledby="app-${a.id}">
        <div class="app-card__top">
          <span class="app-card__img ph" style="background:${p.bg}" aria-hidden="true">Ảnh</span>
          <div class="app-card__info">
            <h2 id="app-${a.id}"><a href="${url}">${esc(p.name)}</a> <span class="muted">· ${esc(p.kind)} · ${p.age}</span></h2>
            <p class="muted">Gửi tới ${esc(poster.name)} · Nộp ngày ${new Date(a.createdAt).toLocaleDateString('vi-VN')} · Mã đơn ${esc(a.id)}</p>
          </div>
          <span class="app-badge app-badge--${closed ? 'closed' : a.status}">${closed ? ADOPT_APP_CLOSED.label : ADOPT_APP_STEPS[at].label}</span>
        </div>
        ${closed ? `<p class="app-next">${esc(a.closedReason || 'Đơn đã đóng.')}</p>` : `
        <ol class="app-track" aria-label="Tiến trình đơn">
          ${ADOPT_APP_STEPS.map((s, i) => `<li class="${i < at ? 'is-done' : ''}"${i === at ? ' aria-current="step"' : ''}><span>${i + 1}</span>${s.label}</li>`).join('')}
        </ol>
        <p class="app-next"><strong>Tiếp theo:</strong> ${ADOPT_APP_STEPS[at].next}</p>`}
        <div class="app-card__btns">
          <a class="btn btn--outline btn--sm" href="${url}">Xem tin</a>
          ${closed ? '' : '<button type="button" class="btn btn--outline btn--sm" data-app-chat>Nhắn tin</button>'}
          ${canWithdraw ? `<button type="button" class="acc-link acc-link--muted" data-app-withdraw="${a.id}">Rút đơn</button>` : ''}
          ${canWithdraw ? `<button type="button" class="acc-link app-demo" data-app-next="${a.id}">Demo: sang bước tiếp</button>` : ''}
        </div>
      </article>`;
  }
  function paintApps() {
    // Đơn đang chạy lên trước, đơn đã đóng xuống cuối (trong mỗi nhóm: mới nộp lên trước)
    const list = AdoptApps.all().filter((a) => adoptPet(a.petId))
      .sort((x, y) => (x.status === ADOPT_APP_CLOSED.id) - (y.status === ADOPT_APP_CLOSED.id));
    appsBox.innerHTML = list.length ? list.map(appCard).join('') : `
      <div class="empty-state">
        <strong>Bạn chưa nộp đơn nhận nuôi nào</strong>
        <p class="muted">Mỗi tin nhận nuôi ghi rõ chi phí, nhu cầu chăm sóc và điều kiện trước khi bạn nộp đơn.</p>
        <a class="btn btn--primary btn--sm" href="adopt.html">Xem các bé đang chờ nhận nuôi</a>
      </div>`;
  }
  appsBox.addEventListener('click', (e) => {
    const withdraw = e.target.closest('[data-app-withdraw]');
    const next = e.target.closest('[data-app-next]');
    if (e.target.closest('[data-app-chat]')) showToast('Nhắn tin với bên cho nuôi sẽ làm ở giai đoạn sau.');
    if (withdraw) {
      askConfirm('Rút đơn nhận nuôi này? Bên cho nuôi sẽ được báo là bạn đã rút đơn. Sau này bạn vẫn nộp lại được.', { ok: 'Rút đơn', danger: true }).then((ok) => {
        if (!ok) return;
        // BACKEND: POST /api/adoption-applications/{id}/withdraw
        AdoptApps.update(withdraw.dataset.appWithdraw, { status: ADOPT_APP_CLOSED.id, closedReason: 'Bạn đã rút đơn.', closedAt: new Date().toISOString() });
        paintApps();
        $('#apps-title').focus();   // nút vừa bấm đã mất → đưa con trỏ về tiêu đề mục
        showToast('Đã rút đơn.');
      });
    }
    if (next) {   // chỉ có ở bản demo: giả làm bên cho nuôi chuyển đơn sang bước sau
      const id = next.dataset.appNext;
      const i = STEP_IDS.indexOf(AdoptApps.all().find((a) => a.id === id).status);
      AdoptApps.update(id, { status: STEP_IDS[i + 1] });
      paintApps();
      $(`#app-${id} a`).focus();
      showToast(`Demo: đơn chuyển sang "${ADOPT_APP_STEPS[i + 1].label}".`);
    }
  });
  if (muc === 'don-nhan-nuoi') paintApps();

  // Tin thất lạc của tôi (?muc=tin-that-lac): cùng danh sách với tab "Tin của tôi" ở lost.html (lost-data.js mục 4)
  const myLostBox = $('#acc-my-lost');
  const paintMyLost = () => { myLostBox.innerHTML = myLostHTML(); };
  bindMyLost(myLostBox, (focusSel) => { paintMyLost(); ($(focusSel) || $('#ml-title')).focus(); });
  if (muc === 'tin-that-lac') paintMyLost();
  // Đơn hàng Petshop (?muc=don-hang): đơn đặt ở checkout.html (Orders trong order-data.js). BACKEND: GET /api/me/orders
  const ordBox = $('#orders');
  const ORD_OPEN = 'cho-xac-nhan';   // chỉ đơn chưa xác nhận mới hủy được
  function orderCard(o) {
    const st = ORDER_STATUS[o.status];
    const at = ORDER_FLOW.indexOf(o.status);   // chuyển khoản / ví chưa trả → cửa hàng chưa xác nhận, nút sang bước tiếp ẩn
    const count = o.items.reduce((s, it) => s + it.qty, 0);
    return `
      <article class="panel app-card${o.status === 'da-huy' ? ' is-closed' : ''}" aria-labelledby="ord-${o.id}">
        <div class="app-card__top">
          <div class="app-card__info">
            <h2 id="ord-${o.id}" tabindex="-1">Đơn ${esc(o.id)}</h2>
            <p class="muted">Đặt ngày ${new Date(o.createdAt).toLocaleDateString('vi-VN')} · ${count} sản phẩm</p>
          </div>
          <span class="app-badge ord--${st.cls}">${st.label}</span>
        </div>
        <ul class="ord-items">
          ${o.items.map((it) => `<li><span>${shopProduct(it.id) ? `<a href="product.html?id=${it.id}">${esc(it.name)}</a>` : esc(it.name)}<span class="muted ord-sub">${esc([optsText(it.opts), `× ${it.qty}`].filter(Boolean).join(' · '))}</span></span><strong>${shopMoney(it.price * it.qty)}</strong></li>`).join('')}
        </ul>
        <dl class="ord-meta">
          <dt>Giao tới</dt><dd>${esc(o.receiver.name)} · ${esc(o.receiver.phone)} · ${esc(o.receiver.address)}</dd>
          <dt>Thanh toán</dt><dd>${esc(PAY_METHODS[o.pay].label)} · <strong>${PAY_STATUS[o.payStatus]}</strong></dd>
          <dt>Tổng cộng</dt><dd><strong class="ord-total">${shopMoney(o.total)}</strong> <span class="muted">(phí giao ${o.ship ? shopMoney(o.ship) : 'miễn phí'})</span></dd>
        </dl>
        <div class="app-card__btns">
          <button type="button" class="btn btn--outline btn--sm" data-ord-again="${o.id}">Mua lại</button>
          ${o.status === ORD_OPEN ? `<button type="button" class="acc-link acc-link--muted" data-ord-cancel="${o.id}">Hủy đơn</button>` : ''}
          ${o.payStatus === 'cho-thanh-toan' && o.status !== 'da-huy' ? `<button type="button" class="acc-link app-demo" data-ord-paid="${o.id}">Demo: đã thanh toán</button>` : ''}
          ${at >= 0 && at < ORDER_FLOW.length - 1 && o.payStatus !== 'cho-thanh-toan' ? `<button type="button" class="acc-link app-demo" data-ord-next="${o.id}">Demo: sang bước tiếp</button>` : ''}
        </div>
      </article>`;
  }
  function paintOrders() {
    const list = Orders.all();   // mới đặt lên trước (Orders.add thêm vào đầu danh sách)
    ordBox.innerHTML = list.length ? list.map(orderCard).join('') : `
      <div class="empty-state">
        <strong>Bạn chưa có đơn hàng nào</strong>
        <p class="muted">Đơn đặt ở Petshop sẽ hiện ở đây để bạn theo dõi giao hàng.</p>
        <a class="btn btn--primary btn--sm" href="petshop.html">Mua sắm ở Petshop</a>
      </div>`;
  }
  const findOrder = (id) => Orders.all().find((o) => o.id === id);
  const focusOrder = (id) => ($(`#ord-${id}`) || $('#ord-title')).focus();
  ordBox.addEventListener('click', (e) => {
    const again = e.target.closest('[data-ord-again]');
    const cancel = e.target.closest('[data-ord-cancel]');
    const paid = e.target.closest('[data-ord-paid]');
    const next = e.target.closest('[data-ord-next]');
    if (again) {
      // Thêm lại các món còn bán (giá theo hiện tại, không theo đơn cũ) rồi sang giỏ hàng
      const o = findOrder(again.dataset.ordAgain);
      if (!o) return;
      const ok = o.items.filter((it) => { const p = shopProduct(it.id); const opts = p && shopOpts(p, it.opts); return opts && Cart.add(it.id, it.qty, opts); });
      if (!ok.length) { showToast('Các sản phẩm trong đơn này không còn bán.'); return; }
      location.assign('cart.html');
    }
    if (cancel) {
      const id = cancel.dataset.ordCancel;
      askConfirm(`Hủy đơn ${id}? Cửa hàng sẽ không giao đơn này nữa.`, { ok: 'Hủy đơn', cancel: 'Giữ đơn', danger: true }).then((yes) => {
        const o = findOrder(id);
        if (!yes || !o || o.status !== ORD_OPEN) return;
        // BACKEND: POST /api/orders/{id}/cancel (đã trả tiền → máy chủ tạo yêu cầu hoàn tiền)
        if (!Orders.update(id, { status: 'da-huy', payStatus: PayMock.afterCancel(o.payStatus), cancelledAt: new Date().toISOString() })) { showToast('Không lưu được.'); return; }
        paintOrders();
        focusOrder(id);
        showToast(o.payStatus === 'da-thanh-toan' ? 'Đã hủy đơn. MyPet sẽ hoàn tiền cho bạn.' : 'Đã hủy đơn.');
      });
    }
    if (paid) {   // chỉ có ở bản demo: giả làm cổng thanh toán báo đã nhận tiền (bản thật: webhook về máy chủ)
      const id = paid.dataset.ordPaid;
      Orders.update(id, { payStatus: 'da-thanh-toan' });
      paintOrders();
      focusOrder(id);
      showToast('Demo: đơn đã thanh toán.');
    }
    if (next) {   // chỉ có ở bản demo: giả làm cửa hàng chuyển đơn sang bước sau
      const id = next.dataset.ordNext;
      const o = findOrder(id);
      const i = o ? ORDER_FLOW.indexOf(o.status) : -1;
      if (i < 0 || i >= ORDER_FLOW.length - 1) return;
      const to = ORDER_FLOW[i + 1];
      // Giao xong đơn COD = đã thu tiền
      Orders.update(id, to === 'da-giao' && o.payStatus === 'cod' ? { status: to, payStatus: 'da-thanh-toan' } : { status: to });
      paintOrders();
      focusOrder(id);
      showToast(`Demo: đơn chuyển sang "${ORDER_STATUS[to].label}".`);
    }
  });
  if (muc === 'don-hang') paintOrders();

  /* Lịch hẹn thú y (?muc=lich-hen): yêu cầu gửi ở vet-booking.html, lưu bằng Appointments (appointment-data.js).
     "Sắp tới" = còn hiệu lực và chưa qua ngày, gần nhất lên trên. Còn lại (đã qua, đã hủy, từ chối) xuống nhóm dưới, mới nhất lên trên.
     Hủy lịch ảnh hưởng tới cơ sở thú y → hỏi lại bằng askConfirm. BACKEND: GET /api/me/appointments */
  const apptBox = $('#appts');
  const APPT_NEXT = {
    'cho-xac-nhan': (a) => `Cơ sở sẽ gọi hoặc nhắn tới ${esc(a.phone)} để chốt giờ khám.`,
    'da-xac-nhan': () => 'Đến trước giờ hẹn khoảng 10 phút, mang theo sổ tiêm của bé.'
  };
  const apptWhen = (a) => `${a.slot}, ${vnDate(a.date)}`;
  function apptCard(a, upcoming) {
    const closed = !upcoming;
    const canCancel = upcoming && APPT_OPEN.includes(a.status);
    return `
      <article class="panel app-card appt-card${closed ? ' is-closed' : ''}" aria-labelledby="ap-${a.id}">
        <div class="app-card__top">
          <span class="appt-card__day" aria-hidden="true"><strong>${a.date.slice(8, 10)}</strong>Th${Number(a.date.slice(5, 7))}</span>
          <div class="app-card__info">
            <h2 id="ap-${a.id}"><a href="vet-detail.html?id=${a.clinicId}">${esc(a.clinicName)}</a></h2>
            <p class="muted">${esc(a.time || apptWhen(a))}${a.pet ? ` · ${esc(a.pet)}` : ''}</p>
            <p class="muted">${esc(a.services.join(', '))}${a.estimate ? ` · Tạm tính ${esc(a.estimate)}` : ''} · Mã ${a.id}</p>
          </div>
          ${apptBadge(a.status)}
        </div>
        ${upcoming && APPT_NEXT[a.status] ? `<p class="app-next"><strong>Tiếp theo:</strong> ${APPT_NEXT[a.status](a)}</p>` : ''}
        <div class="app-card__btns">
          <a class="btn btn--outline btn--sm" href="vet-booking.html?id=${a.clinicId}">${closed ? 'Đặt lịch lại' : 'Đặt thêm lịch'}</a>
          ${canCancel ? `<button type="button" class="acc-link acc-link--muted" data-ap-cancel="${a.id}">Hủy lịch</button>` : ''}
          ${upcoming && a.status === 'cho-xac-nhan' ? `<button type="button" class="acc-link app-demo" data-ap-confirm="${a.id}">Demo: cơ sở xác nhận</button>` : ''}
        </div>
      </article>`;
  }
  function paintAppts() {
    const today = todayISO();
    const all = Appointments.all();
    const key = (a) => `${a.date} ${a.slot}`;
    const upcoming = all.filter((a) => APPT_OPEN.includes(a.status) && a.date >= today).sort((x, y) => key(x).localeCompare(key(y)));
    const past = all.filter((a) => !upcoming.includes(a)).sort((x, y) => key(y).localeCompare(key(x)));
    if (!all.length) {
      apptBox.innerHTML = `
        <div class="empty-state">
          <strong>Bạn chưa có lịch hẹn nào</strong>
          <p class="muted">Chọn cơ sở thú y, dịch vụ và giờ khám. Cơ sở gọi lại để xác nhận.</p>
          <a class="btn btn--primary btn--sm" href="vets.html">Tìm cơ sở thú y</a>
        </div>`;
      return;
    }
    apptBox.innerHTML = `
      <h2 class="appt-group">Sắp tới <span class="muted">(${upcoming.length})</span></h2>
      ${upcoming.length ? upcoming.map((a) => apptCard(a, true)).join('') : '<p class="muted">Không có lịch hẹn sắp tới.</p>'}
      ${past.length ? `<h2 class="appt-group">Đã qua &amp; đã hủy <span class="muted">(${past.length})</span></h2>${past.map((a) => apptCard(a, false)).join('')}` : ''}`;
  }
  apptBox.addEventListener('click', (e) => {
    const cancel = e.target.closest('[data-ap-cancel]');
    const demo = e.target.closest('[data-ap-confirm]');
    if (cancel) {
      const a = Appointments.all().find((x) => x.id === cancel.dataset.apCancel);
      if (!a) return;
      askConfirm(`Hủy lịch hẹn tại ${a.clinicName} lúc ${apptWhen(a)}? Cơ sở sẽ được báo là bạn đã hủy.`, { ok: 'Hủy lịch', cancel: 'Giữ lịch', danger: true }).then((ok) => {
        if (!ok) return;
        // BACKEND: POST /api/appointments/{id}/cancel
        if (!Appointments.update(a.id, { status: 'da-huy', cancelledAt: new Date().toISOString() })) { showToast('Không lưu được, thử lại sau.'); return; }
        paintAppts();
        $('#ap-title').focus();   // nút vừa bấm đã mất → đưa con trỏ về tiêu đề mục
        showToast('Đã hủy lịch hẹn.');
      });
    }
    if (demo) {   // chỉ có ở bản demo: giả làm cơ sở thú y xác nhận lịch
      const id = demo.dataset.apConfirm;
      Appointments.update(id, { status: 'da-xac-nhan' });
      paintAppts();
      $(`#ap-${id} a`).focus();
      showToast('Demo: cơ sở đã xác nhận lịch hẹn.');
    }
  });
  if (muc === 'lich-hen') paintAppts();

  /* ---------- 8. CÀI ĐẶT CHUNG (?muc=cai-dat-chung) ----------
     8a. Giao diện: Chế độ màu, Màu chủ đạo, Cỡ chữ (chọn 1, nút đang chọn có aria-pressed="true"), Giảm chuyển động.
     8b. Trang chủ: ẩn / hiện + kéo thả đổi thứ tự khối (bàn phím: phím ↑ ↓ ở tay nắm), chọn 3–5 lối tắt.
     8c. Khôi phục mặc định.
     Bấm là đổi ngay + lưu bằng UIPrefs (assets/js/core/prefs.js) → áp cho mọi trang, mọi tab đang mở.
     BACKEND: lưu theo tài khoản (PATCH /api/me/preferences) để đổi máy vẫn giữ. */
  const uiBox = $('#ui-prefs');
  const motionBox = $('input[name="uiMotion"]', uiBox);
  function paintUIPrefs() {
    const p = UIPrefs.get();
    $$('[data-ui-set]', uiBox).forEach((b) => b.setAttribute('aria-pressed', String(p[b.dataset.uiSet] === b.dataset.val)));
    motionBox.checked = Boolean(p.motion);
  }
  uiBox.addEventListener('click', (e) => {
    const choice = e.target.closest('[data-ui-set]');
    if (!choice) return;
    UIPrefs.set({ [choice.dataset.uiSet]: choice.dataset.val });
    paintUIPrefs();
  });
  motionBox.addEventListener('change', () => {
    UIPrefs.set({ motion: motionBox.checked });
    showToast(motionBox.checked ? 'Đã bật giảm chuyển động.' : 'Đã tắt giảm chuyển động.');
  });
  paintUIPrefs();

  /* 8b. Trang chủ. Danh sách khối + lối tắt: UIPrefs.HOME_BLOCKS / UIPrefs.SHORTCUTS (prefs.js); home.js xếp trang chủ theo đây */
  const homeList = $('#home-blocks');
  const scList = $('#sc-list');
  const scMsg = $('#sc-msg');
  const blockName = (id) => UIPrefs.HOME_BLOCKS.find((b) => b.id === id).label;
  const showSwitch = (attr, on, name) => `
    <label class="switch-row hblock__show"><input type="checkbox" ${attr} aria-label="Hiện khối ${esc(name)} trên trang chủ"${on ? ' checked' : ''}><span>${on ? 'Hiện' : 'Ẩn'}</span></label>`;
  const SPACER = '<span class="hblock__grip hblock__grip--none" aria-hidden="true"></span>';   // dòng cố định: chừa chỗ cho thẳng hàng
  function paintHome() {
    const p = UIPrefs.get();
    homeList.innerHTML = `
      <li class="hblock hblock--fixed">${SPACER}<span class="hblock__name">Banner</span><span class="hblock__note">Luôn ở đầu trang</span></li>
      <li class="hblock hblock--fixed${p.quickOff ? ' is-off' : ''}">${SPACER}<span class="hblock__name">Lối tắt</span>${showSwitch('data-quick', !p.quickOff, 'Lối tắt')}</li>
      ${p.homeOrder.map((id) => {
        const on = !p.homeHidden.includes(id);
        const name = esc(blockName(id));
        return `
      <li class="hblock${on ? '' : ' is-off'}" data-id="${id}">
        <button type="button" class="hblock__grip" aria-label="Đổi chỗ khối ${name}: kéo lên / xuống, hoặc bấm phím mũi tên lên / xuống">${icon('i-grip')}</button>
        <span class="hblock__name">${name}</span>${showSwitch(`data-show="${id}"`, on, blockName(id))}
      </li>`;
      }).join('')}
      <li class="hblock hblock--fixed">${SPACER}<span class="hblock__name">Gia nhập cộng đồng + chân trang</span><span class="hblock__note">Luôn ở cuối</span></li>`;
    $('#sc-count').textContent = `${p.shortcuts.length}/${UIPrefs.SHORTCUT_MAX}`;
    scList.innerHTML = UIPrefs.SHORTCUTS.map((s) => `
      <label class="hsc__chip"><input type="checkbox" value="${s.id}"${p.shortcuts.includes(s.id) ? ' checked' : ''}><span>${icon(s.icon, 'icon icon--sm')}${esc(s.label)}</span></label>`).join('');
  }
  // Lưu thứ tự đang thấy trên màn hình + báo cho trình đọc màn hình
  function saveOrder(id) {
    const order = $$('li[data-id]', homeList).map((li) => li.dataset.id);
    UIPrefs.set({ homeOrder: order });
    $('#home-live').textContent = `Khối ${blockName(id)} đang ở vị trí ${order.indexOf(id) + 1} trên ${order.length}.`;
  }
  /* KÉO THẢ đổi thứ tự (người dùng yêu cầu, thay cho nút ↑ ↓):
     - Chuột: bấm giữ ở bất kỳ đâu trên dòng (trừ công tắc) rồi kéo lên / xuống.
     - Màn hình cảm ứng: kéo ở tay nắm 6 chấm (vuốt chỗ khác trên dòng vẫn cuộn trang bình thường).
     - Bàn phím: Tab tới tay nắm, bấm phím ↑ ↓.
     Chỉ đổi chỗ giữa 5 khối, không vượt qua Banner / Lối tắt / Gia nhập cộng đồng.
     Khi đổi chỗ thì DỜI DÒNG BÊN CẠNH chứ không dời dòng đang kéo → dòng đang kéo không bị gỡ khỏi trang, vẫn bám theo chuột. */
  let drag = null;
  homeList.addEventListener('pointerdown', (e) => {
    const li = e.target.closest('li[data-id]');
    if (!li || e.button !== 0 || e.target.closest('.hblock__show')) return;     // bấm công tắc Hiện / Ẩn: không kéo
    if (e.pointerType !== 'mouse' && !e.target.closest('.hblock__grip')) return;
    e.preventDefault();                                   // không bôi đen chữ khi kéo
    drag = { li, startY: e.clientY, moved: false };
    try { homeList.setPointerCapture(e.pointerId); } catch (err) { /* con trỏ đã nhả: bỏ qua */ }   // chuột ra khỏi danh sách vẫn kéo tiếp được
  });
  homeList.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const { li } = drag;
    if (!drag.moved) {
      if (Math.abs(e.clientY - drag.startY) < 4) return;   // rung tay nhẹ: chưa tính là kéo
      drag.moved = true;
      li.classList.add('is-dragging');
      homeList.classList.add('is-sorting');
    }
    // Chuột đi quá nửa dòng bên dưới / bên trên → dòng đó nhảy sang phía bên kia dòng đang kéo
    let next = li.nextElementSibling;
    while (next && next.dataset.id && e.clientY > next.getBoundingClientRect().top + next.offsetHeight / 2) {
      li.before(next);
      drag.startY += next.offsetHeight;
      next = li.nextElementSibling;
    }
    let prev = li.previousElementSibling;
    while (prev && prev.dataset.id && e.clientY < prev.getBoundingClientRect().top + prev.offsetHeight / 2) {
      li.after(prev);
      drag.startY -= prev.offsetHeight;
      prev = li.previousElementSibling;
    }
    li.style.transform = `translateY(${e.clientY - drag.startY}px)`;   // dòng đang kéo bám theo chuột
  });
  function endDrag() {
    if (!drag) return;
    const { li, moved } = drag;
    drag = null;
    if (!moved) return;
    li.classList.remove('is-dragging');
    li.style.transform = '';
    homeList.classList.remove('is-sorting');
    saveOrder(li.dataset.id);
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => homeList.addEventListener(t, endDrag));
  // Bàn phím: tay nắm + phím ↑ ↓ (dời dòng bên cạnh → con trỏ vẫn ở tay nắm, bấm tiếp được)
  homeList.addEventListener('keydown', (e) => {
    const grip = e.target.closest('.hblock__grip');
    if (!grip || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const li = grip.closest('li');
    const other = e.key === 'ArrowUp' ? li.previousElementSibling : li.nextElementSibling;
    if (!other || !other.dataset.id) return;   // đã ở đầu / cuối 5 khối
    if (e.key === 'ArrowUp') li.after(other); else li.before(other);
    saveOrder(li.dataset.id);
  });
  // Công tắc Hiện / Ẩn (khối giữa trang + thanh Lối tắt). Chỉ sửa đúng dòng đó, không vẽ lại cả danh sách
  homeList.addEventListener('change', (e) => {
    const box = e.target;
    const on = box.checked;
    if (box.matches('[data-quick]')) UIPrefs.set({ quickOff: !on });
    else if (box.dataset.show) {
      const hidden = UIPrefs.get().homeHidden.filter((x) => x !== box.dataset.show);
      UIPrefs.set({ homeHidden: on ? hidden : [...hidden, box.dataset.show] });
    } else return;
    box.closest('.hblock').classList.toggle('is-off', !on);
    box.nextElementSibling.textContent = on ? 'Hiện' : 'Ẩn';
  });
  // Lối tắt: giữ trong khoảng 3–5 mục; chọn quá / bỏ quá thì trả ô vừa bấm về như cũ và báo lý do
  scList.addEventListener('change', (e) => {
    const picked = $$('input:checked', scList).map((i) => i.value);
    const { SHORTCUT_MIN: min, SHORTCUT_MAX: max } = UIPrefs;
    if (picked.length > max || picked.length < min) {
      e.target.checked = !e.target.checked;
      scMsg.textContent = picked.length > max ? `Tối đa ${max} lối tắt: bỏ chọn một mục trước khi chọn mục mới.` : `Cần ít nhất ${min} lối tắt.`;
      return;
    }
    scMsg.textContent = '';
    UIPrefs.set({ shortcuts: picked });
    $('#sc-count').textContent = `${picked.length}/${max}`;
  });
  paintHome();
  // Link "Tùy chỉnh trang chủ" ở trang chủ → cuộn thẳng tới khung Trang chủ
  if (muc === 'cai-dat-chung' && location.hash === '#trang-chu') $('#trang-chu').scrollIntoView();

  /* 8c. Khôi phục mặc định: xóa hết cài đặt giao diện + trang chủ + kiểu xem danh sách (hỏi lại trước) */
  $('#ui-reset').addEventListener('click', () => {
    askConfirm('Khôi phục cài đặt mặc định?\nChế độ màu, màu chủ đạo, cỡ chữ, chuyển động, bố cục trang chủ và kiểu xem danh sách sẽ về như ban đầu.', { ok: 'Khôi phục' }).then((ok) => {
      if (!ok) return;
      UIPrefs.reset();
      paintUIPrefs();
      paintHome();
      scMsg.textContent = '';
      showToast('Đã khôi phục cài đặt mặc định.');
    });
  });
  window.addEventListener('storage', (e) => { if (e.key === 'mypet_ui') { paintUIPrefs(); paintHome(); } });   // đổi ở tab khác

  /* ---------- 9. THÀNH VIÊN & QUYỀN (?muc=thanh-vien) ----------
     Mời người nhà / người trông hộ qua email, chọn quyền riêng cho từng bé (ACCOUNT_PETS trong data.js).
     Quyền: view (Xem) · add (Thêm) · edit (Sửa) · del (Xóa). Thêm / Sửa / Xóa cần có Xem: tick Thêm thì Xem tự bật, bỏ Xem thì 3 quyền kia tự tắt.
     Bản demo lưu trong trình duyệt: mypet_members = [{ id, name, email, status: 'cho' | 'da-nhan', sample, invitedAt,
       perms: { milo: { view, add, edit, del }, … } }]. Lần đầu mở có sẵn 1 thành viên MẪU để xem thử.
     BACKEND: GET / POST /api/me/members · PATCH /api/me/members/{id}/permissions · DELETE /api/me/members/{id} */
  const MB_KEY = 'mypet_members';
  const PERMS = [['view', 'Xem'], ['add', 'Thêm'], ['edit', 'Sửa'], ['del', 'Xóa']];
  const PRESETS = {
    xem: { view: true, add: false, edit: false, del: false },
    sua: { view: true, add: true, edit: true, del: false },
    bo: { view: false, add: false, edit: false, del: false }
  };
  const permsFor = (fn) => Object.fromEntries(ACCOUNT_PETS.map((p) => [p.id, fn(p)]));
  // Quyền của 1 bé (thiếu thì coi như không có) + quy tắc "không Xem thì không có quyền nào khác"
  const fixPerm = (x) => { const v = { ...PRESETS.bo, ...(x || {}) }; if (!v.view) { v.add = false; v.edit = false; v.del = false; } return v; };
  const savedPerms = (m) => permsFor((p) => fixPerm(m.perms && m.perms[p.id]));
  const SEED = [{
    id: 'm-mau', name: '[Người cùng chăm]', email: '[email người cùng chăm]', status: 'da-nhan', sample: true, invitedAt: '2026-12-01T09:00:00.000Z',
    perms: { milo: { view: true, add: true }, mochi: { view: true } }
  }];
  function loadMembers() {
    try {
      const raw = localStorage.getItem(MB_KEY);
      if (raw === null) return JSON.parse(JSON.stringify(SEED));   // chưa từng lưu → hiện thành viên mẫu
      const v = JSON.parse(raw);
      return Array.isArray(v) ? v.filter((m) => m && typeof m.id === 'string' && typeof m.email === 'string') : [];
    } catch (e) { return []; }
  }
  const saveMembers = () => { try { localStorage.setItem(MB_KEY, JSON.stringify(members)); } catch (e) { /* trình duyệt chặn lưu: bỏ qua */ } };
  let members = loadMembers();
  let editing = null;   // id thành viên đang mở bảng quyền
  let draft = null;     // quyền đang sửa, chưa lưu
  const memberById = (id) => members.find((m) => m.id === id);
  const label = (m) => m.name || m.email;
  const isDirty = () => !!editing && JSON.stringify(draft) !== JSON.stringify(savedPerms(memberById(editing)));

  // "Milo: Xem, Thêm · Mochi: Xem"
  function permSummary(m) {
    const parts = ACCOUNT_PETS.map((p) => {
      const v = fixPerm(m.perms && m.perms[p.id]);
      return v.view ? `${p.name}: ${PERMS.filter(([k]) => v[k]).map(([, l]) => l).join(', ')}` : '';
    }).filter(Boolean);
    return parts.length ? parts.join(' · ') : 'Chưa được chia sẻ bé nào';
  }

  /* 9a. Danh sách: bạn (chủ nuôi) + các thành viên */
  const mbList = $('#mb-list');
  function paintMembers() {
    const me = Account.get();
    $('#h-mb-list').textContent = `Thành viên (${members.length + 1})`;
    mbList.innerHTML = `
      <li class="mb-row mb-row--owner">
        ${avatarHTML(me, 'avatar-me mb-av')}
        <span class="mb-row__text"><strong>${esc(me.ownerName || 'Bạn')} <span class="muted">(bạn)</span></strong><span>Toàn quyền với tất cả các bé</span></span>
        <span class="mb-pill mb-pill--owner">Chủ nuôi</span>
      </li>${members.map((m) => `
      <li class="mb-row${editing === m.id ? ' is-open' : ''}">
        <span class="avatar-me mb-av" aria-hidden="true">${esc(Account.initial(label(m).replace(/[[\]]/g, '')) || '?')}</span>
        <span class="mb-row__text">
          <strong id="mb-n-${esc(m.id)}">${esc(label(m))}</strong>
          ${m.name ? `<span>${esc(m.email)}</span>` : ''}
          <span class="mb-row__perm">${esc(permSummary(m))}</span>
        </span>
        <span class="mb-pill mb-pill--${m.status === 'da-nhan' ? 'ok' : 'wait'}">${m.status === 'da-nhan' ? 'Đã nhận lời' : 'Chờ nhận lời'}</span>
        <span class="mb-row__btns">
          ${m.status === 'da-nhan' ? '' : `<button type="button" class="acc-link app-demo" data-mb-accept="${esc(m.id)}">Demo: đã nhận lời</button>`}
          <button type="button" class="btn-edit" data-mb-edit="${esc(m.id)}" aria-expanded="${editing === m.id}" aria-controls="mb-perm" aria-describedby="mb-n-${esc(m.id)}">Sửa quyền</button>
        </span>
      </li>`).join('')}
      ${members.length ? '' : '<li class="mb-empty">Chưa mời ai. Bấm "+ Mời thành viên" để chia sẻ hồ sơ các bé với người nhà.</li>'}`;
  }

  /* 9b. Bảng quyền của 1 thành viên (vẽ 1 lần khi mở; tick / bỏ tick chỉ cập nhật ô, không vẽ lại → con trỏ không nhảy) */
  const permBox = $('#mb-perm');
  const permBody = $('#mb-perm-body');
  function syncPerm() {
    $$('input', permBody).forEach((i) => { i.checked = draft[i.dataset.pet][i.dataset.perm]; });
    $('#mb-dirty').textContent = isDirty() ? 'Có thay đổi chưa lưu.' : '';
  }
  // Mở / đóng bảng quyền. Đang có thay đổi chưa lưu → hỏi trước khi bỏ.
  function openPerm(id) {
    if (!isDirty()) { switchPerm(id); return; }
    askConfirm(`Quyền của ${label(memberById(editing))} chưa lưu. Bỏ thay đổi?`, { ok: 'Bỏ thay đổi', danger: true }).then((ok) => { if (ok) switchPerm(id); });
  }
  function switchPerm(id) {
    editing = editing === id ? null : id;   // bấm lại "Sửa quyền" của người đang mở = đóng
    const m = editing && memberById(editing);
    permBox.hidden = !m;
    paintMembers();
    if (!m) { $(`[data-mb-edit="${id}"]`).focus(); return; }
    draft = savedPerms(m);
    $('#h-mb-perm').textContent = `Quyền của ${label(m)}`;
    permBody.innerHTML = ACCOUNT_PETS.map((p) => `
      <tr>
        <th scope="row"><span class="mb-pet-name">${petPic(p, 'mb-pet')}${esc(p.name)}</span></th>
        ${PERMS.map(([k, l]) => `<td><input type="checkbox" data-pet="${p.id}" data-perm="${k}" aria-label="${esc(p.name)}: ${l}"></td>`).join('')}
      </tr>`).join('');
    syncPerm();
    $('#h-mb-perm').focus();
  }
  permBody.addEventListener('change', (e) => {
    const box = e.target;
    const v = draft[box.dataset.pet];
    v[box.dataset.perm] = box.checked;
    if (box.dataset.perm === 'view' && !box.checked) { v.add = false; v.edit = false; v.del = false; }
    if (box.dataset.perm !== 'view' && box.checked) v.view = true;
    syncPerm();
  });
  $$('[data-preset]', permBox).forEach((b) => b.addEventListener('click', () => {
    draft = permsFor(() => ({ ...PRESETS[b.dataset.preset] }));
    syncPerm();
  }));
  $('#mb-save').addEventListener('click', () => {
    const m = memberById(editing);
    if (!isDirty()) { showToast('Chưa có thay đổi nào.'); return; }
    m.perms = JSON.parse(JSON.stringify(draft));   // BACKEND: PATCH /api/me/members/{id}/permissions
    saveMembers();
    paintMembers();
    syncPerm();
    showToast(`Đã lưu quyền của ${label(m)}.`);
  });
  $('#mb-undo').addEventListener('click', () => {
    draft = savedPerms(memberById(editing));
    syncPerm();
    showToast('Đã trả về quyền đã lưu.');
  });
  $('#mb-remove').addEventListener('click', () => {
    const m = memberById(editing);
    askConfirm(`Xóa ${label(m)} khỏi danh sách thành viên? Người này sẽ không xem được hồ sơ các bé nữa.`, { ok: 'Xóa thành viên', danger: true }).then((ok) => {
      if (!ok) return;
      members = members.filter((x) => x.id !== m.id);   // BACKEND: DELETE /api/me/members/{id}
      saveMembers();
      editing = null;
      permBox.hidden = true;
      paintMembers();
      $('#h-mb-list').focus();   // nút vừa bấm đã ẩn → đưa con trỏ về tiêu đề danh sách
      showToast(`Đã xóa ${label(m)}.`);
    });
  });
  mbList.addEventListener('click', (e) => {
    const edit = e.target.closest('[data-mb-edit]');
    const accept = e.target.closest('[data-mb-accept]');
    if (edit) openPerm(edit.dataset.mbEdit);
    if (accept) {   // chỉ có ở bản demo: giả làm người được mời đã nhận lời
      const m = memberById(accept.dataset.mbAccept);
      m.status = 'da-nhan';
      saveMembers();
      paintMembers();
      $(`[data-mb-edit="${m.id}"]`).focus();
      showToast(`Demo: ${label(m)} đã nhận lời mời.`);
    }
  });

  /* 9c. Mời thành viên: email bắt buộc (đúng dạng, chưa có trong danh sách, không phải email của bạn), tên gọi không bắt buộc */
  const inviteBox = $('#mb-invite');
  const inviteBtn = $('#mb-invite-open');
  const inviteForm = $('#mb-invite-form');
  const emailIn = $('#mb-email');
  const nameIn = $('#mb-name');
  function showInvite(open) {
    inviteBox.hidden = !open;
    inviteBtn.setAttribute('aria-expanded', String(open));
    if (open) { emailIn.focus(); return; }
    inviteForm.reset();
    setErr(emailIn, '');
    setErr(nameIn, '');
  }
  inviteBtn.addEventListener('click', () => showInvite(inviteBox.hidden));
  $('#mb-invite-cancel').addEventListener('click', () => { showInvite(false); inviteBtn.focus(); });
  inviteForm.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') setErr(e.target, ''); });
  inviteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailIn.value.trim().toLowerCase();
    const name = nameIn.value.trim();
    const mine = (Account.get().ownerEmail || '').trim().toLowerCase();
    let msg = '';
    if (!email) msg = 'Nhập email của người bạn muốn mời.';
    else if (!isEmail(email)) msg = 'Email chưa đúng dạng. VD: ten@gmail.com';
    else if (email === mine) msg = 'Đây là email của bạn. Nhập email của người muốn mời.';
    else if (members.some((m) => m.email.toLowerCase() === email)) msg = 'Email này đã có trong danh sách thành viên.';
    const nameMsg = name.length > 40 ? 'Tên gọi tối đa 40 ký tự.' : '';
    setErr(emailIn, msg);
    setErr(nameIn, nameMsg);
    if (msg || nameMsg) { (msg ? emailIn : nameIn).focus(); return; }
    // BACKEND: POST /api/me/members → gửi email mời. Quyền ban đầu: chỉ xem tất cả các bé.
    const m = { id: `m-${Date.now().toString(36)}`, name, email, status: 'cho', invitedAt: new Date().toISOString(), perms: permsFor(() => ({ ...PRESETS.xem })) };
    members.push(m);
    saveMembers();
    showInvite(false);
    paintMembers();
    $(`[data-mb-edit="${m.id}"]`).focus();
    showToast(`Đã gửi lời mời tới ${email} (demo).`);
  });

  // Rời trang khi quyền chưa lưu → trình duyệt hỏi lại
  window.addEventListener('beforeunload', (e) => { if (isDirty()) { e.preventDefault(); e.returnValue = ''; } });
  if (muc === 'thanh-vien') paintMembers();
}
