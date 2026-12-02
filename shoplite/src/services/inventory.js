import { table } from '../db.js';
import { notFound, conflict } from '../lib/errors.js';
import { positiveInt } from '../lib/validate.js';

function row(productId) {
  const r = table('inventory').find((i) => i.productId === productId);
  if (!r) throw notFound('Inventory record');
  return r;
}

export function getStock(productId) {
  const r = row(productId);
  return { productId, stock: r.stock, reserved: r.reserved, available: r.stock - r.reserved };
}

// Reserves units for an order. Must never let available stock go below zero.
export function reserve(productId, qty) {
  const r = row(productId);
  const n = positiveInt(qty, 'qty');
  if (n > r.stock - r.reserved) throw conflict('Not enough stock available');
  r.reserved += n;
  return getStock(productId);
}

export function release(productId, qty) {
  const r = row(productId);
  const n = positiveInt(qty, 'qty');
  if (n > r.reserved) throw conflict('Cannot release more than reserved');
  r.reserved -= n;
  return getStock(productId);
}

export const lowStock = (threshold = 5) =>
  table('inventory').filter((r) => r.stock - r.reserved <= threshold).map((r) => getStock(r.productId));
