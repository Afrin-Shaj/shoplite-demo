import express from 'express';
import { HttpError } from './lib/errors.js';
import { logger } from './lib/logger.js';
import products from './routes/products.js';
import categories from './routes/categories.js';
import customers from './routes/customers.js';
import orders from './routes/orders.js';
import coupons from './routes/coupons.js';
import inventory from './routes/inventory.js';
import invoices from './routes/invoices.js';
import shipping from './routes/shipping.js';
import carts from './routes/carts.js';
import returns from './routes/returns.js';
import reports from './routes/reports.js';

export function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.use('/api/products', products);
  app.use('/api/categories', categories);
  app.use('/api/customers', customers);
  app.use('/api/orders', orders);
  app.use('/api/coupons', coupons);
  app.use('/api/inventory', inventory);
  app.use('/api/invoices', invoices);
  app.use('/api/shipping', shipping);
  app.use('/api/carts', carts);
  app.use('/api/returns', returns);
  app.use('/api/reports', reports);

  app.use((req, res) => res.status(404).json({ error: 'Not found' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    logger.error('unhandled error', { path: req.path, error: err.message });
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
