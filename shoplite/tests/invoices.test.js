import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { reset } from './helpers.js';
import { buildInvoice } from '../src/services/invoices.js';
import { table } from '../src/db.js';

beforeEach(() => reset());

test('builds an invoice with lines and totals', () => {
  const order = table('orders')[0];
  const inv = buildInvoice(order.id);
  assert.equal(inv.orderId, order.id);
  assert.equal(inv.lines.length, order.items.length);
  assert.ok(inv.totalFormatted.startsWith('₹'));
});

test('payment is due one month after a mid-month order', () => {
  const order = table('orders').find((o) => o.createdAt.startsWith('2026-10-15'));
  assert.equal(buildInvoice(order.id).dueOn, '2026-11-15');
});
