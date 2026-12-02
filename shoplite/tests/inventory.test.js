import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { reset } from './helpers.js';
import { getStock, reserve, release } from '../src/services/inventory.js';
import { table } from '../src/db.js';

beforeEach(() => reset());

const stocked = () => table('inventory').find((r) => r.stock >= 8);

test('reserving reduces available stock', () => {
  const { productId, stock } = stocked();
  assert.equal(reserve(productId, 3).available, stock - 3);
});

test('releasing gives stock back', () => {
  const { productId, stock } = stocked();
  reserve(productId, 3);
  assert.equal(release(productId, 3).available, stock);
});

test('cannot reserve more than is available', () => {
  const { productId, stock } = stocked();
  assert.throws(() => reserve(productId, stock + 1), { status: 409 });
  assert.equal(getStock(productId).available, stock);
});

test('rejects a non-positive quantity', () => {
  assert.throws(() => reserve(stocked().productId, 0), { status: 400 });
});
