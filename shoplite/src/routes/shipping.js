import { Router } from 'express';
import { quote } from '../services/shipping.js';

const router = Router();

router.post('/quote', (req, res) => {
  console.log('shipping quote', req.body);
  res.json(quote({ subtotal: Number(req.body?.subtotal ?? 0), pincode: req.body?.pincode, express: Boolean(req.body?.express) }));
});

export default router;
