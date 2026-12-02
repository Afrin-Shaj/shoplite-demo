import { getOrder, priceOrder } from './orders.js';
import { getCustomer } from './customers.js';
import { findProduct } from './products.js';
import { addMonths, toISODate } from '../lib/dates.js';
import { formatINR } from '../lib/money.js';

// Payment is due one calendar month after the order date (clamped to the last day of that month).
export function buildInvoice(orderId) {
  const order = getOrder(orderId);
  const customer = getCustomer(order.customerId);
  const pricing = priceOrder(order, new Date(order.createdAt));
  return {
    invoiceNo: `INV-${order.id.slice(2)}`,
    orderId: order.id,
    billTo: { name: customer.name, email: customer.email, city: customer.city },
    lines: order.items.map((i) => {
      const p = findProduct(i.productId);
      return { productId: p.id, name: p.name, qty: i.qty, unitPrice: p.price, amount: p.price * i.qty };
    }),
    ...pricing,
    totalFormatted: formatINR(pricing.total),
    issuedOn: toISODate(order.createdAt),
    dueOn: toISODate(addMonths(order.createdAt, 1)),
  };
}
