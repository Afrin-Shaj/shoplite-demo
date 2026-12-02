import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, reset } from './helpers.js';
import { priceOrder } from '../src/services/orders.js';

let api;
before(async () => { api = await startServer(); });
after(() => api.close());
beforeEach(() => reset());

test('prices an order with GST', () => {
  const pricing = priceOrder({ items: [{ productId: 'P-001', qty: 1 }], couponCode: null });
  assert.equal(pricing.discount, 0);
  assert.equal(pricing.tax, Math.round(pricing.subtotal * 18) / 100);
  assert.equal(pricing.total, Math.round((pricing.subtotal + pricing.tax) * 100) / 100);
});

test('creates an order', async () => {
  const { status, body } = await api.call('POST', '/api/orders', { customerId: 'C-003', items: [{ productId: 'P-010', qty: 1 }] });
  assert.equal(status, 201);
  assert.equal(body.status, 'pending');
  assert.ok(body.pricing.total > 0);
});

test('rejects an order with no items', async () => {
  const { status } = await api.call('POST', '/api/orders', { customerId: 'C-003', items: [] });
  assert.equal(status, 400);
});

test('cancels a pending order', async () => {
  const created = await api.call('POST', '/api/orders', { customerId: 'C-003', items: [{ productId: 'P-010', qty: 1 }] });
  const { status, body } = await api.call('POST', `/api/orders/${created.body.id}/cancel`);
  assert.equal(status, 200);
  assert.equal(body.status, 'cancelled');
});
