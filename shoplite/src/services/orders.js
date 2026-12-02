import { table, nextId } from '../db.js';
import { paginate } from '../lib/paginate.js';
import { notFound, badRequest, conflict } from '../lib/errors.js';
import { requireFields, positiveInt } from '../lib/validate.js';
import { round2, gst } from '../lib/money.js';
import { getProduct, findProduct } from './products.js';
import { getCustomer } from './customers.js';
import { applyCoupon } from './coupons.js';
import { reserve } from './inventory.js';

export function listOrders({ page, pageSize, status, customerId } = {}) {
  let items = table('orders');
  if (status) items = items.filter((o) => o.status === status);
  if (customerId) items = items.filter((o) => o.customerId === customerId);
  return paginate(items, { page, pageSize });
}

export function getOrder(id) {
  const order = table('orders').find((o) => o.id === id);
  if (!order) throw notFound('Order');
  return order;
}

export function priceOrder(order, now = new Date()) {
  const subtotal = round2(order.items.reduce((sum, i) => sum + findProduct(i.productId).price * i.qty, 0));
  const { discount, applied } = applyCoupon(subtotal, order.couponCode, now);
  const taxable = round2(subtotal - discount);
  const tax = gst(taxable);
  return { subtotal, discount, couponApplied: applied, tax, total: round2(taxable + tax) };
}

export function createOrder(body, now = new Date()) {
  requireFields(body, ['customerId', 'items']);
  getCustomer(body.customerId);
  if (!Array.isArray(body.items) || body.items.length === 0) throw badRequest('items must be a non-empty list');
  const items = body.items.map((i) => ({ productId: getProduct(i.productId).id, qty: positiveInt(i.qty, 'qty') }));
  items.forEach((i) => reserve(i.productId, i.qty));
  const order = {
    id: nextId('orders', 'O', 4),
    customerId: body.customerId,
    items,
    couponCode: body.couponCode ?? null,
    status: 'pending',
    createdAt: now.toISOString(),
  };
  table('orders').push(order);
  return { ...order, pricing: priceOrder(order, now) };
}

// Only pending or paid orders can be cancelled.
export function cancelOrder(id) {
  const order = getOrder(id);
  if (order.status === 'cancelled') throw conflict('Order is already cancelled');
  if (!['pending', 'paid'].includes(order.status)) throw conflict(`${order.status} orders cannot be cancelled`);
  order.status = 'cancelled';
  return order;
}

const NEXT = { pending: ['paid', 'cancelled'], paid: ['shipped', 'cancelled'], shipped: ['delivered'] };

export function updateStatus(id, status) {
  const order = getOrder(id);
  if (!(NEXT[order.status] || []).includes(status)) throw conflict(`Cannot move order from ${order.status} to ${status}`);
  order.status = status;
  if (status === 'delivered') order.deliveredAt = new Date().toISOString();
  return order;
}
