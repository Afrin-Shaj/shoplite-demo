import { Router } from 'express';
import { listReturns, requestReturn } from '../services/returns.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(listReturns());
});

router.post('/', (req, res) => {
  console.log('return requested', req.body);
  res.status(201).json(requestReturn(req.body?.orderId, req.body?.reason));
});

export default router;
