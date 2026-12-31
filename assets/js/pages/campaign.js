/* Community campaigns (campaign.html). No ?id shows the list; ?id=<id> shows the detail; an unknown id shows the list with a toast.
   Sign (type 'sign'): no login needed; one signature per campaign per browser. mypet_campaign_signs = { '<id>': { name, email, phone, province, at } } (the old shape { name, contact, province, showName, at } is still read).
   Vote (type 'vote'): needs login; one vote per account (demo: per browser). mypet_campaign_votes = { '<id>': { choice: 'agree'|'disagree'|'abstain', at } }. Voting while logged out keeps the choice in sessionStorage mypet_vote_pending and sends it after login.
   Shown count = snapshot (campaign.count) + 1 if this browser took part.
   BACKEND: docs/api.md#community */
import { readObj, writeJSON, html, isEmail, isPhone, PHONE_MSG, phoneDigits } from '../core/util.js';
import { VN_PROVINCES } from '../data/provinces.js';
import { $, showToast, $$, Account, loginUrl, shareLink } from '../core/layout.js';
import {
  CAMPAIGN_VOTE_OPTIONS, CAMPAIGN_COUNT_AT, CAMPAIGNS, CAMPAIGN_POLICY, CAMPAIGN_FAQ
} from '../data/campaigns.js';

const CampaignStore = (key) => ({
  KEY: key,
  all() { return readObj(this.KEY); },
  raw(id) { return this.all()[id]; },
  set(id, rec) {
    const all = this.all();
    if (rec) all[id] = rec; else delete all[id];
    return writeJSON(this.KEY, all);
  }
});
const str = (x) => typeof x === 'string';
const Signs = CampaignStore('mypet_campaign_signs');
Signs.get = function (id) {
  const s = this.raw(id);
  return s && str(s.name) && str(s.province) && str(s.at) && (str(s.email) || str(s.contact)) ? s : null;
};
const Votes = CampaignStore('mypet_campaign_votes');
Votes.get = function (id) {
  const v = this.raw(id);
  return v && CAMPAIGN_VOTE_OPTIONS.some((o) => o.v === v.choice) && str(v.at) ? v : null;
};
const PENDING_KEY = 'mypet_vote_pending';

const viDate = (iso) => new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const num = (n) => n.toLocaleString('vi-VN');
function pctText(n, goal) {
  const p = (n / goal) * 100;
  return p > 0 && p < 0.1 ? 'dưới 0,1%' : `${p.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`;
}
function campStatus(c, now = Date.now()) {
  if (now < Date.parse(c.startsAt)) return { key: 'soon', label: 'Sắp diễn ra' };
  if (now > Date.parse(c.endsAt)) return { key: 'ended', label: 'Đã kết thúc' };
  return { key: 'live', label: 'Đang diễn ra' };
}
const isSign = (c) => c.type === 'sign';
const UNIT = (c) => (isSign(c) ? 'chữ ký' : 'phiếu');
const mine = (c) => (isSign(c) ? Signs.get(c.id) : Votes.get(c.id));
const shownCount = (c) => c.count + (mine(c) ? 1 : 0);

$('#cp-list-note').textContent = `Các chiến dịch MyPet đang tổ chức. Số chữ ký và phiếu lấy từ mypet.com.vn ngày ${viDate(CAMPAIGN_COUNT_AT)}.`;

const params = new URLSearchParams(location.search);
const C = params.has('id') ? CAMPAIGNS.find((c) => c.id === params.get('id')) : null;
if (params.has('id') && !C) showToast('Không tìm thấy chiến dịch này. Xem các chiến dịch đang có bên dưới.');

/* List */
function progressHTML(c) {
  const n = shownCount(c);
  return html`<div class="cp-bar" aria-hidden="true"><span style="width:${Math.min(100, (n / c.goal) * 100)}%"></span></div>
    <p class="cp-card__count"><strong>${num(n)}</strong> / ${num(c.goal)} ${UNIT(c)} · ${pctText(n, c.goal)}</p>`;
}
function renderList() {
  $('#cp-list').hidden = false;
  $('#cp-cards').innerHTML = html`${CAMPAIGNS.map((c) => {
    const st = campStatus(c);
    return html`<a class="panel cp-card" href="campaign.html?id=${encodeURIComponent(c.id)}">
      <img class="cp-card__img" src="${c.thumb}" alt="" loading="lazy" onerror="this.remove()">
      <div class="cp-card__body">
        <p class="cp-card__tags"><span class="tag ${st.key === 'live' ? 'tag--ok' : ''}">${st.label}</span><span class="tag">${isSign(c) ? 'Ký tên' : 'Biểu quyết'}</span></p>
        <h2>${c.title}</h2>
        <p class="cp-card__sum">${c.summary}</p>
        ${progressHTML(c)}
        <p class="cp-card__foot"><span class="muted">Nhận ủng hộ đến ${viDate(c.endsAt)}</span><span class="link-strong">${isSign(c) ? 'Ký ủng hộ' : 'Bỏ phiếu'} →</span></p>
      </div>
    </a>`;
  })}`;
}

/* Detail */
function renderDetail(c) {
  const st = campStatus(c);
  document.title = `${c.title} – MyPet`;
  $('#cp-detail').hidden = false;
  $('#cp-bc-item').hidden = false;
  $('#cp-bc-title').textContent = c.title;

  $('#cp-hero').classList.toggle('cp-hero--right', c.textSide === 'right');
  const img = $('#cp-banner');
  img.src = c.banner; img.alt = c.bannerAlt || '';
  $('#cp-eyebrow').textContent = `${st.label.toUpperCase()} · ${isSign(c) ? 'KÝ TÊN' : 'BIỂU QUYẾT'}`;
  $('#cp-title').textContent = c.title;
  $('#cp-summary').textContent = c.summary;     // 
  //  line breaks kept by white-space: pre-line
  const meta = [['Đơn vị tổ chức', c.organizer]];
  if (c.sponsors.length) meta.push(['Đơn vị tài trợ', c.sponsors.join(', ')]);
  meta.push([st.key === 'ended' ? 'Đã kết thúc' : 'Nhận ủng hộ đến', viDate(c.endsAt)]);
  $('#cp-meta').innerHTML = html`${meta.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}`;
  $('#cp-cta').textContent = isSign(c) ? 'Ký ủng hộ chiến dịch' : 'Bỏ phiếu ngay';
  $('#cp-cta').hidden = st.key !== 'live';

  $('#cp-body').innerHTML = c.body;              // constant HTML from campaigns.js
  $('#cp-policy').innerHTML = CAMPAIGN_POLICY;
  $('#cp-faq').innerHTML = html`${CAMPAIGN_FAQ.map((f) => html`<details><summary>${f.q}</summary><p>${html.raw(f.a)}</p></details>`)}`;   // answers are constant HTML from campaigns.js
  $$('.cp-src').forEach((a) => { a.href = c.sourceUrl; });
  $('#cp-source').innerHTML = html`Nội dung chép từ <a href="${c.sourceUrl}" target="_blank" rel="noopener">trang chiến dịch trên mypet.com.vn</a>. Số liệu ngày ${viDate(CAMPAIGN_COUNT_AT)}.`;

  $('#h-act').textContent = isSign(c) ? 'Ký ủng hộ chiến dịch' : 'Bỏ phiếu (Biểu quyết)';
  $('#cp-ended').hidden = st.key === 'live';
  if (st.key === 'live') {
    if (isSign(c)) initSign(c); else initVote(c);
  }
  paintCount(c);
}

function paintCount(c) {
  const n = shownCount(c);
  $('#cp-count').textContent = num(n);
  $('#cp-unit').textContent = isSign(c) ? 'chữ ký hợp lệ' : 'phiếu biểu quyết';
  $('#cp-bar').style.width = `${Math.min(100, (n / c.goal) * 100)}%`;
  $('#cp-goal').textContent = `Mục tiêu ${num(c.goal)} ${UNIT(c)} · ${pctText(n, c.goal)}`
    + (mine(c) ? ` · đã cộng ${isSign(c) ? 'chữ ký' : 'phiếu'} của bạn` : '');
}

/* Sign */
function initSign(c) {
  const form = $('#cp-form');
  $('#cp-sign-box').hidden = false;
  form.province.insertAdjacentHTML('beforeend', html`${VN_PROVINCES.map((p) => html`<option>${p}</option>`)}`);

  const paint = () => {
    const s = Signs.get(c.id);
    form.hidden = !!s;
    $('#cp-thanks').hidden = !s;
    if (s) {
      $('#cp-thanks-text').textContent = `${s.name}, chữ ký của bạn được ghi ngày ${viDate(s.at)}.`
        + (s.email ? ` Bản chính thức gửi liên kết xác minh tới ${s.email}.` : '');
    }
    paintCount(c);
  };

  // Prefill from the account when logged in
  if (Account.loggedIn()) {
    const me = Account.get();
    form.name.value = me.ownerName || '';
    form.email.value = me.ownerEmail || '';
    form.phone.value = me.ownerPhone || '';
    if (VN_PROVINCES.includes(me.ownerProvince)) form.province.value = me.ownerProvince;
  }

  const RULES = {
    name: (v) => (!v ? 'Vui lòng nhập họ và tên.' : v.length < 2 ? 'Họ tên quá ngắn.' : ''),
    email: (v) => (!v ? 'Vui lòng nhập email.' : isEmail(v) ? '' : 'Email chưa đúng định dạng.'),
    phone: (v) => (!v || isPhone(v) ? '' : PHONE_MSG),
    province: (v) => (VN_PROVINCES.includes(v) ? '' : 'Vui lòng chọn tỉnh / thành phố.'),
    consent: (v, el) => (el.checked ? '' : 'Vui lòng đồng ý chính sách ghi nhận chữ ký.')
  };
  const check = (name) => {
    const el = form[name];
    const msg = RULES[name](el.value.trim(), el);
    $(`#e-cp-${name}`).textContent = msg;
    el.setAttribute('aria-invalid', String(!!msg));
    return !msg;
  };
  form.addEventListener('input', (e) => {
    const n = e.target.name;
    if (RULES[n] && e.target.getAttribute('aria-invalid') === 'true') check(n);
  });
  form.addEventListener('change', (e) => {
    const n = e.target.name;
    if ((n === 'consent' && e.target.checked) || (n === 'province' && e.target.getAttribute('aria-invalid') === 'true')) check(n);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (Signs.get(c.id)) { paint(); return; }   // another tab just signed
    const bad = Object.keys(RULES).filter((n) => !check(n));
    if (bad.length) { form[bad[0]].focus(); return; }
    const v = (n) => form[n].value.trim();
    const rec = { name: v('name'), email: v('email'), phone: v('phone') ? phoneDigits(v('phone')) : '', province: v('province'), at: new Date().toISOString() };
    if (!Signs.set(c.id, rec)) { showToast('Không lưu được chữ ký: trình duyệt đang chặn hoặc đã đầy bộ nhớ.'); return; }
    paint();
    $('#cp-thanks-title').focus();
  });

  // Withdrawing your own signature is immediate, with Undo (site convention)
  $('#cp-withdraw').addEventListener('click', () => {
    const old = Signs.raw(c.id);
    if (!old || !Signs.set(c.id, null)) return;
    paint();
    form.name.focus();
    showToast('Đã rút chữ ký.', {
      undo: () => {
        if (!Signs.set(c.id, old)) { showToast('Không hoàn tác được.'); return; }
        paint();
        $('#cp-thanks-title').focus();
        showToast('Đã khôi phục chữ ký.');
      }
    });
  });

  window.addEventListener('storage', (e) => { if (e.key === Signs.KEY) paint(); });
  paint();
}

/* Vote */
function initVote(c) {
  $('#cp-vote-box').hidden = false;
  const box = $('#cp-vote');
  const label = (v) => CAMPAIGN_VOTE_OPTIONS.find((o) => o.v === v).label;
  box.innerHTML = html`${CAMPAIGN_VOTE_OPTIONS.map((o) => html`<button type="button" class="btn btn--outline full" data-vote="${o.v}">${o.label}</button>`)}`;

  const paint = () => {
    const v = Account.loggedIn() ? Votes.get(c.id) : null;
    box.hidden = !!v;
    $('#cp-vote-help').hidden = !!v;
    $('#cp-voted').hidden = !v;
    if (v) $('#cp-voted-text').textContent = `Bạn chọn “${label(v.choice)}” ngày ${viDate(v.at)}.`;
    paintCount(c);
  };
  if (!Account.loggedIn()) {
    $('#cp-vote-help').textContent = 'Chọn ý kiến của bạn cho chiến dịch. Bạn sẽ được chuyển sang trang đăng nhập để hoàn tất. Mỗi tài khoản tham gia một lần.';
  }

  const cast = (choice) => {
    if (!Votes.set(c.id, { choice, at: new Date().toISOString() })) { showToast('Không lưu được phiếu: trình duyệt đang chặn hoặc đã đầy bộ nhớ.'); return false; }
    paint();
    $('#cp-voted-title').focus();
    return true;
  };

  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-vote]');
    if (!b) return;
    if (!Account.loggedIn()) {
      try { sessionStorage.setItem(PENDING_KEY, JSON.stringify({ id: c.id, choice: b.dataset.vote })); } catch { /* blocked: only the remembered choice is lost */ }
      location.href = loginUrl(location.pathname.split('/').pop() + location.search + '#sign');
      return;
    }
    if (Votes.get(c.id)) { paint(); return; }   // another tab just voted
    cast(b.dataset.vote);
  });

  $('#cp-unvote').addEventListener('click', () => {
    const old = Votes.raw(c.id);
    if (!old || !Votes.set(c.id, null)) return;
    paint();
    box.querySelector('button').focus();
    showToast('Đã rút phiếu.', {
      undo: () => {
        if (!Votes.set(c.id, old)) { showToast('Không hoàn tác được.'); return; }
        paint();
        $('#cp-voted-title').focus();
        showToast('Đã khôi phục phiếu.');
      }
    });
  });

  // Back from login: send the remembered choice, only for this campaign and only with no vote yet
  let pending = null;
  try { pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null'); sessionStorage.removeItem(PENDING_KEY); } catch { pending = null; }
  if (pending && pending.id === c.id && Account.loggedIn() && !Votes.get(c.id)
      && CAMPAIGN_VOTE_OPTIONS.some((o) => o.v === pending.choice) && cast(pending.choice)) {
    showToast('Đã ghi nhận phiếu của bạn.');
  }

  window.addEventListener('storage', (e) => { if (e.key === Votes.KEY) paint(); });
  paint();
}

/* Shared */
// "chính sách ghi nhận chữ ký" link opens the policy block and scrolls to it
document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-open-policy]')) return;
  e.preventDefault();
  $('#cp-policy-box').open = true;
  $('#policy').scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('#policy').focus({ preventScroll: true });
});

$$('[data-cp-share]').forEach((b) => b.addEventListener('click', () => C && shareLink({
  title: document.title,
  text: `Cùng tham gia: ${C.title}`,
  url: location.href.split('#')[0]
})));

if (C) renderDetail(C); else renderList();

// Content appears after the browser handled #hash, so scroll to the block again
if (C && location.hash) {
  const target = document.getElementById(location.hash.slice(1));
  if (target) requestAnimationFrame(() => target.scrollIntoView());
}
