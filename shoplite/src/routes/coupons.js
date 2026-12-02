import { Router } from 'express';
import { getCoupon, applyCoupon } from '../services/coupons.js';
import { notFound } from '../lib/errors.js';

const router = Router();

router.get('/:code', (req, res) => {
  const coupon = getCoupon(req.params.code);
  if (!coupon) throw notFound('Coupon');
  res.json(coupon);
});

router.post('/:code/check', (req, res) => {
  res.json(applyCoupon(Number(req.body?.subtotal ?? 0), req.params.code));
});

export default router;
