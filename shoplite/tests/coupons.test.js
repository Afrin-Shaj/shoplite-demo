import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyCoupon } from '../src/services/coupons.js';

const now = new Date('2026-11-25T10:00:00Z');

test('applies a percentage coupon', () => {
  assert.deepEqual(applyCoupon(5000, 'SAVE20', now), { discount: 1000, applied: true, reason: 'ok' });
});

test('applies a flat coupon', () => {
  assert.deepEqual(applyCoupon(300, 'WELCOME50', now), { discount: 50, applied: true, reason: 'ok' });
});

test('codes are case-insensitive', () => {
  assert.equal(applyCoupon(5000, 'save20', now).applied, true);
});

test('rejects a coupon below its minimum spend', () => {
  assert.equal(applyCoupon(1500, 'SAVE20', now).reason, 'below_minimum');
});

test('rejects an expired coupon', () => {
  assert.equal(applyCoupon(2000, 'FESTIVE15', now).reason, 'expired');
});

test('a coupon still works on its expiry date', () => {
  const lastDay = new Date('2026-11-30T15:00:00Z');
  assert.equal(applyCoupon(1000, 'SAVE10', lastDay).applied, true);
});
