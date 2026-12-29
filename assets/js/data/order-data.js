/* Shop orders, stored in the browser for the demo. Written by checkout.html, read by account.html?muc=don-hang.
   mypet_orders = [{ id, items: [{ id, name, price, qty, opts, freeship }], subtotal, ship, total, receiver, note, pay, payStatus, status, createdAt, cancelledAt? }]. Names and prices are copied at order time.
   BACKEND: POST /api/orders (ids + quantities; the server prices them) · GET /api/me/orders · POST /api/orders/{id}/cancel */
// cls = .ord--<cls> in account.css
const ORDER_STATUS = {
  'cho-xac-nhan': { label: 'Chờ xác nhận', cls: 'pending' },
  'dang-giao': { label: 'Đang giao', cls: 'shipping' },
  'da-giao': { label: 'Đã giao', cls: 'done' },
  'da-huy': { label: 'Đã hủy', cls: 'cancel' }
};
const ORDER_FLOW = ['cho-xac-nhan', 'dang-giao', 'da-giao'];   // order used by "Demo: sang bước tiếp"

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
  'khong-thu': 'Không thu tiền'   // cancelled COD / unpaid
};

const Orders = {
  KEY: 'mypet_orders',
  // id, status and pay go into attributes and classes, so check their shape on read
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
    return readList(this.KEY).filter((o) => this.ok(o));
  },
  save(list) {
    return writeJSON(this.KEY, list);
  },
  // DHyyMMdd-xxxx, unique. Returns the saved order, or null on bad data / storage refused.
  add(data) {
    const list = this.all();
    const d = new Date();
    const day = isoDay(d).slice(2).replace(/-/g, '');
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

// FAKE payment gateway: no money moves and no card details are asked. start() gives
// the initial payment state (COD: pay on delivery; transfer / wallet: waiting).
// BACKEND: POST /api/payments { orderId, method } → { status, redirectUrl | bankInfo }. The
// gateway webhook updates payStatus on the server; the browser never marks an order paid.
const PayMock = {
  start: (method) => (method === 'cod' ? 'cod' : 'cho-thanh-toan'),
  // Bank details on the order confirmation. null until MyPet
  // has a real receiving account; cart.js hides the row.
  bankInfo: (order) => ({ bank: null, account: null, holder: null, memo: order.id }),
  // paid → waiting for refund, unpaid → nothing to collect
  afterCancel: (payStatus) => (payStatus === 'da-thanh-toan' ? 'cho-hoan-tien' : 'khong-thu')
};
