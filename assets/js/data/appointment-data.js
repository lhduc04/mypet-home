/* Vet appointments, stored in the browser for the demo. Written by vet-booking.html, read by account.html?section=appointments.
   mypet_appointments = [{ id, clinicId, clinicName, clinicAddress, services, estimate, pet, petId ('' = no profile), share (APPT_SHARE keys, [] = not shared), shareRevokedAt?, date, slot, time, fullName, phone, note, status, createdAt, cancelledAt? }]. The clinic name and address are copied at booking time.
   BACKEND: docs/api.md#vets-and-appointments */
// Same 5 states as the legend on the booking confirmation. cls = .appt--<cls> in style.css.
const APPT_STATUS = {
  'pending': { label: 'Chờ xác nhận', cls: 'pending', icon: 'i-clock' },
  'confirmed': { label: 'Đã xác nhận', cls: 'confirmed', icon: 'i-check' },
  'completed': { label: 'Đã hoàn thành', cls: 'done', icon: 'i-flag' },
  'cancelled': { label: 'Đã hủy', cls: 'cancel', icon: 'i-x' },
  'rejected': { label: 'Từ chối', cls: 'reject', icon: 'i-x' }
};
const APPT_OPEN = ['pending', 'confirmed'];   // can still be cancelled
// Parts of the pet profile the owner lets the clinic see. Stored as keys in `share`; unknown keys are dropped.
const APPT_SHARE = { vaccines: 'Tiêm chủng', visits: 'Lịch sử khám, thuốc', weight: 'Cân nặng', allergies: 'Dị ứng, bệnh nền', docs: 'Giấy tờ' };
const apptShareLabels = (a) => (Array.isArray(a.share) ? a.share.filter((k) => Object.hasOwn(APPT_SHARE, k)).map((k) => APPT_SHARE[k]) : []);
const apptBadge = (status) => {
  const s = APPT_STATUS[status];
  return `<span class="appt appt--${s.cls}">${icon(s.icon)}${s.label}</span>`;
};

const Appointments = {
  KEY: 'mypet_appointments',
  // id, clinicId, date, slot and status go into attributes and links, so check their shape on read
  ok(a) {
    return !!a && /^LK\d{6}-\d{4}$/.test(a.id) && /^\d{1,6}$/.test(String(a.clinicId))
      && /^\d{4}-\d{2}-\d{2}$/.test(a.date) && /^\d{2}:\d{2}$/.test(a.slot) && !!APPT_STATUS[a.status]
      && Array.isArray(a.services) && typeof a.clinicName === 'string';
  },
  all() {
    return readList(this.KEY).filter((a) => this.ok(a));
  },
  save(list) {
    return writeJSON(this.KEY, list);
  },
  // LKyyMMdd-xxxx, unique. Returns the saved record, or null if storing failed.
  add(data) {
    const list = this.all();
    const d = new Date();
    const day = isoDay(d).slice(2).replace(/-/g, '');
    let id;
    do { id = `LK${day}-${Math.floor(1000 + Math.random() * 9000)}`; } while (list.some((a) => a.id === id));
    const rec = { ...data, id, clinicId: String(data.clinicId), status: 'pending', createdAt: d.toISOString() };
    if (!this.ok(rec)) return null;
    return this.save([rec, ...list]) ? rec : null;
  },
  update(id, patch) {
    const list = this.all();
    const i = list.findIndex((a) => a.id === id);
    if (i < 0) return false;
    list[i] = { ...list[i], ...patch };
    return this.save(list);
  }
};
