/* Diary tab. */
import { html, byIso } from '../../core/util.js';
import { $, showToast } from '../../core/layout.js';
import { careSample, careStamp, ISO_MIN, careNow, careId } from '../../data/pet-care-data.js';
import { squareJpeg } from '../pet-common.js';
import { pet, care, saveCare, addLog, saveRec, undoToast, putBack } from './current-pet.js';
import { refreshPanels, definePanel } from './tabs.js';
import { dialogForm } from './dialogs.js';

// Own posts (editable) and sample posts, newest on top.
// Photos are cropped to 520 × 520 JPEG and stored with the post.
function paintDiary() {
  $('#h-diary').textContent = `Nhật ký của ${pet.name}`;
  const own = care.diary.map((d) => Object.assign({ own: true }, d));
  const list = own.concat(careSample(pet.id).diary).sort((a, b) => byIso(b.at, a.at));
  $('#diary-list').innerHTML = list.length ? html`${list.map((d) => html`
    <li class="diary-item${d.photo ? ' has-photo' : ''}">
      ${d.photo ? html`<img class="diary-item__photo" src="${d.photo}" alt="Ảnh trong nhật ký: ${d.title}" width="520" height="520" loading="lazy">` : ''}
      <div class="diary-item__body">
        <div class="diary-item__head">
          <time datetime="${d.at}">${careStamp(d.at)}</time>
          ${d.own ? html`<button type="button" class="btn-link" data-diary-edit="${d.id}" aria-label="Sửa bài: ${d.title}">Sửa</button>` : ''}
        </div>
        <h3>${d.title}</h3>
        ${d.body ? html`<p>${d.body}</p>` : ''}
      </div>
    </li>`)}` : html`<li class="pp-empty">Chưa có bài nhật ký nào. Ghi lại khoảnh khắc đầu tiên của ${pet.name}: <button type="button" class="btn-link" data-proxy="#diary-add">+ Viết nhật ký</button></li>`;
}
const diaryDlg = $('#pp-diary');
const DF = $('#pp-diary-form').elements;
let diaryEditing = null;
let diaryPhoto = '';   // data URL of the photo picked in the dialog
const DIARY = dialogForm($('#pp-diary-form'), 'pd', {
  at: () => {
    if (!ISO_MIN.test(DF.at.value)) return 'Chọn ngày và giờ.';
    if (DF.at.value > careNow()) return 'Nhật ký ghi lại việc đã xảy ra: chọn thời gian trước bây giờ.';
    return '';
  },
  title: () => (DF.title.value.trim() ? '' : 'Nhập tiêu đề, VD: Đi dạo công viên.')
});
function showDiaryPhoto() {
  const thumb = $('#pd-thumb');
  thumb.innerHTML = diaryPhoto ? html`<img src="${diaryPhoto}" alt="">` : html`<svg class="icon" aria-hidden="true"><use href="#i-paw"/></svg>`;
  $('#pd-photo-text').textContent = diaryPhoto ? 'Đổi ảnh khác' : 'Thêm ảnh';
  $('#pd-photo-del').hidden = !diaryPhoto;
}
function openDiary(id = null) {
  if (!diaryDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp viết nhật ký.'); return; }
  diaryEditing = id ? care.diary.find((d) => d.id === id) || null : null;
  $('#pp-diary-form').reset();
  $('#pp-diary-title').textContent = diaryEditing ? 'Sửa nhật ký' : `Viết nhật ký cho ${pet.name}`;
  $('#pd-delete').hidden = !diaryEditing;
  DF.at.value = diaryEditing ? diaryEditing.at : careNow();
  DF.at.max = careNow();
  DF.title.value = diaryEditing ? diaryEditing.title : '';
  DF.body.value = diaryEditing ? diaryEditing.body : '';
  diaryPhoto = diaryEditing ? diaryEditing.photo || '' : '';
  showDiaryPhoto();
  DIARY.clear();
  diaryDlg.showModal();
  DF.title.focus();
}
DF.photo.addEventListener('change', () => {
  const f = DF.photo.files[0];
  if (!f) return;
  if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { showToast('Chọn ảnh JPG, PNG hoặc WebP.'); DF.photo.value = ''; return; }
  if (f.size > 15 * 1024 * 1024) { showToast('Ảnh lớn hơn 15 MB, bạn chọn ảnh nhỏ hơn.'); DF.photo.value = ''; return; }
  $('#pd-photo-text').textContent = 'Đang xử lý ảnh…';
  squareJpeg(f).then((url) => { diaryPhoto = url; showDiaryPhoto(); })
    .catch(() => { showToast('Không đọc được ảnh này, bạn thử ảnh khác.'); showDiaryPhoto(); })
    .finally(() => { DF.photo.value = ''; });
});
$('#pd-photo-del').addEventListener('click', () => { diaryPhoto = ''; showDiaryPhoto(); DF.photo.focus(); });
$('#diary-add').addEventListener('click', () => openDiary());
$('#diary-list').addEventListener('click', (e) => {
  const b = e.target.closest('[data-diary-edit]');
  if (b) openDiary(b.dataset.diaryEdit);
});
$('#pp-diary-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!DIARY.ok()) return;
  const data = { at: DF.at.value, title: DF.title.value.trim(), body: DF.body.value.trim(), photo: diaryPhoto };
  const before = care.diary.slice();
  if (diaryEditing) care.diary = care.diary.map((d) => (d === diaryEditing ? Object.assign({}, d, data) : d));
  else care.diary.push(Object.assign({ id: careId('d') }, data));
  if (!saveCare()) {   // usually the photo: browser storage (~5 MB) is full
    care.diary = before;
    showToast(data.photo ? 'Bộ nhớ trình duyệt đã đầy, chưa lưu được ảnh. Bạn thử bỏ ảnh hoặc xóa bớt bài cũ.' : 'Trình duyệt không cho lưu. Bạn thử xóa bớt bài cũ.');
    return;
  }
  addLog(`${diaryEditing ? 'Sửa' : 'Viết'} nhật ký: ${data.title}`);
  saveRec();
  diaryDlg.close();
  refreshPanels('p-diary', 'p-docs');
  $('#diary-add').focus();
  showToast(diaryEditing ? 'Đã lưu bài nhật ký.' : 'Đã thêm vào nhật ký.');
});
$('#pd-delete').addEventListener('click', () => {
  if (!diaryEditing) return;
  const d = diaryEditing;
  const at = care.diary.indexOf(d);
  const repaint = () => { saveCare(); saveRec(); refreshPanels('p-diary', 'p-docs'); $('#diary-add').focus(); };
  care.diary = care.diary.filter((x) => x !== d);
  addLog(`Xóa nhật ký: ${d.title}`);
  diaryDlg.close();
  repaint();
  undoToast(`Đã xóa bài "${d.title}".`, () => {
    putBack(care.diary, d, at);
    addLog(`Khôi phục nhật ký: ${d.title}`);
    repaint();
    showToast(`Đã khôi phục bài "${d.title}".`);
  });
});
definePanel('p-diary', paintDiary);
