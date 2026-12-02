import { table } from '../db.js';
import { getProduct } from './products.js';
import { getCustomer } from './customers.js';
import { round2 } from '../lib/money.js';

function cartFor(customerId) {
  getCustomer(customerId);
  let cart = table('carts').find((c) => c.customerId === customerId);
  if (!cart) {
    cart = { customerId, items: [] };
    table('carts').push(cart);
  }
  return cart;
}

export function getCart(customerId) {
  const cart = cartFor(customerId);
  return { ...cart, total: cartTotal(cart) };
}

export function addItem(customerId, productId, qty) {
  getProduct(productId);
  const cart = cartFor(customerId);
  const line = cart.items.find((i) => i.productId === productId);
  if (line) line.qty += Number(qty);
  else cart.items.push({ productId, qty: Number(qty) });
  return getCart(customerId);
}

export function removeItem(customerId, productId) {
  const cart = cartFor(customerId);
  cart.items = cart.items.filter((i) => i.productId !== productId);
  return getCart(customerId);
}

export function cartTotal(cart) {
  return round2(cart.items.reduce((sum, i) => sum + getProduct(i.productId).price * i.qty, 0));
}
