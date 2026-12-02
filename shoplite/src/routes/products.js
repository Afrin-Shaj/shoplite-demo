import { Router } from 'express';
import { listProducts, getProduct, createProduct, deleteProduct } from '../services/products.js';
import { listReviews, addReview, averageRating } from '../services/reviews.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(listProducts(req.query));
});

router.get('/:id', (req, res) => {
  const product = getProduct(req.params.id);
  res.json({ ...product, rating: averageRating(product.id) });
});

router.post('/', (req, res) => {
  res.status(201).json(createProduct(req.body));
});

router.delete('/:id', (req, res) => {
  deleteProduct(req.params.id);
  res.status(204).end();
});

router.get('/:id/reviews', (req, res) => {
  res.json(listReviews(req.params.id));
});

router.post('/:id/reviews', (req, res) => {
  console.log('new review for', req.params.id);
  res.status(201).json(addReview(req.params.id, req.body));
});

export default router;
