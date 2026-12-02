import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { reset } from './helpers.js';
import { table } from '../src/db.js';
import { paginate } from '../src/lib/paginate.js';
import { addMonths, isExpired } from '../src/lib/dates.js';
import { reserve, getStock } from '../src/services/inventory.js';
import { cancelOrder } from '../src/services/orders.js';
import { requestReturn } from '../src/services/returns.js';
import { addReview, averageRating } from '../src/services/reviews.js';
import { quote } from '../src/services/shipping.js';
import { addItem } from '../src/services/carts.js';
import { getProduct, deleteProduct } from '../src/services/products.js';
import { buildInvoice } from '../src/services/invoices.js';
import { salesSummary } from '../src/services/reports.js';

beforeEach(() => reset());

const addOrder = (o) => { table('orders').push({ id: 'O-9999', customerId: 'C-003', items: [{ productId: 'P-001', qty: 1 }], couponCode: null, ...o }); return 'O-9999'; };

test('inventory: reserve never takes available below zero', () => {
  const { productId, stock } = table('inventory')[0];
  assert.throws(() => reserve(productId, stock + 1), { status: 409 });
  assert.equal(reserve(productId, stock).available, 0);
  assert.throws(() => reserve(productId, 1), { status: 409 });
  assert.equal(getStock(productId).available, 0);
});

test('orders: a shipped order cannot be cancelled', () => {
  const id = addOrder({ status: 'shipped', createdAt: '2026-11-01T00:00:00Z' });
  assert.throws(() => cancelOrder(id), { status: 409 });
  assert.equal(table('orders').find((o) => o.id === id).status, 'shipped');
});

test('orders: a paid order can be cancelled', () => {
  const id = addOrder({ status: 'paid', createdAt: '2026-11-01T00:00:00Z' });
  assert.equal(cancelOrder(id).status, 'cancelled');
});

test('returns: window is 30 days of real elapsed time, not day-of-month', () => {
  const id = addOrder({ status: 'delivered', createdAt: '2026-01-01T00:00:00Z', deliveredAt: '2026-01-01T00:00:00Z' });
  assert.throws(() => requestReturn(id, 'late', new Date('2026-02-15T00:00:00Z')), { status: 409 });
});

test('returns: accepted within 30 days even across a month boundary', () => {
  const id = addOrder({ status: 'delivered', createdAt: '2026-01-31T00:00:00Z', deliveredAt: '2026-01-31T00:00:00Z' });
  assert.equal(requestReturn(id, 'ok', new Date('2026-02-20T00:00:00Z')).status, 'requested');
});

test('reviews: rating must be a whole number from 1 to 5', () => {
  for (const rating of [0, 6, 2.5, 'abc']) {
    assert.throws(() => addReview('P-001', { customerId: 'C-003', rating }), { status: 400 });
  }
  assert.equal(addReview('P-001', { customerId: 'C-003', rating: 5 }).rating, 5);
});

test('reviews: average rating of an unreviewed product is 0, not NaN', () => {
  const reviewed = new Set(table('reviews').map((r) => r.productId));
  const p = table('products').find((x) => !reviewed.has(x.id));
  assert.equal(averageRating(p.id), 0);
});

test('shipping: free from exactly 999', () => {
  assert.deepEqual(quote({ subtotal: 999, pincode: '110001' }), { fee: 0, freeShipping: true, estimatedDays: 3 });
  assert.equal(quote({ subtotal: 998.99, pincode: '110001' }).fee, 49);
});

test('carts: total accounts for quantity', () => {
  const price = getProduct('P-001').price;
  assert.equal(addItem('C-003', 'P-001', 3).total, price * 3);
});

test('products: delete is soft; existing orders still invoice', () => {
  const order = table('orders').find((o) => o.items.length);
  const pid = order.items[0].productId;
  deleteProduct(pid);
  assert.throws(() => getProduct(pid), { status: 404 });
  assert.equal(buildInvoice(order.id).lines.length, order.items.length);
  assert.throws(() => deleteProduct(pid), { status: 404 });
});

test('reports: average order value is 0 when nothing is counted', () => {
  table('orders').forEach((o) => { o.status = 'cancelled'; });
  const s = salesSummary();
  assert.equal(s.orders, 0);
  assert.equal(s.averageOrderValue, 0);
});

test('paginate: page 1 starts at the first item, page 3 at item 21', () => {
  const items = Array.from({ length: 25 }, (_, i) => i + 1);
  assert.equal(paginate(items, { page: 1, pageSize: 10 }).items[0], 1);
  assert.deepEqual(paginate(items, { page: 3, pageSize: 10 }).items, [21, 22, 23, 24, 25]);
});

test('dates: addMonths clamps to the last day of the month', () => {
  assert.equal(addMonths('2026-01-31T10:30:00Z', 1).toISOString().slice(0, 10), '2026-02-28');
  assert.equal(addMonths('2026-10-15T00:00:00Z', 1).toISOString().slice(0, 10), '2026-11-15');
});

test('invoices: a 31 January order is due on 28 February', () => {
  const order = table('orders').find((o) => o.createdAt.startsWith('2026-01-31'));
  assert.equal(buildInvoice(order.id).dueOn, '2026-02-28');
});

test('dates: a coupon is valid until the end of its expiry date', () => {
  assert.equal(isExpired('2026-11-30', new Date('2026-11-30T23:59:59Z')), false);
  assert.equal(isExpired('2026-11-30', new Date('2026-12-01T00:00:00Z')), true);
});
