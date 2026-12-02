import { table, nextId } from '../db.js';
import { paginate } from '../lib/paginate.js';
import { notFound, badRequest } from '../lib/errors.js';
import { requireFields } from '../lib/validate.js';

export function listProducts({ page, pageSize, category } = {}) {
  let items = table('products').filter((p) => !p.deleted);
  if (category) items = items.filter((p) => p.categoryId === category);
  // TODO: support ?q= search by product name
  return paginate(items, { page, pageSize });
}

export function getProduct(id) {
  const product = table('products').find((p) => p.id === id && !p.deleted);
  if (!product) throw notFound('Product');
  return product;
}

// Like getProduct but also returns soft-deleted products, so existing orders keep pricing.
export function findProduct(id) {
  const product = table('products').find((p) => p.id === id);
  if (!product) throw notFound('Product');
  return product;
}

export function createProduct(body) {
  requireFields(body, ['name', 'price', 'categoryId']);
  const price = Number(body.price);
  if (!(price > 0)) throw badRequest('price must be greater than 0');
  const product = { id: nextId('products', 'P'), name: body.name, categoryId: body.categoryId, price, deleted: false };
  table('products').push(product);
  return product;
}

export function deleteProduct(id) {
  const products = table('products');
  const product = products.find((p) => p.id === id && !p.deleted);
  if (!product) throw notFound('Product');
  product.deleted = true; // soft delete: orders still reference this product
}
