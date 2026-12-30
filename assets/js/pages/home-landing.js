/* Guest home page (index.html, logged out): fills the sample record book and PetID card in #home-landing,
   and the clinic count in #home-more. home.js decides who sees the landing.
   The sample is LANDING_PET (data.js), the landing's own pet: never one of the account's pets and never the
   owner's records, so every demo browser shows the same book. The PetID lookup knows it, so the QR works. */
import { html, isoDayIn, shortPetId, makeQr, qrSvg } from '../core/util.js';
import { CLINICS, LANDING_PET } from '../data/data.js';
import { $, Account, petPic } from '../core/layout.js';
import { dmy } from '../data/pet-tasks-data.js';

(() => {
  $('#more-vets-count').textContent = String(CLINICS.length);
  if (Account.loggedIn()) return;
  const pet = LANDING_PET;
  const kg = (n) => String(n).replace('.', ',');
  $('#landing-label').textContent = `Ví dụ: hồ sơ của ${pet.name}`;

  const book = pet.book;
  const t = book.task;
  const when = t && (t.dueIn === 0 ? 'hôm nay' : `còn ${t.dueIn} ngày`);
  const w = book.weights;
  const lo = Math.min(...w), hi = Math.max(...w);
  const pts = w.map((v, i) => `${4 + (i * 132) / Math.max(w.length - 1, 1)},${40 - ((v - lo) / (hi - lo || 1)) * 36}`).join(' ');
  $('#landing-book').innerHTML = html`
    <div class="landing-book__who">
      ${petPic(pet, 'landing-book__photo')}
      <div><h2 class="landing-book__title" id="landing-book-title">Sổ của ${pet.name}</h2>
        <p class="landing-book__meta">${[pet.breed, pet.sex, pet.age].filter(Boolean).join(' · ')}</p></div>
    </div>
    ${t && html`<div class="landing-book__due">
      <svg class="icon" aria-hidden="true"><use href="#i-bell"/></svg>
      <span><b>${t.title}</b><span class="landing-book__when"><span>Hạn ${dmy(isoDayIn(t.dueIn)).slice(0, 5)} · ${when}</span>
        ${t.href && html`<a class="landing-book__act" href="${t.href}">${t.action} →</a>`}</span></span>
    </div>`}
    <ul class="landing-book__shots">${book.shots.map((v) => html`
      <li><span>${v.name}</span><span class="landing-book__date">${dmy(v.date)}${v.verified && html`<small>✓ thú y xác nhận</small>`}</span></li>`)}
    </ul>
    ${w.length > 0 && html`<div class="landing-book__weight">
      <div><small>Cân nặng · ${w.length} tháng</small><strong>${kg(w[w.length - 1])} kg</strong></div>
      <svg viewBox="0 0 140 44" role="img" aria-label="Cân nặng tăng từ ${kg(w[0])} kg lên ${kg(w[w.length - 1])} kg trong ${w.length} tháng"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </div>`}`;

  const url = new URL(`petid-lookup.html?code=${encodeURIComponent(pet.petId)}`, location.href).href;
  const card = $('#landing-card');
  card.dataset.url = url;
  card.innerHTML = html`
    <div class="landing-card__top"><span class="landing-card__brand">PetID</span><span class="landing-card__tag">MyPet</span></div>
    <div class="landing-card__qr" id="landing-qr" hidden></div>
    <div class="landing-card__who">${petPic(pet, 'landing-book__photo')}<div>
      <p class="landing-card__name">${pet.name}</p>
      <p class="landing-card__sub">${[pet.speciesLabel, pet.breed].filter(Boolean).join(' · ')}</p>
      <p class="landing-card__code" title="${pet.petId}">${shortPetId(pet.petId)}</p></div></div>
    <p class="landing-card__foot">Nhặt được bé? Quét mã để liên lạc với chủ.</p>`;
  // The QR library loads async (index.html #qr-lib) so a slow CDN never holds up the page; the QR comes when it does.
  // Blocked or failed: the card stays without a QR.
  const drawQr = () => {
    const q = makeQr(url);
    if (!q) return;
    const box = $('#landing-qr');
    box.innerHTML = html`${qrSvg(q, `Mã QR tra cứu PetID của ${pet.name}`)}`;
    box.hidden = false;
  };
  if (typeof qrcode === 'function') drawQr();
  else $('#qr-lib')?.addEventListener('load', drawQr, { once: true });
})();
