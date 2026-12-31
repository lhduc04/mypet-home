/* 6. Transfer / gift page (3 steps: pet → new owner → review & send) */
import { isoDay, html, isPhone, phoneDigits, isEmail, prettyPhone } from '../core/util.js';
import { accountPet, ACCOUNT_PETS } from '../data/account-pets.js';
import { $, $$, Account, loginUrl, petPic, showToast, paintSteps } from '../core/layout.js';
import { Transfers, cancelTransfer } from './pet-common.js';

// Pets come from ACCOUNT_PETS. ?pet=milo preselects a pet ("Chuyển nhượng, tặng" on the profile).
// Sent requests go through the Transfers store (pet-common.js). One pending request per pet: sending
// again for the same pet replaces the old one. The pet cards draw at once; the pending list follows
// when Transfers.list() resolves. BACKEND: docs/api.md#transfers
if ($('[data-profile="transfer"]')) {
  const form = $('#tr-form');
  const F = form.elements;   // use F.name, F.date… (form.name is the form's own name, not the "name" field)
  const steps = $$('.rstep', form);
  const me = Account.get();
  let current = 0;
  let sent = null;   // the request sent on this visit (done screen)
  let pending = [];   // pending requests of pets still in the account, set by reload() (6a)

  if (!Account.loggedIn()) {
    $('#tr-layout').hidden = true;
    $('#tr-gate').hidden = false;
    $('a', $('#tr-gate')).href = loginUrl('pet-transfer.html' + location.search);   // come back to the same pet after login
  }

  const today = isoDay();
  const maxDay = isoDay(new Date(Date.now() + 365 * 864e5));   // handover within one year
  const vnDate = (iso) => (iso ? iso.split('-').reverse().join('/') : '');

  // 6a. Pending requests (each with "Hủy yêu cầu") above the pet cards; a pet with a pending request is marked.
  function paintPets() {
    const picked = ($('#tr-pets input:checked') || {}).value;   // F.pet is undefined until the cards exist
    const waiting = {};
    pending.forEach((t) => { waiting[t.pet] = t; });
    $('#tr-pending').hidden = !pending.length;
    $('#tr-pending').innerHTML = pending.length ? html`<h2>Yêu cầu đang chờ chủ mới xác nhận</h2><ul>${pending.map((t) => html`
      <li><span><strong>${accountPet(t.pet).name}</strong> → ${t.name || 'chủ mới'} · ${t.code}${/^\d{4}-\d{2}-\d{2}$/.test(t.date || '') ? ` · bàn giao ${vnDate(t.date)}` : ''}</span>
        <button type="button" class="btn-link" data-tr-cancel="${t.code}">Hủy yêu cầu</button></li>`)}</ul>` : '';
    $('#tr-pets').innerHTML = html`${ACCOUNT_PETS.map((p) => html`
      <label class="choice choice--text tr-pet">
        <input type="radio" name="pet" value="${p.id}"${p.id === picked ? html` checked` : ''}>
        ${petPic(p, 'tr-pet__img')}
        <span><strong>${p.name}</strong><em>${p.speciesLabel} · ${p.breed}</em>
          ${waiting[p.id] ? html`<em class="tr-pet__wait">Đang chờ chủ mới xác nhận. Gửi lại sẽ thay yêu cầu cũ.</em>` : ''}</span>
      </label>`)}`;
  }
  let loadSeq = 0;
  function reload() {
    const seq = ++loadSeq;
    return Transfers.list().then((all) => {
      if (seq !== loadSeq) return;
      pending = all.filter((t) => accountPet(t.pet));
      paintPets();
    }, () => { if (seq === loadSeq) showToast('Chưa tải được yêu cầu đang chờ. Tải lại trang để thử lại.'); });
  }
  $('#tr-pending').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tr-cancel]');
    const t = b && pending.find((x) => x.code === b.dataset.trCancel);
    if (!t) return;
    cancelTransfer(t, accountPet(t.pet).name).then((ok) => {
      if (!ok) return;
      showToast(`Đã hủy yêu cầu ${t.code}. ${accountPet(t.pet).name} vẫn ở trong hồ sơ của bạn.`);
      return reload().then(() => ($('#tr-pending button') || $('#tr-pets input:checked') || $('#tr-pets input')).focus());
    });
  });
  const want = accountPet(new URLSearchParams(location.search).get('pet'));
  paintPets();
  if (want) $(`#tr-pets input[value="${want.id}"]`).checked = true;
  reload();

  F.date.min = today;
  F.date.max = maxDay;
  if (!F.date.value) F.date.value = today;

  // 6a'. Look up the new owner's phone: with a MyPet account the request goes to the
  // account, otherwise an invite SMS. The user does not choose (a wrong pick would send the
  // request to nobody). Demo: a few sample accounts. BACKEND: docs/api.md#transfers
  // → { exists, maskedName } (masked name only, nothing else about the other person).
  const DEMO_USERS = { '0987654321': 'Trần Minh Châu', '0912345678': 'Nguyễn Thu Hà' };
  const maskName = (n) => n.replace(/(\S)\S*$/, '$1***');   // "Trần Minh Châu" → "Trần Minh C***"
  const lookupPhone = (v) => (isPhone(v) && !(me.ownerPhone && v === phoneDigits(me.ownerPhone))
    ? { valid: true, user: DEMO_USERS[v] ? maskName(DEMO_USERS[v]) : '' } : { valid: false, user: '' });

  // 6b. Per-field checks: return the error message, '' = valid
  const RULES = {
    pet: () => (F.pet.value ? '' : 'Chọn bé cần chuyển.'),
    name: () => (F.name.value.trim().length >= 2 ? '' : 'Nhập họ và tên chủ mới.'),
    phone: () => {
      const v = phoneDigits(F.phone.value);
      if (!v) return 'Nhập số điện thoại của chủ mới.';
      if (!isPhone(v)) return ` VD: 0987 654 321`;
      if (me.ownerPhone && v === phoneDigits(me.ownerPhone)) return 'Đây là số của bạn. Nhập số điện thoại của chủ mới.';
      return '';
    },
    email: () => {
      const v = F.email.value.trim();
      if (!v) return '';
      if (!isEmail(v)) return 'Email chưa đúng dạng. VD: ten@email.com';
      if (me.ownerEmail && v.toLowerCase() === me.ownerEmail.toLowerCase()) return 'Đây là email của bạn. Nhập email của chủ mới hoặc để trống.';
      return '';
    },
    date: () => {
      const v = F.date.value;
      if (!v) return 'Chọn ngày bàn giao.';
      if (v < today) return 'Ngày bàn giao không được trước hôm nay.';
      if (v > maxDay) return 'Chọn ngày trong vòng 1 năm tới.';
      return '';
    },
    agree: () => (F.agree.checked ? '' : 'Tick ô này để xác nhận bạn đã trao đổi với chủ mới.')
  };
  const STEP_FIELDS = [['pet'], ['name', 'phone', 'email', 'date', 'agree'], []];
  const target = (k) => (k === 'pet' ? $('#tr-pets') : F[k]);
  function setErr(k, msg) {
    $(`#tr-err-${k}`).textContent = msg;
    target(k).setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function stepOk(i = current) {
    let first = null;
    STEP_FIELDS[i].forEach((k) => {
      const msg = RULES[k]();
      setErr(k, msg);
      if (msg && !first) first = k;
    });
    if (first) (first === 'pet' ? ($('#tr-pets input:checked') || $('#tr-pets input')) : F[first]).focus();
    return !first;
  }
  // A field with an error is re-checked as the user types
  form.addEventListener('input', (e) => {
    const k = e.target.name;
    if (RULES[k] && target(k).getAttribute('aria-invalid') === 'true') setErr(k, RULES[k]());
  });

  // 6c. Steps (same as the adoption application)
  function showStep(i, focus = true) {
    current = i;
    paintSteps(i, { steps, stepper: '#tr-stepper', back: '#tr-back', next: '#tr-next', submit: '#tr-submit' });
    if (i === steps.length - 1) paintSummary();
    if (focus) {
      const legend = $(':scope > legend', steps[i]);
      legend.tabIndex = -1;
      legend.focus();   // screen readers read the new step name; the page scrolls to the step
    }
  }
  const next = () => { if (stepOk()) showStep(current + 1); };
  $('#tr-next').addEventListener('click', next);
  $('#tr-back').addEventListener('click', () => showStep(current - 1));

  // 6d. "Xem trước yêu cầu" panel (right) and the review table on step 3
  const data = () => {
    const pet = accountPet(F.pet.value);
    const phone = phoneDigits(F.phone.value);
    const found = lookupPhone(phone);
    return {
      pet,
      name: F.name.value.trim(),
      phone,
      email: F.email.value.trim(),
      phoneOk: found.valid,
      hasAccount: !!found.user,
      accountName: found.user,
      date: F.date.value,
      note: F.note.value.trim()
    };
  };
  const row = (k, v) => html`<dt>${k}</dt><dd>${v}</dd>`;
  const via = (d, long) => (!d.phoneOk ? '—' : d.hasAccount
    ? `Tài khoản MyPet${long ? ' của chủ mới' : ''} (${d.accountName})`
    : `Tin nhắn mời tạo tài khoản${long ? ' MyPet' : ''}`);
  function paint() {
    const d = data();
    const lk = $('#tr-lookup');   // lookup result, shown under the field once the number is valid
    lk.hidden = !d.phoneOk;
    lk.classList.toggle('is-found', d.hasAccount);
    lk.textContent = !d.phoneOk ? '' : d.hasAccount
      ? `✓ Số này đã có tài khoản MyPet: ${d.accountName}. Yêu cầu sẽ gửi vào tài khoản này.`
      : 'Số này chưa có tài khoản MyPet. MyPet sẽ nhắn lời mời tạo tài khoản tới số này.';
    const img = $('#tr-pv-img');
    img.style.backgroundColor = d.pet ? d.pet.bg : '';
    img.innerHTML = html`${d.pet && d.pet.photo ? html`<img src="${d.pet.photo}" alt="">` : d.pet ? Array.from(d.pet.name)[0] : 'Ảnh'}`;   // photo already checked in account-pets.js
    img.classList.toggle('has-pet', !!d.pet);
    img.classList.toggle('has-photo', !!(d.pet && d.pet.photo));
    $('#tr-pv-name').textContent = d.pet ? d.pet.name : 'Chưa chọn bé';
    $('#tr-pv-info').textContent = d.pet ? `${d.pet.speciesLabel} · ${d.pet.breed}` : 'Chưa chọn bé';
    $('#tr-pv-list').innerHTML = html`${[
      row('Chủ mới', d.name || '—'),
      row('Liên hệ', isPhone(d.phone) ? prettyPhone(d.phone) : '—'),
      row('Gửi qua', via(d, false)),
      row('Bàn giao', d.date ? vnDate(d.date) : '—')
    ]}`;
  }
  function paintSummary() {
    const d = data();
    if (!d.pet) return;
    $('#tr-summary').innerHTML = html`${[
      row('Bé', html`<strong>${d.pet.name}</strong> · ${d.pet.speciesLabel} · ${d.pet.breed}`),
      row('Mã PetID', d.pet.petId),
      row('Chủ mới', d.name),
      row('Số điện thoại', prettyPhone(d.phone)),
      d.email ? row('Email', d.email) : '',
      row('Gửi qua', via(d, true)),
      row('Ngày bàn giao', vnDate(d.date)),
      d.note ? row('Ghi chú', html.join(d.note.split('\n'), html`<br>`)) : ''
    ]}`;
  }
  form.addEventListener('input', paint);
  form.addEventListener('change', (e) => {
    if (e.target.name === 'pet') setErr('pet', '');
    paint();
  });

  // 6e. Send
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (current !== steps.length - 1) { next(); return; }   // Enter on steps 1–2 means "Tiếp tục" and never skips the review step
    const bad = STEP_FIELDS.findIndex((f) => f.some((k) => RULES[k]()));
    if (bad !== -1) { showStep(bad, false); stepOk(bad); return; }   // safety net: go back to the step with an error
    const d = data();
    const req = { code: 'TR-' + Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0'), pet: d.pet.id, name: d.name, phone: d.phone,
      email: d.email, hasAccount: d.hasAccount, date: d.date, note: d.note, sentAt: new Date().toISOString() };
    if (!Transfers.send(req)) { showToast('Chưa gửi được: trình duyệt không cho lưu.'); return; }
    sent = req;

    $('#tr-done-name').textContent = d.pet.name;
    $('#tr-done-back').href = `pet-profile.html?pet=${d.pet.id}`;
    $('#tr-done-text').textContent = `Mã yêu cầu: ${sent.code}. ` +
      (d.hasAccount ? `MyPet gửi yêu cầu vào tài khoản MyPet ${d.accountName} (số ${prettyPhone(d.phone)}). ` : `Số ${prettyPhone(d.phone)} chưa có tài khoản MyPet, nên MyPet nhắn lời mời tạo tài khoản tới số này. `) +
      `Hồ sơ của ${d.pet.name} chỉ chuyển sang chủ mới khi người này xác nhận. Trước đó bạn vẫn là chủ nuôi và hủy được yêu cầu.`;
    form.hidden = true;
    $('#tr-aside').hidden = true;
    const done = $('#tr-done');
    done.hidden = false;
    done.focus();
  });

  $('#tr-copy').addEventListener('click', () => {
    if (!sent) return;
    const ok = () => showToast(`Đã sao chép mã ${sent.code}.`);
    (navigator.clipboard ? navigator.clipboard.writeText(sent.code) : Promise.reject()).then(ok).catch(() => showToast(`Mã yêu cầu: ${sent.code}`));
  });
  $('#tr-cancel').addEventListener('click', () => {
    const t = sent;
    if (!t) return;
    cancelTransfer(t, accountPet(t.pet).name).then((ok) => {
      if (!ok) return;
      $('#tr-done-title').textContent = 'Đã hủy yêu cầu chuyển';
      $('#tr-done-text').textContent = `Yêu cầu ${t.code} đã hủy. Hồ sơ của bé vẫn thuộc tài khoản của bạn.`;
      $('#tr-cancel').hidden = true;
      $('#tr-copy').hidden = true;
      $('#tr-done').focus();
    });
  });

  paint();
  showStep(0, false);
}
