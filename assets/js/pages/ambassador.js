/* Ambassadors page (ambassadors.html).
   1 Ambassador list: group filter chips and "Xem thêm" · 2 Sample certificate in a dialog, one style per group.
   The sign-up form lives on ambassador-register.html (ambassador-register.js); old #signup links are sent there. */
import { html } from '../core/util.js';
import { $, icon, $$, showToast } from '../core/layout.js';
import { AMB_ROLES, AMBASSADORS } from '../data/ambassador-data.js';

if (location.hash === '#signup') location.replace('ambassador-register.html');

/* 1. Ambassador list */
const PAGE_SIZE = 6;            // 6 more cards per click (one wide-screen row, two tablet rows)
let ambRole = 'all';
let ambShown = PAGE_SIZE;

const ambChips = $('#amb-chips');
const ambList = $('#amb-list');
const ambMore = $('#amb-more');
const roleLabel = (id) => (AMB_ROLES.find((r) => r.id === id) || {}).label || '';

ambChips.innerHTML = html`${[{ id: 'all', label: 'Tất cả' }, ...AMB_ROLES]
  .map((r) => html`<button type="button" class="chip" data-role="${r.id}" aria-pressed="${String(r.id === ambRole)}">${r.label}</button>`)}`;

// Header stats counted from AMBASSADORS ("Thành phố Hà Nội" and "Hà Nội" count as one province)
const provinceKey = (s) => String(s || '').replace(/^(Thành phố|Tỉnh|TP\.)\s*/i, '').trim();
$('#amb-n').textContent = AMBASSADORS.length;
$('#amb-prov').textContent = new Set(AMBASSADORS.map((a) => provinceKey(a.area)).filter(Boolean)).size;

// Only https://www.facebook.com/… links pass, since the value goes into href
const fbUrl = (u) => (/^https:\/\/(www\.)?facebook\.com\//.test(u || '') ? u : '');

function ambCard(a) {
  const fb = fbUrl(a.facebook);
  return html`
    <article class="card amb-card">
      <div class="card__img"><img src="${a.photo}" alt="Ảnh chân dung ${a.name}" loading="lazy" onerror="this.remove()"></div>
      <div class="card__body">
        <span class="badge badge--green amb-card__role">${roleLabel(a.role)}</span>
        <h3 class="card__title">${a.name}</h3>
        <p class="amb-card__headline">${a.headline}</p>
        <div class="card__meta amb-card__area">${icon('i-pin', 'icon icon--xs')} ${a.area}</div>
        <p class="amb-card__bio" id="amb-bio-${a.id}">${a.bio}</p>
        <div class="amb-card__foot">
          <button type="button" class="amb-card__more" aria-expanded="false" aria-controls="amb-bio-${a.id}">Đọc thêm</button>
          ${fb ? html`<a class="amb-card__fb" href="${fb}" target="_blank" rel="noopener">Facebook ↗</a>` : ''}
        </div>
      </div>
    </article>`;
}

function renderAmbassadors() {
  const list = ambRole === 'all' ? AMBASSADORS : AMBASSADORS.filter((a) => a.role === ambRole);
  ambList.innerHTML = list.length
    ? html`${list.slice(0, ambShown).map((a) => ambCard(a))}`
    : html`<div class="empty-state"><strong>Chưa có đại sứ ở nhóm này</strong><a class="link-strong" href="ambassador-register.html">Đăng ký làm đại sứ →</a></div>`;
  ambMore.hidden = ambShown >= list.length;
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

/* 2. Sample certificate: lives in #cert-dialog, opened from the perks panel ([data-cert-open])
   or by ambassadors.html#certificate (linked from ambassador-register.html). */
const certDialog = $('#cert-dialog');
const certTabs = $('#cert-tabs');
let certRole = AMB_ROLES[0].id;   // group shown on the sample certificate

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
// Filtering the list by a group opens the certificate on that group next time
ambChips.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-role]');
  if (btn && btn.dataset.role !== 'all') setCert(btn.dataset.role);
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