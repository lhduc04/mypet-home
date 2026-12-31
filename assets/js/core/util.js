/* Pure helpers with no DOM access, used by every page,
   auth pages included. Add shared helpers here instead of copying them. */

// Text for HTML: escapes & < > " ' (safe in text and in quoted attributes; never in unquoted ones)
const esc = (str) => String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Markup that html`` built, or that the caller vouches for via html.raw(). innerHTML and string joins
// call toString(), so it goes wherever a markup string went before.
class SafeHtml {
  constructor(s) { this.s = s; }
  toString() { return this.s; }
}
const htmlPart = (v) => (v instanceof SafeHtml ? v.s
  : Array.isArray(v) ? v.map(htmlPart).join('')
    : v === null || v === undefined || v === false ? '' : esc(v));
// Template tag for every piece of markup: html`<b>${name}</b>` escapes each value unless it is SafeHtml.
// Arrays print their items with nothing between; null, undefined and false print nothing, so
// `${ok && html`…`}` and `${list.map((x) => html`…`)}` need no ternary or join.
export function html(strings, ...values) {
  return new SafeHtml(values.reduce((out, v, i) => out + htmlPart(v) + strings[i + 1], strings[0]));
}
html.raw = (s) => new SafeHtml(String(s));   // only for markup written in our code, never for data
// Items with a separator between them, both escaped unless SafeHtml: html.join(parts, ' · '), html.join(lines, html`<br>`)
html.join = (items, sep) => new SafeHtml(items.map(htmlPart).join(htmlPart(sep)));

// Accent-insensitive search key: "Đà Nẵng " → "da nang"
export const foldText = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

// "+84 912.345.678" → "0912345678"
export const phoneDigits = (v) => String(v || '').replace(/[\s.-]/g, '').replace(/^\+84/, '0');
export const isPhone = (v) => /^0\d{9}$/.test(phoneDigits(v));
export const prettyPhone = (v) => phoneDigits(v).replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');
export const PHONE_MSG = 'Số điện thoại cần 10 chữ số, bắt đầu bằng 0.';   // shared by every form
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());

// Local date as yyyy-mm-dd. toISOString() is UTC and gives yesterday before 7am in Vietnam.
export const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const isoDayIn = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDay(d); };   // today + n days
// Sorts dates and times kept as text (yyyy-mm-dd, yyyy-mm-ddThh:mm). localeCompare gives the same order, but its first
// call loads the language rules, which takes long enough on a phone to delay the first paint.
export const byIso = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// 285000 → "285.000đ"
export const money = (n) => `${Math.round(n).toLocaleString('vi-VN')}đ`;
// For display only; storage, copy, QR and lookup always use the full code
export const shortPetId = (id) => { const s = String(id || ''); return /^MP-[0-9A-F]{9,}$/i.test(s) ? `${s.slice(0, 7)}…${s.slice(-4)}` : s; };

// JSON from localStorage, or the fallback when missing, corrupt or blocked. Stores still validate each item.
export function readJSON(key, fallback = null) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; } catch (e) { return fallback; }
}
export const readList = (key) => { const v = readJSON(key); return Array.isArray(v) ? v : []; };
export const readObj = (key) => { const v = readJSON(key); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
// false when the browser refuses to store (quota, private mode)
export function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
}

// PetID QR (pet card, home page). Pass the bare PetID, never a link: docs/api.md "PetID QR". Needs qrcode-generator (assets/vendor) on the page; null when it did not load.
export function makeQr(text) {
  if (typeof qrcode !== 'function') return null;
  try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q; } catch (e) { return null; }
}
// Always dark on white (dark mode too) so scanners read it; 4-module quiet zone on each side (QR standard).
export function qrSvg(q, label) {
  const n = q.getModuleCount();
  const size = n + 8;
  let d = '';
  for (let r = 0; r < n; r += 1) for (let c = 0; c < n; c += 1) if (q.isDark(r, c)) d += `M${c + 4} ${r + 4}h1v1h-1z`;
  return html`<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="${label}"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#0E2E5C"/></svg>`;
}