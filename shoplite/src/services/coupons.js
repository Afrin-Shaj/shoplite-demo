import { table } from '../db.js';
import { isExpired } from '../lib/dates.js';
import { round2 } from '../lib/money.js';

export const getCoupon = (code) => table('coupons').find((c) => c.code === String(code).toUpperCase());

// Returns { discount, applied, reason }. A coupon needs subtotal >= minSubtotal and must not be expired.
export function applyCoupon(subtotal, code, now = new Date()) {
  if (!code) return { discount: 0, applied: false, reason: 'none' };
  const coupon = getCoupon(code);
  if (!coupon) return { discount: 0, applied: false, reason: 'unknown_code' };
  if (isExpired(coupon.expiresAt, now)) return { discount: 0, applied: false, reason: 'expired' };
  if (subtotal < coupon.minSubtotal) return { discount: 0, applied: false, reason: 'below_minimum' };
  const discount = coupon.type === 'percent' ? round2((subtotal * coupon.value) / 100) : Math.min(coupon.value, subtotal);
  return { discount, applied: true, reason: 'ok' };
}
