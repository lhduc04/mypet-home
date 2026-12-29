/* Pure helpers with no DOM access. Loads first in <body> on every page,
   auth pages included. Add shared helpers here instead of copying them. */

// Accent-insensitive search key: "Đà Nẵng " → "da nang"
const foldText = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

// "+84 912.345.678" → "0912345678"
const phoneDigits = (v) => String(v || '').replace(/[\s.-]/g, '').replace(/^\+84/, '0');
const isPhone = (v) => /^0\d{9}$/.test(phoneDigits(v));
const prettyPhone = (v) => phoneDigits(v).replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');
const PHONE_MSG = 'Số điện thoại cần 10 chữ số, bắt đầu bằng 0.';   // shared by every form
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());

// Local date as yyyy-mm-dd. toISOString() is UTC and gives yesterday before 7am in Vietnam.
const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isoDayIn = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDay(d); };   // today + n days

// 285000 → "285.000đ"
const money = (n) => `${Math.round(n).toLocaleString('vi-VN')}đ`;
// For display only; storage, copy, QR and lookup always use the full code
const shortPetId = (id) => { const s = String(id || ''); return /^MP-[0-9A-F]{9,}$/i.test(s) ? `${s.slice(0, 7)}…${s.slice(-4)}` : s; };

// JSON from localStorage, or the fallback when missing, corrupt or blocked. Stores still validate each item.
function readJSON(key, fallback = null) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; } catch (e) { return fallback; }
}
const readList = (key) => { const v = readJSON(key); return Array.isArray(v) ? v : []; };
const readObj = (key) => { const v = readJSON(key); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
// false when the browser refuses to store (quota, private mode)
function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
}