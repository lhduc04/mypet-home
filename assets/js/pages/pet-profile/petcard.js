/* PetID card dialog. */
import { html, makeQr, qrSvg } from '../../core/util.js';
import { $, showToast, petPic } from '../../core/layout.js';
import { pet, vnDate, copyText } from './current-pet.js';

// Front = public info, back = QR holding the bare PetID (docs/api.md "PetID QR"). The QR
// is drawn in the browser with qrcode-generator (assets/vendor); if the library fails, the back shows
// only the code text. The QR is always dark on white (dark mode too) so scanners read it.
const cardDlg = $('#pp-petcard');
const lookupUrl = () => new URL(`petid-lookup.html?code=${encodeURIComponent(pet.petId)}`, location.href).href;
// makeQr / qrSvg: util.js (shared with the home page)
function setFlip(back) {
  $('#petcard').classList.toggle('is-flipped', back);
  $('#petcard-front').inert = back;
  $('#petcard-back').inert = !back;
  $('#petcard-front').setAttribute('aria-hidden', String(back));
  $('#petcard-back').setAttribute('aria-hidden', String(!back));
  const btn = $('#petcard-flip');
  btn.setAttribute('aria-pressed', String(back));
  btn.textContent = back ? 'Mặt trước' : 'Mặt sau';
}
function openCard() {
  if (!cardDlg.showModal) { showToast('Trình duyệt chưa hỗ trợ hộp xem thẻ.'); return; }
  const born = pet.birth ? vnDate(pet.birth) : pet.ageMonths == null ? 'Chưa rõ' : `${pet.age} (ước tính)`;
  $('#pp-petcard-title').textContent = `Thẻ PetID · ${pet.name}`;
  $('#petcard-front').innerHTML = html`
    <div class="petcard__top"><span class="petcard__brand"><svg class="icon icon--sm" aria-hidden="true"><use href="#i-paw"/></svg>MyPet</span><span class="petcard__kind">Thẻ định danh</span></div>
    <div class="petcard__main">
      ${petPic(pet, 'petcard__photo')}
      <div class="petcard__info">
        <strong class="petcard__name">${pet.name}</strong>
        <dl>
          <div><dt>Giới tính</dt><dd>${pet.sex}</dd></div>
          <div><dt>Ngày sinh</dt><dd>${born}</dd></div>
          <div class="petcard__wide"><dt>Giống / loài</dt><dd>${pet.breed} · ${pet.speciesLabel}</dd></div>
        </dl>
      </div>
    </div>
    <div class="petcard__foot"><span><span class="petcard__label">Mã PetID</span><code>${pet.petId}</code></span><span class="petcard__status">✓ Đã kích hoạt</span></div>`;
  paintCardBack();
  setFlip(false);
  cardDlg.showModal();
  $('#petcard-flip').focus();
}
function paintCardBack() {
  const q = makeQr(pet.petId);
  $('#petcard-back').innerHTML = html`
    <div class="petcard__qr">${q ? qrSvg(q, `Mã QR tra cứu PetID của ${pet.name}`) : html`<span class="petcard__noqr">Không tải được thư viện tạo mã QR. Kiểm tra kết nối mạng rồi mở lại.</span>`}</div>
    <div class="petcard__scan">
      <strong>Quét để xem thông tin của ${pet.name}</strong>
      <span>Người nhặt được bé mở trang Tra cứu PetID của MyPet để quét mã này, hoặc nhập mã bên dưới.</span>
      <span class="petcard__label">Mã PetID</span><code>${pet.petId}</code>
    </div>`;
  $('#petcard-png').disabled = !q;
}
// The library loads async (#qr-lib): a card opened before it arrives gets its QR then
$('#qr-lib').addEventListener('load', () => { if (cardDlg.open) paintCardBack(); });
$('#pp-card-open').addEventListener('click', openCard);
$('[data-card-open]').addEventListener('click', openCard);
// pet-profile.html?pet=…&card=1 ("Thẻ PetID" on the home pet cards) opens the card, then drops ?card from the URL
export function openCardFromUrl() {
  if (new URLSearchParams(location.search).get('card') !== '1') return;
  setTimeout(openCard);
  try { history.replaceState(null, '', `?pet=${pet.id}`); } catch (e) { /* the browser refused: the address keeps ?card */ }
}
$('#petcard-flip').addEventListener('click', () => setFlip(!$('#petcard').classList.contains('is-flipped')));
$('#petcard-link').addEventListener('click', () => copyText(lookupUrl(), 'Đã sao chép link tra cứu PetID.'));
$('#petcard-png').addEventListener('click', () => {
  const q = makeQr(pet.petId);
  if (!q) return;
  const n = q.getModuleCount();
  const cell = 12;
  const c = document.createElement('canvas');
  const size = (n + 8) * cell;
  c.width = size;
  c.height = size + 76;   // two lines of text under the QR's own white margin
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#0E2E5C';
  for (let r = 0; r < n; r += 1) for (let k = 0; k < n; k += 1) if (q.isDark(r, k)) g.fillRect((k + 4) * cell, (r + 4) * cell, cell, cell);
  // The QR holds only the code, so the printed tag says where to look it up
  g.textAlign = 'center';
  g.font = '700 24px Inter, sans-serif';
  g.fillText('Tra cứu tại mypet.com.vn', size / 2, size + 14, size - 32);
  g.font = '600 18px monospace';
  g.fillText(pet.petId, size / 2, size + 46, size - 32);
  const a = document.createElement('a');
  a.download = `PetID-${pet.name}.png`;
  a.href = c.toDataURL('image/png');
  a.click();
  showToast('Đã tải mã QR. In ra và gắn lên vòng cổ của bé.');
});
