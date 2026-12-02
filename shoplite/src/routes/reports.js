import { Router } from 'express';
import { salesSummary, topRated, restockList } from '../services/reports.js';

const router = Router();

router.get('/sales', (req, res) => {
  res.json(salesSummary());
});

router.get('/top-rated', (req, res) => {
  res.json(topRated(Number(req.query.limit ?? 5)));
});

router.get('/restock', (req, res) => {
  res.json(restockList());
});

export default router;
