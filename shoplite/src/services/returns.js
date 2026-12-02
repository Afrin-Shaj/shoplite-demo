import { table, nextId } from '../db.js';
import { getOrder } from './orders.js';
import { daysBetween } from '../lib/dates.js';
import { conflict } from '../lib/errors.js';

// Customers can return a delivered order within 30 days of delivery.
const RETURN_WINDOW_DAYS = 30;

export const listReturns = () => table('returns');

export function requestReturn(orderId, reason, now = new Date()) {
  const order = getOrder(orderId);
  if (order.status !== 'delivered') throw conflict('Only delivered orders can be returned');
  const delivered = new Date(order.deliveredAt);
  const daysSince = daysBetween(delivered, now);
  if (daysSince > RETURN_WINDOW_DAYS) throw conflict('Return window has closed');
  const ret = { id: nextId('returns', 'RT'), orderId, reason, status: 'requested', requestedAt: now.toISOString() };
  table('returns').push(ret);
  return ret;
}
