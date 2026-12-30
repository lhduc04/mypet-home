/* The owner's own reminders: create, edit, delete. They show in the overview tasks (overview.js). */
import { html } from '../../core/util.js';
import { $, showToast, Account, $$ } from '../../core/layout.js';
import { ISO_MIN, careNow, ISO_DAY, careId, careStamp } from '../../data/pet-care-data.js';
import { care, pet, today, saveCare, addLog, saveRec, undoToast, putBack } from './current-pet.js';
import { refreshPanels } from './tabs.js';
import { dialogForm } from './dialogs.js';

// The demo only shows
// them on the page; real SMS / email / app alerts need the backend (per the "Nhắc lịch qua" switches).
const remDlg = $('#pp-remind');
const MF = $('#pp-remind-form').elements;
let remEditing = null;   // null = new
const REM = dialogForm($('#pp-remind-form'), 'pm', {
  at: () => {
    if (!ISO_MIN.test(MF.at.value)) return 'Chọn ngày và giờ nhắc.';
    const unchanged = remEditing && remEditing.at === MF.at.value;   // editing an overdue reminder without changing its time is still allowed
    if (!unchanged && MF.at.value < careNow()) return 'Thời gian nhắc phải sau bây giờ.';
    return '';
  },
  title: () => (MF.title.value.trim() ? '' : 'Nhập việc cần nhắc, VD: Cho uống thuốc.')
});
const CHANNEL = { remindSms: 'SMS', remindEmail: 'Email', remindApp: 'Thông báo trong app' };   // Account.remindChannels() keys
// day = 'yyyy-mm-dd' (from the care calendar): a new
// reminder starts at 9:00 that day (in one hour if today)
export function openRemind(id = null, day = '') {
  if (!remDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp tạo nhắc nhở.'); return; }
  remEditing = id ? care.reminders.find((r) => r.id === id) || null : null;
  $('#pp-remind-form').reset();
  $('#pp-remind-title').textContent = remEditing ? 'Sửa nhắc nhở' : `Tạo nhắc nhở cho ${pet.name}`;
  $('#pm-submit').textContent = remEditing ? 'Lưu thay đổi' : 'Tạo nhắc nhở';
  $('#pm-delete').hidden = !remEditing;
  const soon = new Date(Date.now() + 36e5);   // default: one hour from now, whole minutes
  MF.at.value = remEditing ? remEditing.at : (day && day > today() ? `${day}T09:00` : careNow(soon));
  MF.at.min = careNow();
  MF.title.value = remEditing ? remEditing.title : '';
  MF.note.value = remEditing ? remEditing.note : '';
  const ch = Account.remindChannels();   // one setting for every pet (Tài khoản › Cài đặt chung)
  const on = Object.keys(CHANNEL).filter((k) => ch[k]).map((k) => CHANNEL[k]);
  // The link opens a new tab, so a half-written reminder is not lost
  $('#pm-channels').innerHTML = html`${on.length
    ? html`Hiện trong Việc sắp tới, nhắc qua <strong>${on.join(', ')}</strong>.`
    : 'Bạn đang tắt mọi cách nhắc: nhắc nhở chỉ hiện trong Việc sắp tới.'} <a class="link-strong" href="account.html?section=settings#remind-channels" target="_blank" rel="noopener">Đổi cách nhắc trong Tài khoản ↗</a>`;
  REM.clear();
  remDlg.showModal();
  MF.title.focus();
}
$$('[data-remind-new]').forEach((b) => b.addEventListener('click', () => openRemind()));
// pet-profile.html?pet=…&remind=yyyy-mm-dd ("+ Nhắc nhở ngày này" on the care
// calendar) opens a new reminder for that day, then drops ?remind from the URL
export function openReminderFromUrl() {
  const askDay = new URLSearchParams(location.search).get('remind');
  if (ISO_DAY.test(askDay || '') && askDay >= today()) {
    setTimeout(() => openRemind(null, askDay));
    try { history.replaceState(null, '', `?pet=${pet.id}`); } catch (e) { /* the browser refused: the address keeps ?remind */ }
  }
}
$('#pp-remind-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!REM.ok()) return;
  const data = { at: MF.at.value, title: MF.title.value.trim(), note: MF.note.value.trim() };
  if (remEditing) Object.assign(remEditing, data, { done: remEditing.at === data.at ? remEditing.done : false });
  else care.reminders.push(Object.assign({ id: careId('r'), done: false }, data));
  saveCare();
  addLog(`${remEditing ? 'Sửa' : 'Tạo'} nhắc nhở: ${data.title} (${careStamp(data.at)})`);
  saveRec();
  remDlg.close();
  refreshPanels('p-ov', 'p-docs');
  showToast(remEditing ? 'Đã lưu nhắc nhở.' : `Đã tạo nhắc nhở lúc ${careStamp(data.at)}.`);
});
$('#pm-delete').addEventListener('click', () => {
  if (!remEditing) return;
  const r = remEditing;
  const at = care.reminders.indexOf(r);
  const repaint = () => { saveCare(); saveRec(); refreshPanels('p-ov', 'p-docs'); };
  care.reminders = care.reminders.filter((x) => x !== r);
  addLog(`Xóa nhắc nhở: ${r.title}`);
  remDlg.close();
  repaint();
  undoToast(`Đã xóa nhắc nhở "${r.title}".`, () => {
    putBack(care.reminders, r, at);
    addLog(`Khôi phục nhắc nhở: ${r.title}`);
    repaint();
    showToast(`Đã khôi phục nhắc nhở "${r.title}".`);
  });
});
