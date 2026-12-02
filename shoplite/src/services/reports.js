import { table } from '../db.js';
import { priceOrder } from './orders.js';
import { averageRating } from './reviews.js';
import { lowStock } from './inventory.js';
import { round2 } from '../lib/money.js';

export function salesSummary() {
  const counted = table('orders').filter((o) => o.status !== 'cancelled');
  const revenue = round2(counted.reduce((sum, o) => sum + priceOrder(o, new Date(o.createdAt)).total, 0));
  const byStatus = {};
  for (const o of table('orders')) byStatus[o.status] = (byStatus[o.status] ?? 0) + 1;
  return { orders: counted.length, revenue, averageOrderValue: counted.length ? round2(revenue / counted.length) : 0, byStatus };
}

export function topRated(limit = 5) {
  return table('products')
    .filter((p) => !p.deleted)
    .map((p) => ({ productId: p.id, name: p.name, rating: averageRating(p.id) }))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit);
}

export const restockList = () => lowStock(5);

// TODO: CSV export of salesSummary for the finance team
