// Page numbers start at 1. pageSize is capped at 100.
export function paginate(items, { page = 1, pageSize = 10 } = {}) {
  const p = Math.max(1, Number(page) || 1);
  const size = Math.min(100, Math.max(1, Number(pageSize) || 10));
  const start = (p - 1) * size;
  return {
    page: p,
    pageSize: size,
    total: items.length,
    totalPages: Math.ceil(items.length / size),
    items: items.slice(start, start + size),
  };
}
