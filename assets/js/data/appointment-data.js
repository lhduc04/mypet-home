/* =========================================================
   LỊCH HẸN THÚ Y – lưu trong trình duyệt (bản demo)
   Ghi ở vet-booking.html (gửi yêu cầu đặt lịch) · đọc ở account.html?muc=lich-hen.
   mypet_appointments = [{ id, clinicId, clinicName, clinicAddress, services: [..], estimate, pet (chữ hiện), petId ('' = bé chưa có hồ sơ), date: 'YYYY-MM-DD',
                           slot: 'HH:MM', time: chữ hiện, fullName, phone, note, status, createdAt, cancelledAt? }]
   clinicName / clinicAddress chép lúc đặt: cơ sở đổi tên sau này thì lịch cũ vẫn ghi đúng nơi đã hẹn.
   BACKEND: POST /api/appointments → { id, status: 'cho-xac-nhan' } · GET /api/me/appointments
            POST /api/appointments/{id}/cancel · cơ sở đổi trạng thái → thông báo cho chủ nuôi.
   ========================================================= */
// Cùng 5 trạng thái với chú thích ở màn hình "Đã gửi yêu cầu đặt lịch" (vet-booking.html). cls = .appt--<cls> trong style.css
const APPT_STATUS = {
  'cho-xac-nhan': { label: 'Chờ xác nhận', cls: 'pending', icon: 'i-clock' },
  'da-xac-nhan': { label: 'Đã xác nhận', cls: 'confirmed', icon: 'i-check' },
  'da-hoan-thanh': { label: 'Đã hoàn thành', cls: 'done', icon: 'i-flag' },
  'da-huy': { label: 'Đã hủy', cls: 'cancel', icon: 'i-x' },
  'tu-choi': { label: 'Từ chối', cls: 'reject', icon: 'i-x' }
};
const APPT_OPEN = ['cho-xac-nhan', 'da-xac-nhan'];   // còn hiệu lực: hủy được, nằm ở nhóm "Sắp tới" nếu chưa qua ngày
const apptBadge = (status) => {
  const s = APPT_STATUS[status];
  return `<span class="appt appt--${s.cls}">${icon(s.icon)}${s.label}</span>`;
};

const Appointments = {
  KEY: 'mypet_appointments',
  // id, clinicId, date, slot, status được chèn thẳng vào thuộc tính / link → kiểm tra dạng ngay khi đọc, bản ghi sai bị bỏ
  ok(a) {
    return !!a && /^LK\d{6}-\d{4}$/.test(a.id) && /^\d{1,6}$/.test(String(a.clinicId))
      && /^\d{4}-\d{2}-\d{2}$/.test(a.date) && /^\d{2}:\d{2}$/.test(a.slot) && !!APPT_STATUS[a.status]
      && Array.isArray(a.services) && typeof a.clinicName === 'string';
  },
  all() {
    try {
      const v = JSON.parse(localStorage.getItem(this.KEY));
      return Array.isArray(v) ? v.filter((a) => this.ok(a)) : [];
    } catch (e) { return []; }
  },
  save(list) {
    try { localStorage.setItem(this.KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  },
  // Mã yêu cầu LKyyMMdd-xxxx, không trùng mã đã có. Trả về bản ghi đã lưu, hoặc null nếu trình duyệt không cho lưu
  add(data) {
    const list = this.all();
    const d = new Date();
    const day = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    let id;
    do { id = `LK${day}-${Math.floor(1000 + Math.random() * 9000)}`; } while (list.some((a) => a.id === id));
    const rec = { ...data, id, clinicId: String(data.clinicId), status: 'cho-xac-nhan', createdAt: d.toISOString() };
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
