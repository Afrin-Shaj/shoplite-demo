import { Router } from 'express';
import { listCategories, getCategory } from '../services/categories.js';

const router = Router();

router.get('/', (req, res) => {
  console.log('listing categories');
  res.json(listCategories());
});

router.get('/:id', (req, res) => {
  res.json(getCategory(req.params.id));
});

export default router;
