/* 5. Create page (2 steps: info → health & PetID). Every
   pet gets a PetID on create; there is no "Để sau" option. */
import { html, foldText, isoDay, money, isoDayIn } from '../core/util.js';
import { VN_PROVINCES } from '../data/provinces.js';
import { PET_SPECIES, petSpecies, PetRules } from '../data/pet-rules.js';
import { PetsCreated } from '../data/account-pets.js';
import { $, $$, icon, Account, paintSteps, showToast, Cart } from '../core/layout.js';
import { shopProduct } from '../data/shop-data.js';
import { savePetRecord } from '../data/pet-tasks-data.js';
import { neuteredOptions, squareJpeg, breedPicker } from './pet-common.js';

if ($('[data-profile="add"]')) {
  const form = $('#pet-form');
  const steps = $$('.rstep', form);
  let current = 0;

  // Species cards from PET_SPECIES (the only species table: label,
  // background, breed hint, species that need a typed name). Cat by default.
  const zoomStyle = (z) => (z ? `transform:scale(${z[2]});transform-origin:${z[0]}% ${z[1]}%` : '');
  $('#sp-grid').innerHTML = html`${PET_SPECIES.map((s) => html`<label class="sp-card"><input type="radio" name="species" value="${s.id}"${s.id === 'cat' ? html` checked` : ''}>
    <span class="sp-card__pic"><span class="sp-card__dot" style="background:${s.bg}">${s.img ? html`<img src="${s.img}" alt="" loading="lazy" style="${zoomStyle(s.zoom)}" onerror="this.replaceWith(${JSON.stringify(s.dot)})">` : icon('i-paw')}</span><span class="sp-card__tick"></span></span>${s.label}</label>`)}`;
  const spOf = () => petSpecies($('input[name="species"]:checked').value);

  // The owner is the logged-in account (Account in layout.js), never asked in the form.
  // Logged out shows a login prompt (login.html?next=add-pet.html comes back here).
  // BACKEND: docs/api.md#pets (the server ties the new pet to the logged-in account)
  if (!Account.loggedIn()) {
    $('#pet-layout').hidden = true;
    $('#pet-gate').hidden = false;
  }
  // "Chủ nuôi" row and the missing-phone note (a reminder only, never a block: email
  // sign-ups have no phone). Redrawn when another tab saves mypet_owner (storage event)
  // or this tab regains focus, so adding a phone on account.html keeps the form.
  function paintOwner() {
    const me = Account.get();
    $('#owner-line').innerHTML = html`<span>Chủ nuôi: <strong>${me.ownerName || 'Chưa có tên'}</strong> · ${me.ownerPhone || 'Chưa có số điện thoại'}</span><a href="account.html">Sửa trong Tài khoản</a>`;
    $('#phone-warn').hidden = !!me.ownerPhone;
    $('#place-copy-row').hidden = !(me.ownerProvince || me.ownerWard || me.ownerStreet);
  }
  paintOwner();
  window.addEventListener('storage', (e) => { if (e.key === Account.OWNER || e.key === null) paintOwner(); });
  window.addEventListener('focus', paintOwner);

  function showStep(i) {
    current = i;
    paintSteps(i, { steps, stepper: '#stepper', back: '#btn-back', next: '#btn-next', submit: '#btn-submit' });
    window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
    paint();
  }
  // Field rules: PetRules in pet-rules.js (shared with the edit
  // dialog). Max lengths are set here, not in the HTML.
  PetRules.limit({ name: form.petName, breed: form.breed, speciesLabel: form.wildName, color: form.color,
    microchip: form.chip, marks: form.marks, health: form.allergy, placeWard: form.placeWard, placeAddress: form.placeAddress });
  // "Nơi đang nuôi": options from VN_PROVINCES + PetRules.PLACE_KINDS (pet-rules.js)
  const optionsHTML = (list) => html`${list.map((v) => html`<option>${v}</option>`)}`;
  form.placeProvince.insertAdjacentHTML('beforeend', optionsHTML(VN_PROVINCES));
  form.placeKind.insertAdjacentHTML('beforeend', optionsHTML(PetRules.PLACE_KINDS));
  form.neutered.insertAdjacentHTML('beforeend', neuteredOptions());
  // "Dùng địa chỉ chủ nuôi" copies province / ward / address from the account
  // (mypet_owner). The account province is free text ("Thành phố Hà Nội", "ha noi"…), so
  // match it against VN_PROVINCES without diacritics; no match leaves the province empty.
  $('#place-copy').addEventListener('click', () => {
    const me = Account.get();
    const typed = foldText(me.ownerProvince || '').replace(/^(thanh pho|tp\.?|tinh)\s+/, '');
    const prov = typed ? VN_PROVINCES.find((p) => foldText(p).replace(/^tp\.\s*/, '') === typed) : '';
    form.placeProvince.value = prov || '';
    form.placeWard.value = (me.ownerWard || '').slice(0, PetRules.MAX.placeWard);
    form.placeAddress.value = (me.ownerStreet || '').slice(0, PetRules.MAX.placeAddress);
    if (!form.placeKind.value) form.placeKind.value = 'Nuôi tại nhà';
    showToast(prov || !me.ownerProvince ? 'Đã điền theo địa chỉ chủ nuôi.' : 'Đã điền phường và địa chỉ. Bạn chọn lại tỉnh / thành phố.');
  });
  form.birth.min = PetRules.BIRTH_MIN;
  form.birth.max = isoDay();
  form.vacDate.max = isoDay();
  const CHECKS = [[form.weight, (v) => PetRules.msg.weight(v, false)], [form.chip, PetRules.msg.microchip], [form.birth, PetRules.msg.birth], [form.vacDate, PetRules.msg.vacDate]];
  const runChecks = () => CHECKS.forEach(([el, msg]) => el.setCustomValidity(msg(el.value)));

  function stepValid() {
    // Check every field in the step: required, format (weight, microchip, date)
    runChecks();
    const bad = $$('input, select, textarea', steps[current]).find((f) => !f.checkValidity());
    if (!bad) return true;
    const fold = bad.closest('details');
    if (fold) fold.open = true;   // invalid field inside a collapsed "Thêm thông tin": open it so the field and message show
    bad.reportValidity();
    return false;
  }
  $('#btn-next').addEventListener('click', () => {
    if (!stepValid()) return;
    showStep(current + 1);
  });
  $('#btn-back').addEventListener('click', () => showStep(current - 1));

  // Avatar: square 320 × 320 JPEG (same as on the profile page), previewed and saved with the pet
  let avatarData = '';
  let avatarTurn = 0;   // a newer pick while the previous one is still processing: keep only the last
  function setAvatar(url) {
    avatarData = url;
    $('#avatar-up').style.backgroundImage = url ? `url("${url}")` : '';
    $('#avatar-up').classList.toggle('has-img', !!url);
    paint();
  }
  $('#avatar-input').addEventListener('change', (e) => {
    const f = e.target.files[0];
    const turn = ++avatarTurn;
    if (!f) { setAvatar(''); return; }
    squareJpeg(f, 320).then((url) => { if (turn === avatarTurn) setAvatar(url); })
      .catch(() => { if (turn !== avatarTurn) return; e.target.value = ''; setAvatar(''); showToast('Không đọc được ảnh này, bạn thử ảnh khác.'); });
  });

  // QR tag price = shop product id 5 (shop-data.js, sample price). Without shop data, no price shows.
  const tagItem = shopProduct(5);
  if (tagItem) $('#tag-price').textContent = ` · ${money(tagItem.price)}`;

  // Breed list for the selected species
  const breedSpeciesChanged = breedPicker($('#breed-input'), () => $('input[name="species"]:checked').value);

  // Update the UI from the choices and the preview
  function paint() {
    const sp = spOf();
    const wild = !!sp.wild;
    $('#wild-box').hidden = !wild;
    $('#breed-field').hidden = wild;
    $('#breed-input').placeholder = sp.hint;
    breedSpeciesChanged();
    $('#btn-submit').disabled = !form.agree.checked;

    const name = form.petName.value.trim();
    $('#pv-name').textContent = name || 'Chưa đặt tên';
    const breed = wild ? '' : form.breed.value.trim();
    $('#pv-info').textContent = [sp.label, breed, form.gender.value || 'Chưa chọn giới tính'].filter(Boolean).join(' · ');
    $('#pv-img').style.backgroundColor = sp.bg;
    $('#pv-img').style.backgroundImage = avatarData ? `url("${avatarData}")` : '';
    $('#pv-img').textContent = avatarData ? '' : 'Ảnh';
    $('#pv-id').textContent = 'Mã được cấp khi tạo hồ sơ';
  }
  form.addEventListener('input', paint);
  form.addEventListener('change', paint);

  // Create: save the pet (PetsCreated in account-pets.js, so it shows on pet-profile.html and every
  // page using ACCOUNT_PETS, and can be looked up by PetID) plus shots and the first weight
  // in mypet_pet_records. If saving fails (storage full), show an error and keep the form.
  const made = [];   // pets created during this visit (listed on the done screen)
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!stepValid()) return;
    // BACKEND: docs/api.md#pets. The demo makes the pet id and PetID (MP- + 32 hex chars) itself.
    const hex = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    const sp = spOf();
    const pet = {
      id: `p-${Date.now().toString(36)}${hex.slice(0, 4).toLowerCase()}`,
      name: form.petName.value.trim(),   // required, so never empty here
      animal: sp.id,   // filter group (species) and background come from PET_SPECIES on load (pet-rules.js)
      speciesLabel: (sp.wild && form.wildName.value.trim()) || sp.label,
      breed: (!sp.wild && form.breed.value.trim()) || 'Chưa rõ',
      sex: form.gender.value || 'Chưa rõ',
      birth: form.birth.value,
      weightKg: PetRules.kg(form.weight.value) || null,   // null = no weight yet
      color: form.color.value.trim(),
      marks: form.marks.value.trim(),
      microchip: PetRules.chip(form.chip.value),
      health: form.allergy.value.trim(),
      neutered: form.neutered.value,
      placeProvince: form.placeProvince.value,
      placeWard: form.placeWard.value.trim(),
      placeAddress: form.placeAddress.value.trim(),
      placeKind: form.placeKind.value,
      petId: `MP-${hex}`,
      createdAt: new Date().toISOString()
    };
    if (avatarData) pet.photo = avatarData;
    if (!PetsCreated.add(pet)) {
      showToast(avatarData ? 'Chưa tạo được hồ sơ: bộ nhớ trình duyệt đã đầy. Thử bỏ ảnh đại diện rồi tạo lại.' : 'Chưa tạo được hồ sơ: bộ nhớ trình duyệt đã đầy.');
      return;
    }
    // "Ngày tiêm phòng gần nhất": one record without a vaccine type; the owner adds the type later on the profile
    const vaccines = form.vacDate.value ? [{ id: `v${Date.now().toString(36)}0`, name: 'Tiêm phòng (chủ nuôi khai)', date: form.vacDate.value, next: '', place: '' }] : [];
    const weights = pet.weightKg ? [{ id: `w-${Date.now().toString(36)}`, date: isoDayIn(0), kg: pet.weightKg }] : [];
    savePetRecord(pet.id, { vaccines, weights, weightHidden: [], log: [{ at: pet.createdAt, text: 'Tạo hồ sơ, cấp mã PetID' }], done: {} });
    if (form.tag.checked) Cart.add(5, 1);   // PetID QR tag (shop product id 5) into the cart

    made.push(pet);
    $('#done-name').textContent = pet.name;
    $('#done-id').textContent = pet.petId;
    $('#done-text').textContent = `Mã QR đã sẵn sàng trong hồ sơ.${form.tag.checked ? ' Thẻ đeo QR đã được thêm vào giỏ hàng Petshop.' : ''} Bạn có thể bổ sung sổ tiêm và giấy tờ bất cứ lúc nào.`;
    $('#done-view').href = `pet-profile.html?pet=${pet.id}`;   // id matches p-[a-z0-9] (PetsCreated.ok)
    $('#done-view').textContent = `Xem hồ sơ ${pet.name}`;
    $('#done-list').hidden = made.length < 2;
    $('#done-pets').innerHTML = html`${made.map((p) => html`<li><a href="pet-profile.html?pet=${p.id}">${p.name}<span>${p.speciesLabel}</span></a></li>`)}`;
    form.hidden = true;
    $('#report-aside').hidden = true;
    $('#report-done').hidden = false;
    $('#report-done h1').focus();
  });

  // Create another: clear the form, keep the species, go to step 1, focus the name field
  $('#btn-again').addEventListener('click', () => {
    const keep = $('input[name="species"]:checked').value;
    form.reset();
    $$('input[name="species"]').forEach((r) => { r.checked = r.value === keep; });
    runChecks();   // empty form: clear old messages
    avatarTurn++;
    setAvatar('');
    $('#health-card').open = true;
    $('#more-fields').open = false;
    $('#place-fields').open = false;
    form.hidden = false;
    $('#report-aside').hidden = false;
    $('#report-done').hidden = true;
    showStep(0);
    form.petName.focus();
  });
  showStep(0);
}
