// In-memory store seeded from src/data/*.json. reset() restores the seed (used by tests).
import { readFileSync } from 'node:fs';

const TABLES = ['categories', 'products', 'customers', 'orders', 'coupons', 'inventory', 'reviews', 'returns', 'carts'];

const load = (name) => JSON.parse(readFileSync(new URL(`./data/${name}.json`, import.meta.url), 'utf8'));

let state = {};

export function reset() {
  state = Object.fromEntries(TABLES.map((t) => [t, load(t)]));
}

export function table(name) {
  if (!state[name]) throw new Error(`Unknown table: ${name}`);
  return state[name];
}

export function nextId(name, prefix, width = 3) {
  const max = table(name).reduce((m, row) => Math.max(m, Number(String(row.id).split('-')[1]) || 0), 0);
  return `${prefix}-${String(max + 1).padStart(width, '0')}`;
}

reset();
