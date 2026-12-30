/* Guest home page (index.html, logged out): fills the sample record book and PetID card in #home-landing,
   and the clinic count in #home-more. home.js decides who sees the landing.
   The book is the pristine sample (PET_SAMPLE, TODOS in pet-tasks-data.js): it never reads the owner's records
   (mypet_pet_records), so the demo shows the same book every time. The pet itself (name, photo, PetID) comes from
   ACCOUNT_PETS, so the card matches what a scan of its QR shows. */

// First pet with a PetID (same pet as "Xem trang người nhặt thấy" on the logged-in page), with its sample book.
// book: null when the pet has no sample (a pet the user created). Result null: no pet with a PetID at all.
function landingSample() {
  const pet = ACCOUNT_PETS.find((x) => x.petId);
  if (!pet) return null;
  const sample = PET_SAMPLE[pet.id];
  if (!sample) return { pet, book: null };
  const open = TODOS.filter((t) => t.pet === pet.id && typeof t.dueIn === 'number' && t.done !== true)
    .sort((a, b) => a.dueIn - b.dueIn);
  const t = open[0];
  return {
    pet,
    book: {
      shots: sample.vaccines.slice(0, 3).map((v) => ({ name: v.name, date: v.date, verified: !!v.verified })),
      task: t ? { title: t.title, dueIn: t.dueIn, action: t.action, href: t.href || '' } : null,
      weights: sample.weights.slice()
    }
  };
}

(() => {
  $('#more-vets-count').textContent = String(CLINICS.length);
  if (Account.loggedIn()) return;
  const s = landingSample();
  if (!s) { $('#landing-stage').hidden = true; return; }
  const { pet, book } = s;
  const kg = (n) => String(n).replace('.', ',');
  $('#landing-label').textContent = `Ví dụ: hồ sơ của ${pet.name}`;

  if (!book) $('#landing-book').hidden = true;
  else {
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
        <span><b>${t.title}</b>Hạn ${dmy(isoDayIn(t.dueIn)).slice(0, 5)} · ${when}</span>
        ${t.href && html`<a class="btn btn--primary" href="${t.href}">${t.action}</a>`}
      </div>`}
      <ul class="landing-book__shots">${book.shots.map((v) => html`
        <li><span>${v.name}</span><span class="${v.verified ? 'is-ok' : ''}">${dmy(v.date)}${v.verified && ' · thú y xác nhận'}</span></li>`)}
      </ul>
      ${w.length > 0 && html`<div class="landing-book__weight">
        <div><small>Cân nặng · ${w.length} tháng</small><strong>${kg(w[w.length - 1])} kg</strong></div>
        <svg viewBox="0 0 140 44" role="img" aria-label="Cân nặng tăng từ ${kg(w[0])} kg lên ${kg(w[w.length - 1])} kg trong ${w.length} tháng"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>`}`;
  }

  const url = new URL(`petid-lookup.html?code=${encodeURIComponent(pet.petId)}`, location.href).href;
  const q = makeQr(url);
  const card = $('#landing-card');
  card.dataset.url = url;
  card.innerHTML = html`
    <div class="landing-card__top"><span class="landing-card__brand">PetID</span><span class="landing-card__tag">MyPet</span></div>
    <div class="landing-card__qr" id="landing-qr">${q && qrSvg(q, `Mã QR tra cứu PetID của ${pet.name}`)}</div>
    <div class="landing-card__who">${petPic(pet, 'landing-book__photo')}<div>
      <p class="landing-card__name">${pet.name}</p>
      <p class="landing-card__sub">${[pet.speciesLabel, pet.breed].filter(Boolean).join(' · ')}</p></div></div>
    <p class="landing-card__code">${pet.petId}</p>
    <p class="landing-card__foot">Nhặt được bé? Quét mã để liên lạc với chủ.</p>`;
  $('#landing-qr').hidden = !q;
})();
