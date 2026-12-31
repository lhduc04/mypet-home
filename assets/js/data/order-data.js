/* Shop orders, stored in the browser for the demo. Written by checkout.html, read by account.html?section=orders.
   mypet_orders = [{ id, items: [{ id, name, price, qty, opts, freeship }], subtotal, ship, total, receiver, note, pay, payStatus, status, createdAt, cancelledAt? }]. Names and prices are copied at order time.
   BACKEND: docs/api.md#shop-orders-and-payments */
import { readList, isoDay, writeJSON } from '../core/util.js';

// cls = .ord--<cls> in account.css
export const ORDER_STATUS = {
  'pending': { label: 'Chờ xác nhận', cls: 'pending' },
  'shipping': { label: 'Đang giao', cls: 'shipping' },
  'delivered': { label: 'Đã giao', cls: 'done' },
  'cancelled': { label: 'Đã hủy', cls: 'cancel' }
};
export const ORDER_FLOW = ['pending', 'shipping', 'delivered'];   // order used by "Demo: sang bước tiếp"

export const PAY_METHODS = {
  cod: { label: 'Thanh toán khi nhận hàng (COD)', hint: 'Trả tiền mặt cho người giao hàng.' },
  bank: { label: 'Chuyển khoản ngân hàng', hint: 'Đặt xong sẽ hiện số tài khoản và nội dung chuyển khoản.' },
  wallet: { label: 'Ví điện tử', hint: 'Đặt xong sẽ chuyển sang trang thanh toán của ví.' }
};
export const PAY_STATUS = {
  cod: 'Trả khi nhận hàng',
  'awaiting-payment': 'Chờ thanh toán',
  'paid': 'Đã thanh toán',
  'refund-pending': 'Chờ hoàn tiền',
  'not-charged': 'Không thu tiền'   // cancelled COD / unpaid
};

/* Orders store. Same pattern as PetData (pet-data.js): reads return a Promise, writes are still synchronous
   in the demo. Each write returns the saved order, or null when it cannot be stored or the order no longer
   allows it (re-checked against what is stored, not what the page showed).
     Orders.list()          → Promise<[order]>   newest first; records that fail ok() are left out
     Orders.add(data)       → order | null       status 'pending', id DHyyMMdd-xxxx
     Orders.cancel(id)      → order | null       pending only; payStatus from PayMock.afterCancel
     Orders.payDemo(id)     → order | null       demo only: plays the gateway webhook (awaiting-payment → paid)
     Orders.advanceDemo(id) → order | null       demo only: plays the shop moving the order one step on ORDER_FLOW
   demo-account.js (auth pages, no clinic or shop data) writes literal records that must pass ok(). */
export const Orders = {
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
  read() {
    return readList(this.KEY).filter((o) => this.ok(o));
  },
  list() {
    return Promise.resolve().then(() => this.read());
  },
  add(data) {
    const list = this.read();
    const d = new Date();
    const day = isoDay(d).slice(2).replace(/-/g, '');
    let id;
    do { id = `DH${day}-${Math.floor(1000 + Math.random() * 9000)}`; } while (list.some((o) => o.id === id));
    const rec = { ...data, id, status: 'pending', createdAt: d.toISOString() };
    if (!this.ok(rec)) return null;
    return writeJSON(this.KEY, [rec, ...list]) ? rec : null;
  },
  cancel(id) {
    return this.change(id, (o) => (o.status !== 'pending' ? null
      : { status: 'cancelled', payStatus: PayMock.afterCancel(o.payStatus), cancelledAt: new Date().toISOString() }));
  },
  payDemo(id) {
    return this.change(id, (o) => (o.status === 'cancelled' || o.payStatus !== 'awaiting-payment' ? null : { payStatus: 'paid' }));
  },
  advanceDemo(id) {
    return this.change(id, (o) => {
      const i = ORDER_FLOW.indexOf(o.status);
      if (i < 0 || i >= ORDER_FLOW.length - 1 || o.payStatus === 'awaiting-payment') return null;
      const to = ORDER_FLOW[i + 1];
      return to === 'delivered' && o.payStatus === 'cod' ? { status: to, payStatus: 'paid' } : { status: to };   // a delivered COD order is paid
    });
  },
  // patch(order) → fields to merge, or null when the order does not allow the change
  change(id, patch) {
    const list = this.read();
    const i = list.findIndex((o) => o.id === id);
    const p = i < 0 ? null : patch(list[i]);
    if (!p) return null;
    list[i] = { ...list[i], ...p };
    return writeJSON(this.KEY, list) ? list[i] : null;
  }
};

// FAKE payment gateway: no money moves and no card details are asked. start() gives
// the initial payment state (COD: pay on delivery; transfer / wallet: waiting).
// BACKEND: docs/api.md#shop-orders-and-payments. The gateway webhook sets payStatus; the browser never marks an order paid.
export const PayMock = {
  start: (method) => (method === 'cod' ? 'cod' : 'awaiting-payment'),
  // Bank details on the order confirmation. null until MyPet
  // has a real receiving account; cart.js hides the row.
  bankInfo: (order) => ({ bank: null, account: null, holder: null, memo: order.id }),
  // paid → waiting for refund, unpaid → nothing to collect
  afterCancel: (payStatus) => (payStatus === 'paid' ? 'refund-pending' : 'not-charged')
};
