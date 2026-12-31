/* Vet appointments, stored in the browser for the demo. Written by vet-booking.html, read by account.html?section=appointments.
   mypet_appointments = [{ id, clinicId, clinicName, clinicAddress, pet, petId ('' = no profile), share (APPT_SHARE keys, [] = not shared), shareRevokedAt?, reason (APPT_REASON key), date, part (APPT_PART key), slot ('' until the clinic sets the time), fullName, phone, note, status, createdAt, cancelledAt? }]. The clinic name and address are copied at booking time.
   One request = one pet and one reason; the owner picks a day and a part of the day, the clinic calls back to set the time.
   Older records have services (array), estimate, slot (hh:mm) and time instead of reason/part; they are still read and shown.
   BACKEND: docs/api.md#vets-and-appointments */
import { html, readList, isoDay, writeJSON } from '../core/util.js';
import { icon } from '../core/layout.js';

// Same 5 states as the legend on the booking confirmation. cls = .appt--<cls> in style.css.
const APPT_STATUS = {
  'pending': { label: 'Chờ xác nhận', cls: 'pending', icon: 'i-clock' },
  'confirmed': { label: 'Đã xác nhận', cls: 'confirmed', icon: 'i-check' },
  'completed': { label: 'Đã hoàn thành', cls: 'done', icon: 'i-flag' },
  'cancelled': { label: 'Đã hủy', cls: 'cancel', icon: 'i-x' },
  'rejected': { label: 'Từ chối', cls: 'reject', icon: 'i-x' }
};
export const APPT_OPEN = ['pending', 'confirmed'];   // can still be cancelled
// Parts of the pet profile the owner lets the clinic see. Stored as keys in `share`; unknown keys are dropped.
export const APPT_SHARE = { vaccines: 'Tiêm chủng', visits: 'Lịch sử khám, thuốc', weight: 'Cân nặng', allergies: 'Dị ứng, bệnh nền', docs: 'Giấy tờ' };
export const apptShareLabels = (a) => (Array.isArray(a.share) ? a.share.filter((k) => Object.hasOwn(APPT_SHARE, k)).map((k) => APPT_SHARE[k]) : []);
// Why the pet comes in: one per request
export const APPT_REASON = { checkup: 'Khám tổng quát', sick: 'Bé có triệu chứng bất thường', vaccine: 'Tiêm phòng, tẩy giun', recheck: 'Tái khám', spa: 'Spa, làm đẹp', other: 'Khác' };
// Parts of the day the owner can ask for. from/to bound the part; the clinic picks the exact time inside it.
export const APPT_PART = {
  morning: { label: 'Buổi sáng', from: '08:00', to: '12:00' },
  afternoon: { label: 'Buổi chiều', from: '13:00', to: '18:00' },
  evening: { label: 'Buổi tối', from: '18:00', to: '21:00' }
};
export const apptReasonText = (a) => (Object.hasOwn(APPT_REASON, a.reason || '') ? APPT_REASON[a.reason] : Array.isArray(a.services) ? a.services.join(', ') : '');
// "09:00, 05/01/2027" once the time is set; "Buổi sáng, 05/01/2027 · chờ chốt giờ" before
export function apptWhenText(a) {
  const day = a.date.split('-').reverse().join('/');
  if (a.slot) return `${a.slot}, ${day}`;
  const part = APPT_PART[a.part];
  return part ? `${part.label}, ${day} · chờ chốt giờ` : day;
}
export const apptSortKey = (a) => `${a.date} ${a.slot || (APPT_PART[a.part] || {}).from || ''}`;
export const apptBadge = (status) => {
  const s = APPT_STATUS[status];
  return html`<span class="appt appt--${s.cls}">${icon(s.icon)}${s.label}</span>`;
};

/* Appointments store. Same pattern as PetData (pet-data.js): reads return a Promise, writes are still
   synchronous in the demo and return false (or null) when the browser refuses to store.
     Appointments.list()          → Promise<[appointment]>   records that fail ok() are left out
     Appointments.add(data)       → appointment | null       status 'pending', id LKyyMMdd-xxxx
     Appointments.cancel(id)      → bool
     Appointments.unshare(id)     → bool   share [] + shareRevokedAt
     Appointments.confirmDemo(id) → bool   demo only: plays the clinic confirming at the start of the asked part
   demo-account.js (auth pages, no clinic or shop data) writes literal records that must pass ok(). */
export const Appointments = {
  KEY: 'mypet_appointments',
  // id, clinicId, date, slot and status go into attributes and links, so check their shape on read.
  // A record is either a request (reason + part) or an older one (services + a set slot).
  ok(a) {
    if (!a || !/^LK\d{6}-\d{4}$/.test(a.id) || !/^\d{1,6}$/.test(String(a.clinicId)) || !/^\d{4}-\d{2}-\d{2}$/.test(a.date)
      || !APPT_STATUS[a.status] || typeof a.clinicName !== 'string' || typeof a.slot !== 'string' || !/^(\d{2}:\d{2})?$/.test(a.slot)) return false;
    const request = Object.hasOwn(APPT_REASON, a.reason || '') && Object.hasOwn(APPT_PART, a.part || '');
    return request || (Array.isArray(a.services) && !!a.slot);
  },
  read() {
    return readList(this.KEY).filter((a) => this.ok(a));
  },
  list() {
    return Promise.resolve().then(() => this.read());
  },
  add(data) {
    const list = this.read();
    const d = new Date();
    const day = isoDay(d).slice(2).replace(/-/g, '');
    let id;
    do { id = `LK${day}-${Math.floor(1000 + Math.random() * 9000)}`; } while (list.some((a) => a.id === id));
    const rec = { ...data, id, clinicId: String(data.clinicId), status: 'pending', createdAt: d.toISOString() };
    if (!this.ok(rec)) return null;
    return writeJSON(this.KEY, [rec, ...list]) ? rec : null;
  },
  cancel(id) {
    return this.change(id, () => ({ status: 'cancelled', cancelledAt: new Date().toISOString() }));
  },
  unshare(id) {
    return this.change(id, () => ({ share: [], shareRevokedAt: new Date().toISOString() }));
  },
  confirmDemo(id) {
    return this.change(id, (a) => ({ status: 'confirmed', slot: a.slot || (APPT_PART[a.part] || {}).from || '' }));
  },
  // Merges patch(record) into the record with this id and saves; false if missing or not stored
  change(id, patch) {
    const list = this.read();
    const i = list.findIndex((a) => a.id === id);
    if (i < 0) return false;
    list[i] = { ...list[i], ...patch(list[i]) };
    return writeJSON(this.KEY, list);
  }
};
