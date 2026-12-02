import { Router } from 'express';
import { buildInvoice } from '../services/invoices.js';

const router = Router();

router.get('/:orderId', (req, res) => {
  res.json(buildInvoice(req.params.orderId));
});

// TODO: GET /:orderId.pdf
export default router;
