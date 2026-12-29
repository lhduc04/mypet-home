/* Ambassadors page (ambassadors.html). Loads after data.js, layout.js, ambassador-data.js.
   1 Ambassador list: group filter chips and "Xem thêm" · 2 Certificate: one style per group, click to open it large · 3 Sign-up form */

/* 1. Ambassador list */
const PAGE_SIZE = 5;            // 5 more cards per click (one desktop row)
let ambRole = 'all';
let ambShown = PAGE_SIZE;

const ambChips = $('#amb-chips');
const ambList = $('#amb-list');
const ambMore = $('#amb-more');
const roleLabel = (id) => (AMB_ROLES.find((r) => r.id === id) || {}).label || '';

ambChips.innerHTML = [{ id: 'all', label: 'Tất cả' }, ...AMB_ROLES]
  .map((r) => `<button type="button" class="chip" data-role="${r.id}" aria-pressed="${r.id === ambRole}">${esc(r.label)}</button>`)
  .join('');

// Header stats counted from AMBASSADORS ("Thành phố Hà Nội" and "Hà Nội" count as one province)
const provinceKey = (s) => String(s || '').replace(/^(Thành phố|Tỉnh|TP\.)\s*/i, '').trim();
$('#amb-n').textContent = AMBASSADORS.length;
$('#amb-prov').textContent = new Set(AMBASSADORS.map((a) => provinceKey(a.area)).filter(Boolean)).size;

// Only https://www.facebook.com/… links pass, since the value goes into href
const fbUrl = (u) => (/^https:\/\/(www\.)?facebook\.com\//.test(u || '') ? u : '');

function ambCard(a) {
  const fb = fbUrl(a.facebook);
  return `
    <article class="card amb-card">
      <div class="card__img"><img src="${esc(a.photo)}" alt="Ảnh chân dung ${esc(a.name)}" loading="lazy" onerror="this.remove()"></div>
      <div class="card__body">
        <span class="badge badge--green amb-card__role">${esc(roleLabel(a.role))}</span>
        <h3 class="card__title">${esc(a.name)}</h3>
        <p class="amb-card__headline">${esc(a.headline)}</p>
        <div class="card__meta amb-card__area">${icon('i-pin', 'icon icon--xs')} ${esc(a.area)}</div>
        <p class="amb-card__bio" id="amb-bio-${esc(a.id)}">${esc(a.bio)}</p>
        <div class="amb-card__foot">
          <button type="button" class="amb-card__more" aria-expanded="false" aria-controls="amb-bio-${esc(a.id)}">Đọc thêm</button>
          ${fb ? `<a class="amb-card__fb" href="${esc(fb)}" target="_blank" rel="noopener">Facebook ↗</a>` : ''}
        </div>
      </div>
    </article>`;
}

function renderAmbassadors() {
  const list = ambRole === 'all' ? AMBASSADORS : AMBASSADORS.filter((a) => a.role === ambRole);
  ambList.innerHTML = list.length
    ? list.slice(0, ambShown).map(ambCard).join('')
    : `<div class="empty-state"><strong>Chưa có đại sứ ở nhóm này</strong><a class="link-strong" href="#dang-ky">Đăng ký làm đại sứ →</a></div>`;
  ambMore.hidden = ambShown >= list.length;
}

ambChips.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-role]');
  if (!btn) return;
  ambRole = btn.dataset.role;
  ambShown = PAGE_SIZE;
  $$('[data-role]', ambChips).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  renderAmbassadors();
});
ambMore.addEventListener('click', () => { ambShown += PAGE_SIZE; renderAmbassadors(); });
// Expand / collapse the bio (3 lines by default)
ambList.addEventListener('click', (e) => {
  const btn = e.target.closest('.amb-card__more');
  if (!btn) return;
  const open = btn.getAttribute('aria-expanded') !== 'true';
  btn.setAttribute('aria-expanded', String(open));
  btn.textContent = open ? 'Thu gọn' : 'Đọc thêm';
  document.getElementById(btn.getAttribute('aria-controls')).classList.toggle('is-open', open);
});
renderAmbassadors();

/* 2. Certificate: one style per group, large view */
const certDialog = $('#cert-dialog');
const certSample = $('#cert-sample');
const certTabs = $('#cert-tabs');
const CERT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
let certRole = AMB_ROLES[0].id;   // group shown on the sample certificate

certTabs.innerHTML = AMB_ROLES
  .map((r) => `<button type="button" class="chip" data-cert-role="${r.id}" aria-pressed="${r.id === certRole}">${esc(r.cert.short)}</button>`)
  .join('');

// Fills one .cert with a group's content. Text goes through
// textContent; the emblem is a constant in ambassador-data.js.
function fillCert(el, r) {
  const c = r.cert;
  el.dataset.cert = r.id;
  const put = (sel, text) => { const n = $(sel, el); if (n) n.textContent = text; };
  put('.cert__code', c.code);
  put('.cert__short', c.short);
  put('.cert__group-name', c.title);
  put('.cert__tag-name', c.tag);
  put('.cert__desc', c.desc);
  put('.cert__seal-name', c.seal);
  $('.cert__emblem', el).innerHTML = CERT_SVG + c.emblem + '</svg>';
  el.setAttribute('aria-label', `Mẫu giấy chứng nhận ${c.title}, danh hiệu “${c.tag}”, số hiệu ${c.code}: MyPet chứng nhận ông/bà (để trống), khu vực (để trống) ${c.desc}`);
}

function setCert(id) {
  const r = AMB_ROLES.find((x) => x.id === id);
  if (!r) return;
  certRole = id;
  $$('[data-cert-role]', certTabs).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.certRole === id)));
  $$('.cert').forEach((el) => fillCert(el, r));   // the sample and the dialog copy, if open
}
certTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-cert-role]');
  if (btn) setCert(btn.dataset.certRole);
});
// Filtering by a group switches the sample certificate too
ambChips.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-role]');
  if (btn && btn.dataset.role !== 'all') setCert(btn.dataset.role);
});
setCert(certRole);

function openCert() {
  if (!certDialog.showModal) { showToast('Trình duyệt chưa hỗ trợ xem cỡ lớn.'); return; }
  // Re-clone the sample on each open so the dialog shows the current group
  const copy = certSample.cloneNode(true);
  // The copy is view-only: drop the id (must stay unique), the button role, the zoom cursor and the shadow
  ['id', 'role', 'tabindex', 'aria-label'].forEach((attr) => copy.removeAttribute(attr));
  copy.classList.remove('amb-cert__sample');
  $('#cert-dialog-body').replaceChildren(copy);
  certDialog.showModal();
}certSample.addEventListener('click', openCert);
// The sample is a div with role="button", so it handles Enter / Space itself
certSample.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCert(); }
});
// Click on the backdrop closes it (e.target is the <dialog> itself)
certDialog.addEventListener('click', (e) => { if (e.target === certDialog) certDialog.close(); });

/* 3. Sign-up form */
const ambForm = $('#amb-form');
const fields = ambForm.elements;

// Group cards built from AMB_ROLES, so the chips, card labels and form share one list
$('#f-role').innerHTML = AMB_ROLES
  .map((r) => `<label class="amb-group"><input type="radio" name="role" value="${r.id}" required><span><strong>${esc(r.label)}</strong><em>${esc(r.desc)}</em></span></label>`)
  .join('');
// Groups with askJob show the required job field
function syncJob() {
  const role = AMB_ROLES.find((r) => r.id === ($('input[name="role"]:checked', ambForm) || {}).value);
  const ask = !!(role && role.askJob);
  $('#f-job').hidden = !ask;
  fields.job.required = ask;
}
$('#f-role').addEventListener('change', syncJob);

// Prefill from the owner info (Account in layout.js)
const PREFILL = { fullName: 'ownerName', phone: 'ownerPhone', email: 'ownerEmail', province: 'ownerProvince' };
const owner = Account.get();
Object.entries(PREFILL).forEach(([field, key]) => { if (owner[key]) fields[field].value = owner[key]; });

// Portrait: preview in the round box after picking (same as add-pet.html)
const photoUp = $('#amb-photo-up');
let photoUrl = '';
fields.photo.addEventListener('change', () => {
  const file = fields.photo.files[0];
  const isImage = !!file && file.type.startsWith('image/');
  // accept="image/*" only filters the picker, so check the file type again
  fields.photo.setCustomValidity(file && !isImage ? 'Vui lòng chọn file ảnh (JPG, PNG…).' : '');
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = isImage ? URL.createObjectURL(file) : '';
  photoUp.style.backgroundImage = photoUrl ? `url("${photoUrl}")` : '';
  photoUp.classList.toggle('has-img', !!photoUrl);
});

ambForm.addEventListener('submit', (e) => {
  e.preventDefault();
  // Show the browser message on the first invalid field, in form order
  const bad = $$('input, textarea', ambForm).find((f) => !f.checkValidity());
  if (bad) { bad.reportValidity(); return; }

  // BACKEND: send the form to the API here
  $('#amb-done-phone').textContent = fields.phone.value.trim();
  ambForm.hidden = true;
  const done = $('#amb-done');
  done.hidden = false;
  $('h3', done).focus();
});
