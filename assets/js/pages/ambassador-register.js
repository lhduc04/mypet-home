/* Ambassador sign-up (ambassador-register.html). Loads after data.js, layout.js, ambassador-data.js (AMB_ROLES). */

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
  $('h2', done).focus();
});
