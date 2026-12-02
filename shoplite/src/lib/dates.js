const DAY_MS = 24 * 60 * 60 * 1000;

export const addDays = (date, n) => new Date(new Date(date).getTime() + n * DAY_MS);

export function addMonths(date, n) {
  const d = new Date(date);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d;
}

// A coupon is valid through the whole of its expiry date (expiresAt is a YYYY-MM-DD date).
export const isExpired = (expiresAt, now = new Date()) => new Date(expiresAt) < now;

export const daysBetween = (a, b) => Math.floor((new Date(b) - new Date(a)) / DAY_MS);

export const toISODate = (d) => new Date(d).toISOString().slice(0, 10);
