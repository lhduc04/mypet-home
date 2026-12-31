/* Account page (account.html): profile, my pets (?section=pets), members (?section=members), adoption applications (?section=adoptions), appointments (?section=appointments), orders (?section=orders), my lost posts (?section=lost-posts), settings (?section=settings).
   Owner data goes through Account.get() / save() and is shared with add-pet, the ambassador form and booking.
   1 Utilities · 2 Logged out · 3 Avatar · 4 Editable cards · 5 Phone change (OTP) · 6 PetID QR · 7 Sections (7a My pets) · 8 Settings · 9 Members */
import {
  html, isoDay, isEmail, phoneDigits, isPhone, PHONE_MSG, prettyPhone, foldText, writeJSON, money
} from '../core/util.js';
import { ACCOUNT_PETS, accountPet, PET_ORDER_KEY, applyPetOrder } from '../data/account-pets.js';
import {
  Account, $, loginUrl, paintAccountMe, avatarHTML, paintAccountHeader, showToast, icon, $$, markAccountNav,
  petPic, askConfirm, Cart, postImg
} from '../core/layout.js';
import { ADOPT_APP_STEPS, adoptPet, ADOPT_POSTERS, ADOPT_APP_CLOSED, AdoptApps } from '../data/adopt-data.js';
import { bindMyLost, loadMyLost } from '../data/lost-data.js';
import {
  APPT_OPEN, apptShareLabels, apptWhenText, apptReasonText, apptBadge, Appointments, apptSortKey
} from '../data/appointment-data.js';
import { shopProduct, optsText, shopOpts } from '../data/shop-data.js';
import { ORDER_STATUS, ORDER_FLOW, PAY_METHODS, PAY_STATUS, Orders } from '../data/order-data.js';
import { Members } from '../data/member-data.js';
import { PetData, nextTaskView } from '../data/pet-data.js';

/* 1. Utilities */
const vnDate = (iso) => (iso ? iso.split('-').reverse().join('/') : '');                    // 1995-08-20 → 20/08/1995
const GENDERS = { male: 'Nam', female: 'Nữ', other: 'Khác', 'unspecified': 'Không muốn nói' };
const EMPTY = html`<span class="acc-empty">Chưa cập nhật</span>`;
const show = (v) => v || EMPTY;

// Inline error linked with aria-describedby
function setErr(input, msg) {
  const box = document.getElementById(input.getAttribute('aria-describedby'));
  if (box) box.textContent = msg || '';
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

/* 2. Logged out */
// BACKEND: redirect to login.html and back
if (!Account.loggedIn()) {
  $('#acc-gate').hidden = false;
  // Come back to the same section after login. Only ?section= is kept; carrying ?login=0 would log out again.
  const back = new URLSearchParams(location.search).get('section');
  $('#acc-gate a').href = loginUrl(back && /^[a-z-]+$/.test(back) ? `account.html?section=${back}` : 'account.html');
} else {
  $('#acc').hidden = false;

  /* 3. Avatar and name (sidebar, basic card, header) */
  const paintMe = () => {
    const me = Account.get();
    paintAccountMe();   // sidebar owner card (layout.js)
    $('#acc-photo').innerHTML = avatarHTML(me, 'avatar-me avatar-me--photo');
    $('#photo-remove').hidden = !me.ownerAvatar;
    paintAccountHeader();
  };

  // Centre crop to 192×192, stored as a data URL (~15 KB).
  // BACKEND: docs/api.md#account-and-login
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
    e.target.value = '';   // lets the same file be picked again
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { showToast('Chỉ nhận ảnh PNG, JPG hoặc WebP.'); return; }
    squareImage(file)
      .then((src) => { Account.save({ ownerAvatar: src }); paintMe(); showToast('Đã đổi ảnh đại diện.'); })
      .catch(() => showToast('Không đọc được ảnh này, bạn thử ảnh khác.'));
  });
  $('#photo-remove').addEventListener('click', () => {
    Account.save({ ownerAvatar: '' });
    paintMe();
    $('#photo-input').focus();   // the remove button just hid
    showToast('Đã xóa ảnh đại diện.');
  });

  /* 4. Editable cards. Each data-card has fields (input names = data keys), view
     rows, check (error per field, '' = ok) and clean (normalise before save). */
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
        ownerBirthday: v.ownerBirthday && (v.ownerBirthday > isoDay() || v.ownerBirthday < '1900-01-01') ? 'Ngày sinh chưa hợp lệ.' : ''
      })
    },
    contact: {
      fields: ['ownerEmail'],
      view: (d) => [
        ['Số điện thoại', d.ownerPhone
          ? html`${d.ownerPhone} <span class="acc-ok">${icon('i-check', 'icon icon--xs')}Đã xác minh</span> <button type="button" class="acc-link" data-phone-open>Đổi số</button>`
          : html`${EMPTY} <button type="button" class="acc-link" data-phone-open>Thêm số</button>
             <span class="acc-hint">Nên thêm để người nhặt được bé gọi được cho bạn.</span>`],
        // Email equal to the Google login (ownerGoogle) counts as verified; any other email is unverified
        ['Email', !d.ownerEmail ? EMPTY
          : d.ownerGoogle && d.ownerEmail.trim().toLowerCase() === d.ownerGoogle
            ? html`${d.ownerEmail} <span class="acc-ok">${icon('i-check', 'icon icon--xs')}Đã xác minh · Google</span>`
            : html`${d.ownerEmail} <span class="acc-tag">Chưa xác minh</span> <button type="button" class="acc-link" data-verify-email>Gửi link xác minh</button>`]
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
        ? [['Họ và tên', d.emergencyName], ['Số điện thoại', d.emergencyPhone], ['Quan hệ', show(d.emergencyRelation)]]
        : [['Người liên hệ', html`<span class="acc-empty">Chưa có. Nên thêm 1 người phòng khi bé thất lạc.</span>`]]),
      // Optional, but once filled it needs both name and phone, and not the user's own phone
      check: (v) => {
        const any = v.emergencyName || v.emergencyPhone || v.emergencyRelation;
        const mine = phoneDigits(Account.get().ownerPhone);
        return {
          emergencyName: any && !v.emergencyName ? 'Vui lòng nhập họ tên người liên hệ.' : '',
          emergencyPhone: !any ? ''
            : !v.emergencyPhone ? 'Vui lòng nhập số điện thoại.'
            : !isPhone(v.emergencyPhone) ? PHONE_MSG
            : mine && phoneDigits(v.emergencyPhone) === mine ? 'Nên là số của người khác, không phải số của bạn.' : ''
        };
      },
      clean: (v) => ({ ...v, emergencyPhone: v.emergencyPhone ? prettyPhone(v.emergencyPhone) : '' })
    }
  };

  const repaint = {};
  $$('[data-card]').forEach((card) => {
    const name = card.dataset.card;
    const cfg = CARDS[name];
    const form = $('[data-form]', card);
    const view = $('[data-view]', card);
    const editBtn = $('[data-edit]', card);
    const title = $('h2', card).textContent.toLowerCase();

    const paint = () => {
      view.innerHTML = html`${cfg.view(Account.get()).map(([dt, dd]) => html`<dt>${dt}</dt><dd>${dd}</dd>`)}`;
    };
    repaint[name] = paint;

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
      Account.save(cfg.clean ? cfg.clean(v) : v);   // BACKEND: docs/api.md#account-and-login
      paint();
      paintMe();
      paintQr();
      setEditing(false);
      showToast(`Đã lưu ${title}.`);
    });
    paint();
  });
  $('#f-birthday').max = isoDay();

  /* 5. Phone change. The phone is the login, so the new number is verified with a 6-digit code. */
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
  // 60 s before "Gửi lại mã"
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

  // the view is re-rendered on save, so listen on the card
  contactCard.addEventListener('click', (e) => {
    if (e.target.closest('[data-phone-open]')) setPhoneFlow(true);
    if (e.target.closest('[data-phone-cancel]')) setPhoneFlow(false);
    if (e.target.closest('[data-verify-email]')) showToast('Đã gửi link xác minh. Mở email và bấm link để hoàn tất.');
  });
  flow.addEventListener('keydown', (e) => { if (e.key === 'Escape') setPhoneFlow(false); });

  step1.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = newPhone.value.trim();
    const mine = phoneDigits(Account.get().ownerPhone);
    const msg = !v ? 'Vui lòng nhập số điện thoại mới.'
      : !isPhone(v) ? PHONE_MSG
      : phoneDigits(v) === mine ? 'Đây đang là số của bạn.' : '';
    setErr(newPhone, msg);
    if (msg) { newPhone.focus(); return; }
    pending = prettyPhone(v);
    // BACKEND: docs/api.md#account-and-login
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
    // BACKEND: docs/api.md#account-and-login
    Account.save({ ownerPhone: pending });
    repaint.contact();
    paintMe();
    paintQr();
    setPhoneFlow(false);
    showToast(`Đã đổi số điện thoại thành ${pending}.`);
  });

  /* 6. PetID QR: which details a scan shows. Saved on toggle; the phone is hidden by default. */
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
    $('#qr-preview').innerHTML = html.join([
      'Tên, ảnh và ghi chú của bé',
      html`Chủ nuôi: <strong>${name || 'chưa nhập tên'}</strong>`,
      s.qrShowArea ? html`Khu vực: <strong>${area || 'chưa có địa chỉ'}</strong>` : '',
      s.qrShowPhone
        ? html`Điện thoại: <strong>${d.ownerPhone || '[chưa có số]'}</strong>`
        : html`Nút <strong lang="en">Notify owner</strong> (số điện thoại của bạn được ẩn)`
    ].filter(Boolean), html`<br>`);
  }
  $$('#qr-opts input').forEach((box) => {
    box.checked = qrSettings()[box.name];
    box.addEventListener('change', () => {
      Account.save({ [box.name]: box.checked });   // BACKEND: docs/api.md#account-and-login
      paintQr();
      showToast('Đã lưu cài đặt quét QR.');
    });
  });
  // Care reminder channels (settings section), one setting for every pet; the reminder dialog in pet-profile/reminders.js reads them
  $$('#remind-opts input').forEach((box) => {
    box.checked = Account.remindChannels()[box.name];
    box.addEventListener('change', () => {
      Account.save({ [box.name]: box.checked });   // BACKEND: docs/api.md#account-and-login
      showToast('Đã lưu cách nhắc lịch.');
    });
  });

  paintMe();
  paintQr();

  /* 7. Sections (?section=). Each is a <div class="acc-main" data-section="…">; to add one, add the block and a SECTIONS entry.
     Applications come from adopt-apply.html (AdoptApps). BACKEND: docs/api.md#adoption */
  const SECTIONS = { 'pets': 'Thú cưng của tôi', 'members': 'Thành viên & quyền', 'adoptions': 'Đơn nhận nuôi', 'appointments': 'Lịch hẹn thú y', 'orders': 'Đơn hàng Petshop', 'lost-posts': 'Tin thất lạc của tôi', 'settings': 'Cài đặt chung' };
  const sectionParam = new URLSearchParams(location.search).get('section');
  const section = SECTIONS[sectionParam] ? sectionParam : '';
  $$('[data-section]').forEach((box) => { box.hidden = box.dataset.section !== section; });
  markAccountNav(section);   // layout.js; runs again here because #acc was hidden when layout.js drew the sidebar
  if (section) {
    document.title = `${SECTIONS[section]} – Tài khoản MyPet`;
    $('#acc-crumbs').innerHTML = html`<a href="index.html">Trang chủ</a> › <a href="account.html">Tài khoản</a> › <span aria-current="page">${SECTIONS[section]}</span>`;
  }

  /* 7a. My pets (?section=pets): every ACCOUNT_PETS entry in the saved order, with its next care task
     (PetData.nextTasks(), pet-data.js: one request for every pet; rows draw at once, the task fills in).
     A row opens that pet's profile. Search from PETS_FIND_MIN pets, accent-insensitive (foldText) on
     name / species / breed. The pet profile's breadcrumb and its "Tất cả (N)" chip link here. */
  const PETS_FIND_MIN = 6;
  // Due within 7 days or overdue: amber box, as on the home page and the pet profile
  const nextHTML = (t) => (t ? html`<span class="pet-row__task">${t.title}</span><b class="pet-tile__due is-${t.level}">${t.due}</b>` : 'Chưa có việc nào');
  const petRow = (p) => html`
      <li data-find="${foldText(`${p.name} ${p.speciesLabel} ${p.breed}`)}"><a class="pet-row" href="pet-profile.html?pet=${encodeURIComponent(p.id)}">
        ${petPic(p, 'pet-row__img')}
        <span class="pet-row__who"><strong>${p.name}</strong><span>${[p.speciesLabel, p.breed, p.age].filter(Boolean).join(' · ')}</span></span>
        <span class="pet-row__next is-empty" data-next="${p.id}">Đang tải…</span>
        ${icon('i-chev', 'icon icon--sm pet-row__chev')}
      </a></li>`;
  function paintPets() {
    $('#pets-count').textContent = `(${ACCOUNT_PETS.length})`;
    $('#acc-pets').innerHTML = html`${ACCOUNT_PETS.map((p) => petRow(p))}`;
    $('#acc-pets').hidden = !ACCOUNT_PETS.length;
    $('#pets-sort-open').hidden = ACCOUNT_PETS.length < 2;
    $('#pets-find-wrap').hidden = ACCOUNT_PETS.length < PETS_FIND_MIN;
    PetData.nextTasks().then((all) => {
      $$('#acc-pets [data-next]').forEach((box) => {
        const t = nextTaskView(all[box.dataset.next]);
        box.classList.toggle('is-empty', !t);
        box.classList.toggle('is-urgent', !!t && t.level === 'urgent');
        box.innerHTML = nextHTML(t);
      });
    }, () => $$('#acc-pets [data-next]').forEach((box) => { box.textContent = 'Chưa tải được'; }));
  }
  $('#pets-find').addEventListener('input', (e) => {
    const q = foldText(e.target.value.trim());
    let shown = 0;
    $$('#acc-pets li').forEach((li) => { li.hidden = !!q && !li.dataset.find.includes(q); if (!li.hidden) shown++; });
    $('#pets-none').hidden = shown > 0;
  });
  // Reorder the pets on the list itself: "Sắp xếp" swaps the list for rows with a ⠿ handle (mouse or finger) and
  // ↑ ↓ buttons (keyboards) until Lưu or Hủy. Saved in mypet_pet_order; account-pets.js applies the order on every page.
  const sortForm = $('#pets-sort');
  const sortList = $('#pets-sort-list');
  const sortOpen = $('#pets-sort-open');
  let sortIds = [];
  let drag = null;
  function paintSort(focusId, dir) {
    sortList.innerHTML = html`${sortIds.map((id, i) => {
      const p = accountPet(id);
      return html`
      <li class="sort-item" data-id="${id}">
        <span class="sort-item__grip" aria-hidden="true" title="Kéo để đổi chỗ">⠿</span>
        ${petPic(p, 'sort-item__img')}
        <span class="sort-item__name"><strong>${p.name}</strong><span>${p.speciesLabel} · ${p.breed}</span></span>
        <button type="button" class="sort-item__btn" data-move="-1" aria-label="Đưa ${p.name} lên"${i === 0 ? html` disabled` : ''}>↑</button>
        <button type="button" class="sort-item__btn" data-move="1" aria-label="Đưa ${p.name} xuống"${i === sortIds.length - 1 ? html` disabled` : ''}>↓</button>
      </li>`;
    })}`;
    if (!focusId) return;
    const li = sortList.querySelector(`[data-id="${focusId}"]`);   // id came through accountPet(), so it is a real pet id
    (li.querySelector(`[data-move="${dir}"]:not([disabled])`) || li.querySelector('[data-move]:not([disabled])')).focus();
  }
  const sayPlace = (id) => { $('#pets-sort-live').textContent = `${accountPet(id).name}: vị trí ${sortIds.indexOf(id) + 1} / ${sortIds.length}.`; };
  function setSorting(on) {
    sortForm.hidden = !on;
    sortOpen.hidden = on;
    $('#acc-pets').hidden = on;
    $('#pets-find').value = '';   // the search box is away while sorting; the list comes back whole
    $('#pets-none').hidden = true;
    $('#pets-find-wrap').hidden = on || ACCOUNT_PETS.length < PETS_FIND_MIN;
  }
  sortOpen.addEventListener('click', () => {
    sortIds = ACCOUNT_PETS.map((p) => p.id);
    $('#pets-sort-live').textContent = '';
    paintSort();
    setSorting(true);
    sortList.querySelector('[data-move]:not([disabled])').focus();
  });
  const endSorting = () => { setSorting(false); paintPets(); sortOpen.focus(); };
  $('#pets-sort-cancel').addEventListener('click', endSorting);
  sortList.addEventListener('click', (e) => {
    const b = e.target.closest('[data-move]');
    if (!b) return;
    const id = b.closest('li').dataset.id;
    const i = sortIds.indexOf(id);
    const j = i + Number(b.dataset.move);
    if (j < 0 || j >= sortIds.length) return;
    [sortIds[i], sortIds[j]] = [sortIds[j], sortIds[i]];
    paintSort(id, b.dataset.move);
    sayPlace(id);
  });
  sortList.addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('.sort-item__grip');
    if (!grip || e.button > 0) return;
    e.preventDefault();
    drag = grip.closest('li');
    drag.classList.add('is-dragging');
  });
  // Listen on document: the dragged row moves in the DOM, and releasing outside the list still ends the drag.
  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const over = [...sortList.children].find((li) => {
      const r = li.getBoundingClientRect();
      return li !== drag && e.clientY >= r.top && e.clientY <= r.bottom;
    });
    if (!over) return;
    const r = over.getBoundingClientRect();
    sortList.insertBefore(drag, e.clientY < r.top + r.height / 2 ? over : over.nextSibling);
  });
  const endDrag = () => {
    if (!drag) return;
    const id = drag.dataset.id;
    drag = null;
    sortIds = [...sortList.children].map((li) => li.dataset.id);
    paintSort();
    sayPlace(id);
  };
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);
  sortForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!writeJSON(PET_ORDER_KEY, sortIds)) { showToast('Trình duyệt không cho lưu. Bạn thử xóa bớt dữ liệu cũ.'); return; }   // BACKEND: docs/api.md#pets
    applyPetOrder(sortIds);
    endSorting();
    showToast('Đã lưu thứ tự các bé.');
  });
  if (section === 'pets') paintPets();

  const STEP_IDS = ADOPT_APP_STEPS.map((s) => s.id);
  const appsBox = $('#adopt-apps');

  function appCard(a) {
    const p = adoptPet(a.petId);
    const poster = ADOPT_POSTERS[p.poster];
    const closed = a.status === ADOPT_APP_CLOSED.id;
    const at = STEP_IDS.indexOf(a.status);
    const url = `adopt-detail.html?id=${p.id}`;
    const canWithdraw = !closed && a.status !== 'completed';
    return html`
      <article class="panel app-card${closed ? ' is-closed' : ''}" aria-labelledby="app-${a.id}">
        <div class="app-card__top">
          <span class="app-card__img ph" style="background:${p.bg}" aria-hidden="true">${postImg(p) || 'Ảnh'}</span>
          <div class="app-card__info">
            <h2 id="app-${a.id}"><a href="${url}">${p.name}</a> <span class="muted">· ${p.kind} · ${p.age}</span></h2>
            <p class="muted">Gửi tới ${poster.name} · Nộp ngày ${new Date(a.createdAt).toLocaleDateString('vi-VN')} · Mã đơn ${a.id}</p>
          </div>
          <span class="app-badge app-badge--${closed ? 'closed' : a.status}">${closed ? ADOPT_APP_CLOSED.label : ADOPT_APP_STEPS[at].label}</span>
        </div>
        ${closed ? html`<p class="app-next">${a.closedReason || 'Đơn đã đóng.'}</p>` : html`
        <ol class="app-track" aria-label="Tiến trình đơn">
          ${ADOPT_APP_STEPS.map((s, i) => html`<li class="${i < at ? 'is-done' : ''}"${i === at ? html` aria-current="step"` : ''}><span>${i + 1}</span>${s.label}</li>`)}
        </ol>
        <p class="app-next"><strong>Tiếp theo:</strong> ${ADOPT_APP_STEPS[at].next}</p>`}
        <div class="app-card__btns">
          <a class="btn btn--outline btn--sm" href="${url}">Xem tin</a>
          ${closed ? '' : html`<button type="button" class="btn btn--outline btn--sm" data-app-chat>Nhắn tin</button>`}
          ${canWithdraw ? html`<button type="button" class="acc-link acc-link--muted" data-app-withdraw="${a.id}">Rút đơn</button>` : ''}
          ${canWithdraw ? html`<button type="button" class="acc-link app-demo" data-app-next="${a.id}">Demo: sang bước tiếp</button>` : ''}
        </div>
      </article>`;
  }
  let apps = [];   // loaded by reloadApps()
  let appSeq = 0;
  function reloadApps() {
    const seq = ++appSeq;
    appsBox.setAttribute('aria-busy', 'true');
    return AdoptApps.list().then((all) => {
      if (seq !== appSeq) return false;
      apps = all;
      paintApps();
      return true;
    }, () => { if (seq === appSeq) showToast('Chưa tải được đơn nhận nuôi. Tải lại trang để thử lại.'); return false; })
      .finally(() => { if (seq === appSeq) appsBox.removeAttribute('aria-busy'); });
  }
  function paintApps() {
    // open applications first, newest first within each group
    const list = apps.filter((a) => adoptPet(a.petId) && STEP_IDS.concat(ADOPT_APP_CLOSED.id).includes(a.status))
      .sort((x, y) => (x.status === ADOPT_APP_CLOSED.id) - (y.status === ADOPT_APP_CLOSED.id));
    appsBox.innerHTML = list.length ? html`${list.map((a) => appCard(a))}` : html`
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
        if (!AdoptApps.withdraw(withdraw.dataset.appWithdraw)) { showToast('Không rút được đơn này.'); return reloadApps(); }
        return reloadApps().then(() => {
          $('#apps-title').focus();   // the clicked button is gone, focus the heading
          showToast('Đã rút đơn.');
        });
      });
    }
    if (next) {   // demo only: plays the poster moving the application on
      const id = next.dataset.appNext;
      const a = AdoptApps.advanceDemo(id);
      if (!a) { showToast('Không lưu được.'); return; }
      reloadApps().then(() => {
        $(`#app-${id} a`).focus();
        showToast(`Demo: đơn chuyển sang "${ADOPT_APP_STEPS[STEP_IDS.indexOf(a.status)].label}".`);
      });
    }
  });
  if (section === 'adoptions') reloadApps();

  // Same list as the "Tin của tôi" tab on lost.html (lost-data.js section 4)
  const myLostBox = $('#acc-my-lost');
  bindMyLost(myLostBox, (focusSel) => loadMyLost(myLostBox).then(() => ($(focusSel) || $('#ml-title')).focus()));
  if (section === 'lost-posts') loadMyLost(myLostBox);
  // Orders from checkout.html. BACKEND: docs/api.md#shop-orders-and-payments
  const ordBox = $('#orders');
  const ORD_OPEN = 'pending';   // only unconfirmed orders can be cancelled
  function orderCard(o) {
    const st = ORDER_STATUS[o.status];
    const at = ORDER_FLOW.indexOf(o.status);   // unpaid transfer / wallet orders wait for payment, so the next-step button hides
    const count = o.items.reduce((s, it) => s + it.qty, 0);
    return html`
      <article class="panel app-card${o.status === 'cancelled' ? ' is-closed' : ''}" aria-labelledby="ord-${o.id}">
        <div class="app-card__top">
          <div class="app-card__info">
            <h2 id="ord-${o.id}" tabindex="-1">Đơn ${o.id}</h2>
            <p class="muted">Đặt ngày ${new Date(o.createdAt).toLocaleDateString('vi-VN')} · ${count} sản phẩm</p>
          </div>
          <span class="app-badge ord--${st.cls}">${st.label}</span>
        </div>
        <ul class="ord-items">
          ${o.items.map((it) => html`<li><span>${shopProduct(it.id) ? html`<a href="product.html?id=${it.id}">${it.name}</a>` : it.name}<span class="muted ord-sub">${[optsText(it.opts), `× ${it.qty}`].filter(Boolean).join(' · ')}</span></span><strong>${money(it.price * it.qty)}</strong></li>`)}
        </ul>
        <dl class="ord-meta">
          <dt>Giao tới</dt><dd>${o.receiver.name} · ${o.receiver.phone} · ${o.receiver.address}</dd>
          <dt>Thanh toán</dt><dd>${PAY_METHODS[o.pay].label} · <strong>${PAY_STATUS[o.payStatus]}</strong></dd>
          <dt>Tổng cộng</dt><dd><strong class="ord-total">${money(o.total)}</strong> <span class="muted">(phí giao ${o.ship ? money(o.ship) : 'miễn phí'})</span></dd>
        </dl>
        <div class="app-card__btns">
          <button type="button" class="btn btn--outline btn--sm" data-ord-again="${o.id}">Mua lại</button>
          ${o.status === ORD_OPEN ? html`<button type="button" class="acc-link acc-link--muted" data-ord-cancel="${o.id}">Hủy đơn</button>` : ''}
          ${o.payStatus === 'awaiting-payment' && o.status !== 'cancelled' ? html`<button type="button" class="acc-link app-demo" data-ord-paid="${o.id}">Demo: đã thanh toán</button>` : ''}
          ${at >= 0 && at < ORDER_FLOW.length - 1 && o.payStatus !== 'awaiting-payment' ? html`<button type="button" class="acc-link app-demo" data-ord-next="${o.id}">Demo: sang bước tiếp</button>` : ''}
        </div>
      </article>`;
  }
  let orders = [];   // loaded by reloadOrders(), newest first (Orders.add prepends)
  let ordSeq = 0;
  function reloadOrders() {
    const seq = ++ordSeq;
    ordBox.setAttribute('aria-busy', 'true');
    return Orders.list().then((all) => {
      if (seq !== ordSeq) return false;
      orders = all;
      paintOrders();
      return true;
    }, () => { if (seq === ordSeq) showToast('Chưa tải được đơn hàng. Tải lại trang để thử lại.'); return false; })
      .finally(() => { if (seq === ordSeq) ordBox.removeAttribute('aria-busy'); });
  }
  function paintOrders() {
    const list = orders;
    ordBox.innerHTML = list.length ? html`${list.map((o) => orderCard(o))}` : html`
      <div class="empty-state">
        <strong>Bạn chưa có đơn hàng nào</strong>
        <p class="muted">Đơn đặt ở Petshop sẽ hiện ở đây để bạn theo dõi giao hàng.</p>
        <a class="btn btn--primary btn--sm" href="petshop.html">Mua sắm ở Petshop</a>
      </div>`;
  }
  const findOrder = (id) => orders.find((o) => o.id === id);
  // After a write: reload, then focus the order and say what happened
  const afterOrder = (id, msg) => reloadOrders().then(() => { focusOrder(id); showToast(msg); });
  const focusOrder = (id) => ($(`#ord-${id}`) || $('#ord-title')).focus();
  ordBox.addEventListener('click', (e) => {
    const again = e.target.closest('[data-ord-again]');
    const cancel = e.target.closest('[data-ord-cancel]');
    const paid = e.target.closest('[data-ord-paid]');
    const next = e.target.closest('[data-ord-next]');
    if (again) {
      // Re-adds items still on sale at today's price, then opens the cart
      const o = findOrder(again.dataset.ordAgain);
      if (!o) return;
      const ok = o.items.filter((it) => { const p = shopProduct(it.id); const opts = p && shopOpts(p, it.opts); return opts && Cart.add(it.id, it.qty, opts); });
      if (!ok.length) { showToast('Các sản phẩm trong đơn này không còn bán.'); return; }
      location.assign('cart.html');
    }
    if (cancel) {
      const id = cancel.dataset.ordCancel;
      askConfirm(`Hủy đơn ${id}? Cửa hàng sẽ không giao đơn này nữa.`, { ok: 'Hủy đơn', cancel: 'Giữ đơn', danger: true }).then((yes) => {
        if (!yes) return;
        const o = Orders.cancel(id);   // null: not stored, or no longer pending (the shop moved it on)
        if (!o) { showToast('Không hủy được đơn này.'); return reloadOrders(); }
        return afterOrder(id, o.payStatus === 'refund-pending' ? 'Đã hủy đơn. MyPet sẽ hoàn tiền cho bạn.' : 'Đã hủy đơn.');
      });
    }
    if (paid) {   // demo only: plays the gateway confirming payment (real: server webhook)
      const id = paid.dataset.ordPaid;
      if (!Orders.payDemo(id)) { showToast('Không lưu được.'); return; }
      afterOrder(id, 'Demo: đơn đã thanh toán.');
    }
    if (next) {   // demo only: plays the shop moving the order on
      const id = next.dataset.ordNext;
      const o = Orders.advanceDemo(id);
      if (!o) { showToast('Không lưu được.'); return; }
      afterOrder(id, `Demo: đơn chuyển sang "${ORDER_STATUS[o.status].label}".`);
    }
  });
  if (section === 'orders') reloadOrders();

  /* Appointments from vet-booking.html. Upcoming (open, not past) first, nearest first; the rest below,
     newest first. Cancelling affects the clinic, so it asks first. BACKEND: docs/api.md#vets-and-appointments */
  const apptBox = $('#appts');
  const APPT_NEXT = {
    'pending': (a) => `Cơ sở sẽ gọi hoặc nhắn tới ${a.phone} để chốt giờ khám.`,
    'confirmed': () => 'Đến trước giờ hẹn khoảng 10 phút, mang theo sổ tiêm của bé.'
  };
  function apptCard(a, upcoming) {
    const closed = !upcoming;
    const canCancel = upcoming && APPT_OPEN.includes(a.status);
    const shared = apptShareLabels(a);
    return html`
      <article class="panel app-card appt-card${closed ? ' is-closed' : ''}" aria-labelledby="ap-${a.id}">
        <div class="app-card__top">
          <span class="appt-card__day" aria-hidden="true"><strong>${a.date.slice(8, 10)}</strong>Th${Number(a.date.slice(5, 7))}</span>
          <div class="app-card__info">
            <h2 id="ap-${a.id}"><a href="vet-detail.html?id=${a.clinicId}">${a.clinicName}</a></h2>
            <p class="muted">${apptWhenText(a)}${a.pet ? ` · ${a.pet}` : ''}</p>
            <p class="muted">${apptReasonText(a)}${a.estimate ? ` · Tạm tính ${a.estimate}` : ''} · Mã ${a.id}</p>
          </div>
          ${apptBadge(a.status)}
        </div>
        ${shared.length ? html`<p class="appt-share">${icon('i-shield')}<span>Cơ sở xem được hồ sơ của bé: ${shared.join(' · ')}</span>
          <button type="button" class="acc-link acc-link--muted" data-ap-unshare="${a.id}">Ngừng chia sẻ</button></p>`
          : a.shareRevokedAt ? html`<p class="appt-share muted">${icon('i-shield')}<span>Đã ngừng chia sẻ hồ sơ với cơ sở.</span></p>` : ''}
        ${upcoming && APPT_NEXT[a.status] ? html`<p class="app-next"><strong>Tiếp theo:</strong> ${APPT_NEXT[a.status](a)}</p>` : ''}
        <div class="app-card__btns">
          <a class="btn btn--outline btn--sm" href="vet-booking.html?id=${a.clinicId}">${closed ? 'Đặt lịch lại' : 'Đặt thêm lịch'}</a>
          ${canCancel ? html`<button type="button" class="acc-link acc-link--muted" data-ap-cancel="${a.id}">Hủy lịch</button>` : ''}
          ${upcoming && a.status === 'pending' ? html`<button type="button" class="acc-link app-demo" data-ap-confirm="${a.id}">Demo: cơ sở xác nhận</button>` : ''}
        </div>
      </article>`;
  }
  let appts = [];   // loaded by reloadAppts()
  let apSeq = 0;
  function reloadAppts() {
    const seq = ++apSeq;
    apptBox.setAttribute('aria-busy', 'true');
    return Appointments.list().then((all) => {
      if (seq !== apSeq) return false;
      appts = all;
      paintAppts();
      return true;
    }, () => { if (seq === apSeq) showToast('Chưa tải được lịch hẹn. Tải lại trang để thử lại.'); return false; })
      .finally(() => { if (seq === apSeq) apptBox.removeAttribute('aria-busy'); });
  }
  const apptById = (id) => appts.find((x) => x.id === id);
  function paintAppts() {
    const today = isoDay();
    const all = appts;
    const upcoming = all.filter((a) => APPT_OPEN.includes(a.status) && a.date >= today).sort((x, y) => apptSortKey(x).localeCompare(apptSortKey(y)));
    const past = all.filter((a) => !upcoming.includes(a)).sort((x, y) => apptSortKey(y).localeCompare(apptSortKey(x)));
    if (!all.length) {
      apptBox.innerHTML = html`
        <div class="empty-state">
          <strong>Bạn chưa có lịch hẹn nào</strong>
          <p class="muted">Chọn cơ sở, bé và buổi muốn khám. Cơ sở gọi lại để chốt giờ.</p>
          <a class="btn btn--primary btn--sm" href="vets.html">Tìm cơ sở thú y</a>
        </div>`;
      return;
    }
    apptBox.innerHTML = html`
      <h2 class="appt-group">Sắp tới <span class="muted">(${upcoming.length})</span></h2>
      ${upcoming.length ? upcoming.map((a) => apptCard(a, true)) : html`<p class="muted">Không có lịch hẹn sắp tới.</p>`}
      ${past.length ? html`<h2 class="appt-group">Đã qua &amp; đã hủy <span class="muted">(${past.length})</span></h2>${past.map((a) => apptCard(a, false))}` : ''}`;
  }
  apptBox.addEventListener('click', (e) => {
    const cancel = e.target.closest('[data-ap-cancel]');
    const demo = e.target.closest('[data-ap-confirm]');
    const unshare = e.target.closest('[data-ap-unshare]');
    if (unshare) {
      const a = apptById(unshare.dataset.apUnshare);
      if (!a) return;
      askConfirm(`Ngừng chia sẻ hồ sơ của bé với ${a.clinicName}? Cơ sở sẽ không xem được ${apptShareLabels(a).join(' · ').toLowerCase()} nữa.`, { ok: 'Ngừng chia sẻ', cancel: 'Giữ chia sẻ', danger: true }).then((ok) => {
        if (!ok) return;
        if (!Appointments.unshare(a.id)) { showToast('Không lưu được, thử lại sau.'); return; }
        return reloadAppts().then(() => {
          $(`#ap-${a.id} a`).focus();
          showToast('Đã ngừng chia sẻ hồ sơ với cơ sở.');
        });
      });
    }
    if (cancel) {
      const a = apptById(cancel.dataset.apCancel);
      if (!a) return;
      askConfirm(`Hủy lịch hẹn tại ${a.clinicName} lúc ${apptWhenText(a)}? Cơ sở sẽ được báo là bạn đã hủy.`, { ok: 'Hủy lịch', cancel: 'Giữ lịch', danger: true }).then((ok) => {
        if (!ok) return;
        if (!Appointments.cancel(a.id)) { showToast('Không lưu được, thử lại sau.'); return; }
        return reloadAppts().then(() => {
          $('#ap-title').focus();   // the clicked button is gone, focus the heading
          showToast('Đã hủy lịch hẹn.');
        });
      });
    }
    if (demo) {   // demo only: plays the clinic confirming and setting the time (start of the asked part)
      const id = demo.dataset.apConfirm;
      if (!apptById(id)) return;
      if (!Appointments.confirmDemo(id)) { showToast('Không lưu được, thử lại sau.'); return; }
      reloadAppts().then(() => {
        $(`#ap-${id} a`).focus();
        showToast('Demo: cơ sở đã xác nhận lịch hẹn.');
      });
    }
  });
  if (section === 'appointments') reloadAppts();

  /* 8. Settings: theme, accent, font size, reduced motion (8a); home blocks and shortcuts (8b); reset (8c). Saved with UIPrefs and applied to every page and open tab.
     BACKEND: docs/api.md#account-and-login */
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

  /* 8b. Home page shortcuts (UIPrefs.SHORTCUTS / shortcuts / quickOff; home.js follows them) */
  const quickBox = $('#home-settings [name="homeQuick"]');
  const scList = $('#sc-list');
  const scMsg = $('#sc-msg');
  function paintHome() {
    const p = UIPrefs.get();
    quickBox.checked = !p.quickOff;
    $('#sc-count').textContent = `${p.shortcuts.length}/${UIPrefs.SHORTCUT_MAX}`;
    scList.innerHTML = html`${UIPrefs.SHORTCUTS.map((s) => html`
      <label class="hsc__chip"><input type="checkbox" value="${s.id}"${p.shortcuts.includes(s.id) ? html` checked` : ''}><span>${icon(s.icon, 'icon icon--sm')}${s.label}</span></label>`)}`;
  }
  quickBox.addEventListener('change', () => {
    UIPrefs.set({ quickOff: !quickBox.checked });
    showToast(quickBox.checked ? 'Đã hiện lối tắt trên trang chủ.' : 'Đã ẩn lối tắt trên trang chủ.');
  });
  // Keeps 3–5 shortcuts; otherwise reverts the click and says why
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
  if (section === 'settings' && location.hash === '#home-settings') $('#home-settings').scrollIntoView();
  if (section === '' && location.hash === '#acc-address') $('#acc-address').scrollIntoView();   // home page, "Bạn chưa có địa chỉ"

  /* 8c. Reset display, home and list views (asks first) */
  $('#ui-reset').addEventListener('click', () => {
    askConfirm('Khôi phục cài đặt mặc định?\nChế độ màu, màu chủ đạo, cỡ chữ, chuyển động, lối tắt trang chủ và kiểu xem danh sách sẽ về như ban đầu.', { ok: 'Khôi phục' }).then((ok) => {
      if (!ok) return;
      UIPrefs.reset();
      paintUIPrefs();
      paintHome();
      scMsg.textContent = '';
      showToast('Đã khôi phục cài đặt mặc định.');
    });
  });
  window.addEventListener('storage', (e) => { if (e.key === 'mypet_ui') { paintUIPrefs(); paintHome(); } });   // changed in another tab

  /* 9. Members & permissions. Invite by email, with permissions per pet: view, add, edit, del. Add / edit / del need view: ticking one turns view on, unticking view clears the rest.
     Data goes through the Members store (data/member-data.js): the list loads when this section opens, and
     each change is saved there, then the list reloads. BACKEND: docs/api.md#members */
  const PERMS = [['view', 'Xem'], ['add', 'Thêm'], ['edit', 'Sửa'], ['del', 'Xóa']];
  const PRESETS = {
    view: { view: true, add: false, edit: false, del: false },
    edit: { view: true, add: true, edit: true, del: false },
    none: { view: false, add: false, edit: false, del: false }
  };
  const permsFor = (fn) => Object.fromEntries(ACCOUNT_PETS.map((p) => [p.id, fn(p)]));
  // Missing pets mean no permissions; no view means nothing else
  const fixPerm = (x) => { const v = { ...PRESETS.none, ...(x || {}) }; if (!v.view) { v.add = false; v.edit = false; v.del = false; } return v; };
  const savedPerms = (m) => permsFor((p) => fixPerm(m.perms && m.perms[p.id]));
  let members = [];
  let editing = null;
  let draft = null;     // unsaved permissions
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

  /* 9a. List */
  const mbList = $('#mb-list');
  function paintMembers() {
    const me = Account.get();
    $('#h-mb-list').textContent = `Thành viên (${members.length + 1})`;
    mbList.innerHTML = html`
      <li class="mb-row mb-row--owner">
        ${avatarHTML(me, 'avatar-me mb-av')}
        <span class="mb-row__text"><strong>${me.ownerName || 'Bạn'} <span class="muted">(bạn)</span></strong><span>Toàn quyền với tất cả các bé</span></span>
        <span class="mb-pill mb-pill--owner">Chủ nuôi</span>
      </li>${members.map((m) => html`
      <li class="mb-row${editing === m.id ? ' is-open' : ''}">
        <span class="avatar-me mb-av" aria-hidden="true">${Account.initial(label(m).replace(/[[\]]/g, '')) || '?'}</span>
        <span class="mb-row__text">
          <strong id="mb-n-${m.id}">${label(m)}</strong>
          ${m.name ? html`<span>${m.email}</span>` : ''}
          <span class="mb-row__perm">${permSummary(m)}</span>
        </span>
        <span class="mb-pill mb-pill--${m.status === 'accepted' ? 'ok' : 'wait'}">${m.status === 'accepted' ? 'Đã nhận lời' : 'Chờ nhận lời'}</span>
        <span class="mb-row__btns">
          ${m.status === 'accepted' ? '' : html`<button type="button" class="acc-link app-demo" data-mb-accept="${m.id}">Demo: đã nhận lời</button>`}
          <button type="button" class="btn-edit" data-mb-edit="${m.id}" aria-expanded="${String(editing === m.id)}" aria-controls="mb-perm" aria-describedby="mb-n-${m.id}">Sửa quyền</button>
        </span>
      </li>`)}
      ${members.length ? '' : html`<li class="mb-empty">Chưa mời ai. Bấm "+ Mời thành viên" để chia sẻ hồ sơ các bé với người nhà.</li>`}`;
  }
  // Loads the list and repaints it. A newer call wins; an open permission table closes if its member is gone.
  let mbSeq = 0;
  function reloadMembers() {
    const seq = ++mbSeq;
    mbList.setAttribute('aria-busy', 'true');
    return Members.list().then((all) => {
      if (seq !== mbSeq) return false;
      members = all;
      if (editing && !memberById(editing)) { editing = null; permBox.hidden = true; }
      paintMembers();
      return true;
    }, () => { if (seq === mbSeq) showToast('Chưa tải được danh sách thành viên. Tải lại trang để thử lại.'); return false; })
      .finally(() => { if (seq === mbSeq) mbList.removeAttribute('aria-busy'); });
  }
  const notStored = () => showToast('Chưa lưu được: trình duyệt không cho lưu.');

  /* 9b. Permission table, built once on open; ticking only updates cells so focus does not jump */
  const permBox = $('#mb-perm');
  const permBody = $('#mb-perm-body');
  function syncPerm() {
    $$('input', permBody).forEach((i) => { i.checked = draft[i.dataset.pet][i.dataset.perm]; });
    $('#mb-dirty').textContent = isDirty() ? 'Có thay đổi chưa lưu.' : '';
  }
  // Asks before dropping unsaved changes
  function openPerm(id) {
    if (!isDirty()) { switchPerm(id); return; }
    askConfirm(`Quyền của ${label(memberById(editing))} chưa lưu. Bỏ thay đổi?`, { ok: 'Bỏ thay đổi', danger: true }).then((ok) => { if (ok) switchPerm(id); });
  }
  function switchPerm(id) {
    editing = editing === id ? null : id;   // clicking the open member again closes it
    const m = editing && memberById(editing);
    permBox.hidden = !m;
    paintMembers();
    if (!m) { $(`[data-mb-edit="${id}"]`).focus(); return; }
    draft = savedPerms(m);
    $('#h-mb-perm').textContent = `Quyền của ${label(m)}`;
    permBody.innerHTML = html`${ACCOUNT_PETS.map((p) => html`
      <tr>
        <th scope="row"><span class="mb-pet-name">${petPic(p, 'mb-pet')}${p.name}</span></th>
        ${PERMS.map(([k, l]) => html`<td><input type="checkbox" data-pet="${p.id}" data-perm="${k}" aria-label="${p.name}: ${l}"></td>`)}
      </tr>`)}`;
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
    if (!Members.setPerms(m.id, draft)) { notStored(); return; }
    reloadMembers().then(() => {
      syncPerm();
      showToast(`Đã lưu quyền của ${label(m)}.`);
    });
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
      if (!Members.remove(m.id)) { notStored(); return; }
      editing = null;
      permBox.hidden = true;
      reloadMembers().then(() => {
        $('#h-mb-list').focus();   // the clicked button hid, focus the list heading
        showToast(`Đã xóa ${label(m)}.`);
      });
    });
  });
  mbList.addEventListener('click', (e) => {
    const edit = e.target.closest('[data-mb-edit]');
    const accept = e.target.closest('[data-mb-accept]');
    if (edit) openPerm(edit.dataset.mbEdit);
    if (accept) {   // demo only: plays the invitee accepting
      const m = memberById(accept.dataset.mbAccept);
      if (!m) return;
      if (!Members.accept(m.id)) { notStored(); return; }
      reloadMembers().then(() => {
        const b = $(`[data-mb-edit="${m.id}"]`);
        if (b) b.focus();
        showToast(`Demo: ${label(m)} đã nhận lời mời.`);
      });
    }
  });

  /* 9c. Invite: valid email, not already listed, not the user's own; name optional */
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
    const m = Members.invite({ name, email });
    if (!m) { notStored(); return; }
    showInvite(false);
    reloadMembers().then(() => {
      const b = $(`[data-mb-edit="${m.id}"]`);
      if (b) b.focus();
      showToast(`Đã gửi lời mời tới ${email} (demo).`);
    });
  });

  // warn before leaving with unsaved permissions
  window.addEventListener('beforeunload', (e) => { if (isDirty()) { e.preventDefault(); e.returnValue = ''; } });
  if (section === 'members') reloadMembers();
}
