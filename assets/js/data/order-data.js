/* =========================================================
   ĐƠN HÀNG PETSHOP – lưu trong trình duyệt (bản demo)
   Ghi ở checkout.html (đặt hàng) · đọc ở account.html?muc=don-hang.
   mypet_orders = [{ id, items: [{ id, name, price, qty, opts, freeship }], subtotal, ship, total,
                     receiver: { name, phone, address }, note, pay, payStatus, status, createdAt, cancelledAt? }]
   items chép tên + giá lúc đặt: sau này sản phẩm đổi giá thì đơn cũ vẫn ghi đúng số tiền đã đặt.
   BACKEND: POST /api/orders (gửi id + số lượng, máy chủ tự tính giá, phí giao) → { id, total, payment }
            GET /api/me/orders · POST /api/orders/{id}/cancel · cửa hàng đổi trạng thái → thông báo cho người mua.
   ========================================================= */
// cls = .ord--<cls> trong account.css
const ORDER_STATUS = {
  'cho-xac-nhan': { label: 'Chờ xác nhận', cls: 'pending' },
  'dang-giao': { label: 'Đang giao', cls: 'shipping' },
  'da-giao': { label: 'Đã giao', cls: 'done' },
  'da-huy': { label: 'Đã hủy', cls: 'cancel' }
};
const ORDER_FLOW = ['cho-xac-nhan', 'dang-giao', 'da-giao'];   // nút "Demo: sang bước tiếp" đi theo thứ tự này

const PAY_METHODS = {
  cod: { label: 'Thanh toán khi nhận hàng (COD)', hint: 'Trả tiền mặt cho người giao hàng.' },
  bank: { label: 'Chuyển khoản ngân hàng', hint: 'Đặt xong sẽ hiện số tài khoản và nội dung chuyển khoản.' },
  wallet: { label: 'Ví điện tử', hint: 'Đặt xong sẽ chuyển sang trang thanh toán của ví.' }
};
const PAY_STATUS = {
  cod: 'Trả khi nhận hàng',
  'cho-thanh-toan': 'Chờ thanh toán',
  'da-thanh-toan': 'Đã thanh toán',
  'cho-hoan-tien': 'Chờ hoàn tiền',
  'khong-thu': 'Không thu tiền'   // đơn COD / chưa trả đã hủy
};

const Orders = {
  KEY: 'mypet_orders',
  // id, status, pay được chèn vào thuộc tính / class → kiểm tra dạng ngay khi đọc, bản ghi sai bị bỏ
  ok(o) {
    const int = (n) => Number.isInteger(n) && n >= 0;
    return !!o && /^DH\d{6}-\d{4}$/.test(o.id) && !!ORDER_STATUS[o.status] && !!PAY_METHODS[o.pay] && !!PAY_STATUS[o.payStatus]
      && Array.isArray(o.items) && o.items.length > 0
      && o.items.every((it) => it && Number.isInteger(it.id) && typeof it.name === 'string' && int(it.price) && Number.isInteger(it.qty) && it.qty >= 1
        && !!it.opts && typeof it.opts === 'object' && Object.values(it.opts).every((v) => typeof v === 'string'))
      && int(o.subtotal) && int(o.ship) && int(o.total)
      && !!o.receiver && ['name', 'phone', 'address'].every((k) => typeof o.receiver[k] === 'string')
      && typeof o.createdAt === 'string' && !Number.isNaN(Date.parse(o.createdAt));
  },
  all() {
    try {
      const v = JSON.parse(localStorage.getItem(this.KEY));
      return Array.isArray(v) ? v.filter((o) => this.ok(o)) : [];
    } catch (e) { return []; }
  },
  save(list) {
    try { localStorage.setItem(this.KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  },
  // Mã đơn DHyyMMdd-xxxx, không trùng mã đã có. Trả về đơn đã lưu, hoặc null nếu dữ liệu sai / trình duyệt không cho lưu
  add(data) {
    const list = this.all();
    const d = new Date();
    const day = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    let id;
    do { id = `DH${day}-${Math.floor(1000 + Math.random() * 9000)}`; } while (list.some((o) => o.id === id));
    const rec = { ...data, id, status: 'cho-xac-nhan', createdAt: d.toISOString() };
    if (!this.ok(rec)) return null;
    return this.save([rec, ...list]) ? rec : null;
  },
  update(id, patch) {
    const list = this.all();
    const i = list.findIndex((o) => o.id === id);
    if (i < 0) return false;
    list[i] = { ...list[i], ...patch };
    return this.save(list);
  }
};

// Cổng thanh toán GIẢ (bản demo không gửi tiền thật, không hỏi số thẻ).
// start(): trạng thái thanh toán ban đầu của đơn. COD → trả khi nhận; chuyển khoản / ví → chờ thanh toán.
// BACKEND: POST /api/payments { orderId, method } → { status, redirectUrl | bankInfo }. Ví: chuyển sang redirectUrl của ví;
//          kết quả về qua webhook của cổng thanh toán, máy chủ đổi payStatus. Trình duyệt không tự báo "đã trả".
const PayMock = {
  start: (method) => (method === 'cod' ? 'cod' : 'cho-thanh-toan'),
  // Thông tin chuyển khoản hiện ở màn hình "Đặt hàng thành công": để [placeholder] tới khi MyPet có tài khoản nhận tiền
  bankInfo: (order) => ({ bank: '[TÊN NGÂN HÀNG]', account: '[SỐ TÀI KHOẢN]', holder: '[CHỦ TÀI KHOẢN]', memo: order.id }),
  // Hủy đơn: đã trả thì chờ hoàn tiền, chưa trả thì không thu
  afterCancel: (payStatus) => (payStatus === 'da-thanh-toan' ? 'cho-hoan-tien' : 'khong-thu')
};
