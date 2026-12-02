import { Router } from 'express';
import { getStock, reserve, release, lowStock } from '../services/inventory.js';

const router = Router();

router.get('/low-stock', (req, res) => {
  res.json(lowStock(Number(req.query.threshold ?? 5)));
});

router.get('/:productId', (req, res) => {
  res.json(getStock(req.params.productId));
});

router.post('/:productId/reserve', (req, res) => {
  res.json(reserve(req.params.productId, req.body?.qty));
});

router.post('/:productId/release', (req, res) => {
  res.json(release(req.params.productId, req.body?.qty));
});

export default router;
