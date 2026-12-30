/* Profile page (pet-profile.html?pet=…). Needs login: every way in (header button, breadcrumbs, old
   my-pets.html links, a typed URL) goes to login.html, which comes back here with the same ?pet=….
   The page's parts are in pet-profile/: importing one connects its buttons and dialogs, and nothing is
   drawn before selectPet() below. Imports go one way: current-pet → tabs, dialogs → header → switcher,
   weight → the tabs and dialogs. */
import { Account, $, loginUrl, showToast } from '../core/layout.js';
import { rememberPet, pet } from './pet-profile/current-pet.js';
import './pet-profile/tabs.js';
import './pet-profile/dialogs.js';
import { setMenu } from './pet-profile/header.js';
import { paintRail, selectPet } from './pet-profile/switcher.js';
import './pet-profile/weight.js';
import './pet-profile/health.js';
import './pet-profile/cost.js';
import { openReminderFromUrl } from './pet-profile/reminders.js';
import './pet-profile/overview.js';
import './pet-profile/documents.js';
import './pet-profile/edit.js';
import './pet-profile/photo.js';
import './pet-profile/diary.js';
import { openCardFromUrl } from './pet-profile/petcard.js';

if (!Account.loggedIn()) {
  $('main').hidden = true;   // nothing of the sample pets shows while the browser leaves
  location.replace(loginUrl(`pet-profile.html${location.search}`));
} else {
  rememberPet(pet.id);
  openReminderFromUrl();
  openCardFromUrl();
  paintRail();
  selectPet(pet.id);
}

$('#pp-delete').addEventListener('click', () => {
  setMenu(false);
  import('./pet-profile/delete.js').then((m) => m.askDelete(),
    () => showToast('Chưa mở được phần xóa hồ sơ. Bạn kiểm tra mạng rồi thử lại.'));
});
