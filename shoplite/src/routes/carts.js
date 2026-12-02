import { Router } from 'express';
import { getCart, addItem, removeItem } from '../services/carts.js';

const router = Router();

router.get('/:customerId', (req, res) => {
  res.json(getCart(req.params.customerId));
});

router.post('/:customerId/items', (req, res) => {
  console.log('add to cart', req.params.customerId, req.body);
  res.status(201).json(addItem(req.params.customerId, req.body?.productId, req.body?.qty ?? 1));
});

router.delete('/:customerId/items/:productId', (req, res) => {
  res.json(removeItem(req.params.customerId, req.params.productId));
});

export default router;
