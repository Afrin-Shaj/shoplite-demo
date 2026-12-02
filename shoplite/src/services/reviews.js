import { table, nextId } from '../db.js';
import { getProduct } from './products.js';
import { getCustomer } from './customers.js';
import { badRequest } from '../lib/errors.js';
import { requireFields } from '../lib/validate.js';
import { round2 } from '../lib/money.js';

export const listReviews = (productId) => table('reviews').filter((r) => r.productId === productId);

// Ratings are whole numbers from 1 to 5.
export function addReview(productId, body) {
  getProduct(productId);
  requireFields(body, ['customerId', 'rating']);
  getCustomer(body.customerId);
  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw badRequest('rating must be a whole number from 1 to 5');
  const review = {
    id: nextId('reviews', 'R'),
    productId,
    customerId: body.customerId,
    rating,
    comment: body.comment ?? '',
  };
  table('reviews').push(review);
  return review;
}

export function averageRating(productId) {
  const ratings = listReviews(productId).map((r) => r.rating);
  if (ratings.length === 0) return 0;
  return round2(ratings.reduce((a, b) => a + b, 0) / ratings.length);
}
