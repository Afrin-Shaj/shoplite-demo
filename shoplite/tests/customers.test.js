import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, reset } from './helpers.js';

let api;
before(async () => { api = await startServer(); });
after(() => api.close());
beforeEach(() => reset());

test('gets a customer by id', async () => {
  const { status, body } = await api.call('GET', '/api/customers/C-001');
  assert.equal(status, 200);
  assert.equal(body.name, 'Aarav Iyer');
});

test('creates a customer', async () => {
  const { status, body } = await api.call('POST', '/api/customers', { name: 'Leela Rao', email: 'leela.rao@example.com' });
  assert.equal(status, 201);
  assert.equal(body.id, 'C-025');
});

test('rejects a duplicate email', async () => {
  const { status } = await api.call('POST', '/api/customers', { name: 'Copy', email: 'aarav.iyer@example.com' });
  assert.equal(status, 409);
});

test('rejects an invalid email', async () => {
  const { status } = await api.call('POST', '/api/customers', { name: 'Bad', email: 'not-an-email' });
  assert.equal(status, 400);
});
