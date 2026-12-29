/* =========================================================
   TRANG ĐẠI SỨ MYPET (ambassadors.html)
   Cần chạy sau: data.js → layout.js → ambassador-data.js
   1. Gặp các đại sứ: chip lọc theo nhóm đại sứ + Xem thêm
   2. Giấy chứng nhận: mỗi nhóm một mẫu (chip chọn nhóm), bấm vào giấy mẫu → mở hộp nổi xem cỡ lớn
   3. Form đăng ký: điền sẵn, kiểm tra, gửi
   ========================================================= */

/* ---------- 1. GẶP CÁC ĐẠI SỨ ---------- */
const PAGE_SIZE = 5;            // mỗi lần hiện thêm 5 thẻ (1 hàng trên máy tính)
let ambRole = 'all';            // nhóm đại sứ đang lọc
let ambShown = PAGE_SIZE;       // số thẻ đang hiện

const ambChips = $('#amb-chips');
const ambList = $('#amb-list');
const ambMore = $('#amb-more');
const roleLabel = (id) => (AMB_ROLES.find((r) => r.id === id) || {}).label || '';

ambChips.innerHTML = [{ id: 'all', label: 'Tất cả' }, ...AMB_ROLES]
  .map((r) => `<button type="button" class="chip" data-role="${r.id}" aria-pressed="${r.id === ambRole}">${esc(r.label)}</button>`)
  .join('');

// Số liệu đầu trang: đếm từ AMBASSADORS (tỉnh gộp "Thành phố Hà Nội" với "Hà Nội", "TP. Hồ Chí Minh"…)
const provinceKey = (s) => String(s || '').replace(/^(Thành phố|Tỉnh|TP\.)\s*/i, '').trim();
$('#amb-n').textContent = AMBASSADORS.length;
$('#amb-prov').textContent = new Set(AMBASSADORS.map((a) => provinceKey(a.area)).filter(Boolean)).size;

// Facebook từ dữ liệu nguồn: chỉ nhận link https://www.facebook.com/… (giá trị vào thuộc tính href)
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
  ambMore.hidden = ambShown >= list.length;   // hết thẻ thì ẩn nút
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
// Đọc thêm / Thu gọn tiểu sử (mặc định cắt 3 dòng)
ambList.addEventListener('click', (e) => {
  const btn = e.target.closest('.amb-card__more');
  if (!btn) return;
  const open = btn.getAttribute('aria-expanded') !== 'true';
  btn.setAttribute('aria-expanded', String(open));
  btn.textContent = open ? 'Thu gọn' : 'Đọc thêm';
  document.getElementById(btn.getAttribute('aria-controls')).classList.toggle('is-open', open);
});
renderAmbassadors();

/* ---------- 2. GIẤY CHỨNG NHẬN: MẪU THEO NHÓM + XEM CỠ LỚN ---------- */
const certDialog = $('#cert-dialog');
const certSample = $('#cert-sample');
const certTabs = $('#cert-tabs');
const CERT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
let certRole = AMB_ROLES[0].id;   // nhóm đang xem trên tờ giấy mẫu

certTabs.innerHTML = AMB_ROLES
  .map((r) => `<button type="button" class="chip" data-cert-role="${r.id}" aria-pressed="${r.id === certRole}">${esc(r.cert.short)}</button>`)
  .join('');

// Điền nội dung của nhóm vào 1 tờ giấy (.cert). Chữ đi qua textContent; emblem là hằng trong ambassador-data.js.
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
  $$('.cert').forEach((el) => fillCert(el, r));   // tờ mẫu + bản trong hộp nổi (nếu đang có)
}
certTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-cert-role]');
  if (btn) setCert(btn.dataset.certRole);
});
// Lọc đại sứ theo 1 nhóm thì tờ giấy mẫu cũng đổi sang nhóm đó
ambChips.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-role]');
  if (btn && btn.dataset.role !== 'all') setCert(btn.dataset.role);
});
setCert(certRole);

function openCert() {
  if (!certDialog.showModal) { showToast('Trình duyệt chưa hỗ trợ xem cỡ lớn.'); return; }
  // Mỗi lần mở: chép lại tờ giấy mẫu (đang ở nhóm nào thì hộp hiện đúng nhóm đó)
  const copy = certSample.cloneNode(true);
  // Bản trong hộp chỉ để xem: bỏ id (không được trùng), bỏ vai trò "nút bấm", bỏ con trỏ kính lúp và bóng đổ
  ['id', 'role', 'tabindex', 'aria-label'].forEach((attr) => copy.removeAttribute(attr));
  copy.classList.remove('amb-cert__sample');
  $('#cert-dialog-body').replaceChildren(copy);
  certDialog.showModal();                        // mở dạng modal: nền tối, phím Esc tự đóng
}certSample.addEventListener('click', openCert);
// Giấy mẫu là thẻ div đóng vai nút (role="button") → tự xử lý phím Enter / Space cho người dùng bàn phím
certSample.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCert(); }
});
// Bấm ra nền tối bên ngoài thì đóng (bấm vào nền thì e.target chính là thẻ <dialog>)
certDialog.addEventListener('click', (e) => { if (e.target === certDialog) certDialog.close(); });

/* ---------- 3. FORM ĐĂNG KÝ ---------- */
const ambForm = $('#amb-form');
const fields = ambForm.elements;

// "Nhóm đại sứ": thẻ chọn tạo từ AMB_ROLES (sửa nhóm 1 chỗ, chip lọc, nhãn thẻ đại sứ và form cùng đổi)
$('#f-role').innerHTML = AMB_ROLES
  .map((r) => `<label class="amb-group"><input type="radio" name="role" value="${r.id}" required><span><strong>${esc(r.label)}</strong><em>${esc(r.desc)}</em></span></label>`)
  .join('');
// Nhóm có askJob (Đại sứ chuyên môn) → hiện + bắt buộc ô "Nghề nghiệp / chuyên môn"
function syncJob() {
  const role = AMB_ROLES.find((r) => r.id === ($('input[name="role"]:checked', ambForm) || {}).value);
  const ask = !!(role && role.askJob);
  $('#f-job').hidden = !ask;
  fields.job.required = ask;
}
$('#f-role').addEventListener('change', syncJob);

// Điền sẵn từ thông tin người nuôi (Account trong layout.js, sửa ở Tài khoản › Thông tin cá nhân)
const PREFILL = { fullName: 'ownerName', phone: 'ownerPhone', email: 'ownerEmail', province: 'ownerProvince' };
const owner = Account.get();
Object.entries(PREFILL).forEach(([field, key]) => { if (owner[key]) fields[field].value = owner[key]; });

// Ảnh chân dung: chọn xong thì hiện ảnh xem trước trong ô tròn (cách làm giống ô ảnh ở add-pet.html)
const photoUp = $('#amb-photo-up');
let photoUrl = '';
fields.photo.addEventListener('change', () => {
  const file = fields.photo.files[0];
  const isImage = !!file && file.type.startsWith('image/');
  // accept="image/*" chỉ lọc trong hộp chọn file, người dùng vẫn chọn được file khác → kiểm tra lại
  fields.photo.setCustomValidity(file && !isImage ? 'Vui lòng chọn file ảnh (JPG, PNG…).' : '');
  if (photoUrl) URL.revokeObjectURL(photoUrl);          // bỏ ảnh xem trước cũ khỏi bộ nhớ
  photoUrl = isImage ? URL.createObjectURL(file) : '';  // tạo đường dẫn tạm tới ảnh trên máy
  photoUp.style.backgroundImage = photoUrl ? `url("${photoUrl}")` : '';
  photoUp.classList.toggle('has-img', !!photoUrl);
});

ambForm.addEventListener('submit', (e) => {
  e.preventDefault();
  // Tìm ô sai đầu tiên (theo thứ tự trên form) rồi hiện thông báo của trình duyệt ngay tại ô đó
  const bad = $$('input, textarea', ambForm).find((f) => !f.checkValidity());
  if (bad) { bad.reportValidity(); return; }

  // Bản thật: gửi dữ liệu lên API backend tại đây
  $('#amb-done-phone').textContent = fields.phone.value.trim();
  ambForm.hidden = true;
  const done = $('#amb-done');
  done.hidden = false;
  $('h3', done).focus();
});
