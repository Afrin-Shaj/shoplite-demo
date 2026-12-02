import { Router } from 'express';
import { listOrders, getOrder, createOrder, cancelOrder, updateStatus, priceOrder } from '../services/orders.js';
import { logger } from '../lib/logger.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(listOrders(req.query));
});

router.get('/:id', (req, res) => {
  const order = getOrder(req.params.id);
  res.json({ ...order, pricing: priceOrder(order, new Date(order.createdAt)) });
});

router.post('/', (req, res) => {
  const order = createOrder(req.body);
  logger.info('order created', { orderId: order.id, total: order.pricing.total });
  res.status(201).json(order);
});

router.post('/:id/cancel', (req, res) => {
  res.json(cancelOrder(req.params.id));
});

router.patch('/:id/status', (req, res) => {
  // TODO: only admins should be able to change order status
  res.json(updateStatus(req.params.id, req.body?.status));
});

export default router;
