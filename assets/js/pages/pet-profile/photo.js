/* "Ảnh của bé" dialog. */
import { html, readObj } from '../../core/util.js';
import { PET_STOCK, petPhotoOk } from '../../data/pet-rules.js';
import { PET_EDITS_KEY, applyPetEdit } from '../../data/account-pets.js';
import { $, petPic, $$, showToast } from '../../core/layout.js';
import { squareJpeg, savePetEdit } from '../pet-common.js';
import { pet, addLog, saveRec } from './current-pet.js';
import { paintRail, paintPet } from './switcher.js';

// Opened from the header photo: upload or pick a built-in image (same
// species first); "Bỏ ảnh" goes back to the colour box. Saved in mypet_pet_edits[id].photo;
// account-pets.js re-checks it on read (petPhotoOk), so every page drawing with petPic() sees it.
const picDlg = $('#pp-pic');
let picDraft = '';
function paintPicDraft() {
  // No id passed, so petPic does not fall back to the saved photo while the draft is "no photo"
  $('#pic-preview').innerHTML = petPic({ name: pet.name, bg: pet.bg, photo: picDraft }, 'pic-now__img');
  $('#pic-clear').hidden = !picDraft;
  $('#pic-up-text').textContent = picDraft ? 'Tải ảnh khác' : 'Tải ảnh lên';
  $$('#pic-grid input').forEach((i) => { i.checked = PET_STOCK.some((s) => s.id === i.value && s.src === picDraft); });
}
$('#pp-photo').addEventListener('click', () => {
  if (!picDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp đổi ảnh.'); return; }
  picDraft = pet.photo || '';
  $('#pp-pic-title').textContent = `Ảnh của ${pet.name}`;
  const stock = PET_STOCK.slice().sort((a, b) => (b.species === pet.species) - (a.species === pet.species));
  $('#pic-grid').innerHTML = html`${stock.map((s) => html`
    <label class="pic-opt" title="${s.label}"><input type="radio" name="stock" value="${s.id}" class="visually-hidden"><img src="${s.src}" alt="${s.label}" width="320" height="320" loading="lazy"></label>`)}`;
  paintPicDraft();
  picDlg.showModal();
  $('#pic-file').focus();
});
picDlg.addEventListener('click', (e) => { if (e.target === picDlg || e.target.closest('[data-close]')) picDlg.close(); });
$('#pic-grid').addEventListener('change', (e) => {
  const s = PET_STOCK.find((x) => x.id === e.target.value);
  if (s) { picDraft = s.src; paintPicDraft(); }
});
$('#pic-file').addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (!f) return;
  if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { showToast('Chọn ảnh JPG, PNG hoặc WebP.'); e.target.value = ''; return; }
  if (f.size > 15 * 1024 * 1024) { showToast('Ảnh lớn hơn 15 MB, bạn chọn ảnh nhỏ hơn.'); e.target.value = ''; return; }
  $('#pic-up-text').textContent = 'Đang xử lý ảnh…';
  squareJpeg(f, 320).then((url) => { picDraft = url; paintPicDraft(); })
    .catch(() => { showToast('Không đọc được ảnh này, bạn thử ảnh khác.'); paintPicDraft(); })
    .finally(() => { e.target.value = ''; });
});
$('#pic-clear').addEventListener('click', () => { picDraft = ''; paintPicDraft(); $('#pic-file').focus(); });
$('#pp-pic-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (picDraft === (pet.photo || '')) { picDlg.close(); $('#pp-photo').focus(); showToast('Chưa có thay đổi nào.'); return; }
  if (picDraft && !petPhotoOk(picDraft)) { showToast('Ảnh này quá lớn, bạn thử ảnh khác.'); return; }
  savePetEdit(pet.id, { photo: picDraft });
  if ((readObj(PET_EDITS_KEY)[pet.id] || {}).photo !== picDraft) { showToast('Bộ nhớ trình duyệt đã đầy, chưa lưu được ảnh.'); return; }
  applyPetEdit(pet, { photo: picDraft });
  addLog(picDraft ? 'Đổi ảnh đại diện' : 'Bỏ ảnh đại diện');
  saveRec();
  picDlg.close();
  paintRail();
  paintPet();
  $('#pp-photo').focus();
  showToast(picDraft ? `Đã đổi ảnh của ${pet.name}.` : `Đã bỏ ảnh của ${pet.name}.`);
});
