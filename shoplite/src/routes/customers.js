import { Router } from 'express';
import { listCustomers, getCustomer, createCustomer } from '../services/customers.js';
import { listOrders } from '../services/orders.js';
import { logger } from '../lib/logger.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(listCustomers(req.query));
});

router.get('/:id', (req, res) => {
  res.json(getCustomer(req.params.id));
});

router.get('/:id/orders', (req, res) => {
  getCustomer(req.params.id);
  res.json(listOrders({ ...req.query, customerId: req.params.id }));
});

router.post('/', (req, res) => {
  const customer = createCustomer(req.body);
  logger.info('customer created', { customerId: customer.id });
  res.status(201).json(customer);
});

export default router;
