import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, reset } from './helpers.js';

let api;
before(async () => { api = await startServer(); });
after(() => api.close());
beforeEach(() => reset());

test('lists the first page of products', async () => {
  const { status, body } = await api.call('GET', '/api/products?pageSize=10');
  assert.equal(status, 200);
  assert.equal(body.page, 1);
  assert.equal(body.items.length, 10);
  assert.equal(body.items[0].id, 'P-001');
});

test('second page continues where the first page ended', async () => {
  const { body } = await api.call('GET', '/api/products?page=2&pageSize=10');
  assert.equal(body.items[0].id, 'P-011');
});

test('filters by category', async () => {
  const { body } = await api.call('GET', '/api/products?category=cat-5&pageSize=50');
  assert.ok(body.items.length > 0);
  assert.ok(body.items.every((p) => p.categoryId === 'cat-5'));
});

test('returns 404 for an unknown product', async () => {
  const { status } = await api.call('GET', '/api/products/P-999');
  assert.equal(status, 404);
});

test('creates a product', async () => {
  const { status, body } = await api.call('POST', '/api/products', { name: 'Desk Lamp', price: 899, categoryId: 'cat-3' });
  assert.equal(status, 201);
  assert.equal(body.id, 'P-037');
});

test('rejects a product without a price', async () => {
  const { status } = await api.call('POST', '/api/products', { name: 'Desk Lamp', categoryId: 'cat-3' });
  assert.equal(status, 400);
});
