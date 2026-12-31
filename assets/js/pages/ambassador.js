/* Ambassadors page (ambassadors.html).
   1 Group cards and the ambassador row (a group card filters the row) · 2 Sample certificate in a dialog, one style per group.
   The sign-up form lives on ambassador-register.html (ambassador-register.js); old #signup links are sent there. */
import { html } from '../core/util.js';
import { $, icon, $$, showToast } from '../core/layout.js';
import { AMB_ROLES, AMBASSADORS } from '../data/ambassador-data.js';

if (location.hash === '#signup') location.replace('ambassador-register.html');

/* 1. Group cards, ambassador row */
let ambRole = 'all';

const ambRoles = $('#amb-roles');
const ambList = $('#amb-list');
const ambClear = $('#amb-clear');
const ambTitle = $('#h-amb');
const ambStatus = $('#amb-status');
const roleOf = (id) => AMB_ROLES.find((r) => r.id === id);
// Emblems are trusted SVG paths from ambassador-data.js
const emblem = (r) => html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${html.raw(r.cert.emblem)}</svg>`;

ambRoles.innerHTML = html`${AMB_ROLES.map((r) => html`
  <button type="button" class="amb-role" data-role="${r.id}" aria-pressed="false">
    <span class="amb-role__icon">${emblem(r)}</span>
    <strong>${r.label}</strong>
    <span>${r.desc}</span>
  </button>`)}`;

// Only https://www.facebook.com/… links pass, since the value goes into href
const fbUrl = (u) => (/^https:\/\/(www\.)?facebook\.com\//.test(u || '') ? u : '');

function ambCard(a) {
  const fb = fbUrl(a.facebook);
  return html`
    <article class="amb-card" data-role="${a.role}">
      <div class="amb-card__img"><img src="${a.photo}" alt="Ảnh chân dung ${a.name}" loading="lazy" onerror="this.remove()"></div>
      <div class="amb-card__body">
        <span class="amb-card__role">${roleOf(a.role)?.cert.short || ''}</span>
        <h3 class="amb-card__name">${a.name}</h3>
        <p class="amb-card__headline">${a.headline}</p>
        <p class="amb-card__area">${icon('i-pin', 'icon icon--xs')} ${a.area}</p>
        <p class="amb-card__bio" id="amb-bio-${a.id}">${a.bio}</p>
        <div class="amb-card__foot">
          <button type="button" class="amb-card__more" aria-expanded="false" aria-controls="amb-bio-${a.id}">Đọc thêm</button>
          ${fb ? html`<a class="amb-card__fb" href="${fb}" target="_blank" rel="noopener">Facebook ↗</a>` : ''}
        </div>
      </div>
    </article>`;
}

function renderAmbassadors() {
  const r = roleOf(ambRole);
  const list = r ? AMBASSADORS.filter((a) => a.role === ambRole) : AMBASSADORS;
  ambList.innerHTML = list.length
    ? html`${list.map((a) => ambCard(a))}`
    : html`<div class="empty-state"><strong>Chưa có đại sứ ở nhóm này</strong><a class="link-strong" href="ambassador-register.html">Đăng ký làm đại sứ →</a></div>`;
  ambList.scrollLeft = 0;
  ambTitle.textContent = r ? r.label : 'Các Đại sứ MyPet';
  ambClear.textContent = `Xem tất cả ${AMBASSADORS.length} đại sứ`;
  ambClear.hidden = !r;
  $$('.amb-role', ambRoles).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === ambRole)));
}

function setRole(id, announce) {
  ambRole = id;
  renderAmbassadors();
  if (announce) ambStatus.textContent = `${ambTitle.textContent}: ${ambList.querySelectorAll('.amb-card').length} đại sứ`;
}

// Pressing the selected card again shows everyone
ambRoles.addEventListener('click', (e) => {
  const btn = e.target.closest('.amb-role');
  if (!btn) return;
  const id = btn.dataset.role === ambRole ? 'all' : btn.dataset.role;
  setRole(id, true);
  if (id !== 'all') setCert(id);   // the certificate dialog opens on that group next time
});
ambClear.addEventListener('click', () => {
  setRole('all', true);
  $(`.amb-role[data-role="${AMB_ROLES[0].id}"]`, ambRoles).focus();   // the button itself is now hidden
});
// Show / hide the bio (hidden by default; the headline already says what the ambassador does)
ambList.addEventListener('click', (e) => {
  const btn = e.target.closest('.amb-card__more');
  if (!btn) return;
  const open = btn.getAttribute('aria-expanded') !== 'true';
  btn.setAttribute('aria-expanded', String(open));
  btn.textContent = open ? 'Thu gọn' : 'Đọc thêm';
  document.getElementById(btn.getAttribute('aria-controls')).classList.toggle('is-open', open);
});
renderAmbassadors();
/* 2. Sample certificate: lives in #cert-dialog, opened from the hero certificate and the perks box ([data-cert-open])
   or by ambassadors.html#certificate (linked from ambassador-register.html). */
const certDialog = $('#cert-dialog');
const certTabs = $('#cert-tabs');
let certRole = 'expert';   // group shown on the sample certificate; the hero image is this one

certTabs.innerHTML = html`${AMB_ROLES
  .map((r) => html`<button type="button" class="chip" data-cert-role="${r.id}" aria-pressed="${String(r.id === certRole)}">${r.cert.short}</button>`)}`;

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
  $('.cert__emblem', el).innerHTML = html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${html.raw(c.emblem)}</svg>`;
  el.setAttribute('aria-label', `Mẫu giấy chứng nhận ${c.title}, danh hiệu “${c.tag}”, số hiệu ${c.code}: MyPet chứng nhận ông/bà (để trống), khu vực (để trống) ${c.desc}`);
}

function setCert(id) {
  const r = AMB_ROLES.find((x) => x.id === id);
  if (!r) return;
  certRole = id;
  $$('[data-cert-role]', certTabs).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.certRole === id)));
  $$('.cert', certDialog).forEach((el) => fillCert(el, r));
}
certTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-cert-role]');
  if (btn) setCert(btn.dataset.certRole);
});

setCert(certRole);

function openCert() {
  if (!certDialog.showModal) { showToast('Trình duyệt chưa hỗ trợ xem mẫu giấy.'); return; }
  certDialog.showModal();
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-cert-open]')) openCert(); });
if (location.hash === '#certificate') openCert();
// Click on the backdrop closes it (e.target is the <dialog> itself)
certDialog.addEventListener('click', (e) => { if (e.target === certDialog) certDialog.close(); });