import { table } from '../db.js';
import { notFound } from '../lib/errors.js';

export function listCategories() {
  const products = table('products').filter((p) => !p.deleted);
  return table('categories').map((c) => ({
    ...c,
    productCount: products.filter((p) => p.categoryId === c.id).length,
  }));
}

export function getCategory(id) {
  const category = table('categories').find((c) => c.id === id);
  if (!category) throw notFound('Category');
  return category;
}
