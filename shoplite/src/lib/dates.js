const DAY_MS = 24 * 60 * 60 * 1000;

export const addDays = (date, n) => new Date(new Date(date).getTime() + n * DAY_MS);

export function addMonths(date, n) {
  const d = new Date(date);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay));
  return d;
}

// A coupon is valid through the whole of its expiry date (expiresAt is a YYYY-MM-DD date).
export const isExpired = (expiresAt, now = new Date()) => new Date(expiresAt).getTime() + DAY_MS <= new Date(now).getTime();

export const daysBetween = (a, b) => Math.floor((new Date(b) - new Date(a)) / DAY_MS);

export const toISODate = (d) => new Date(d).toISOString().slice(0, 10);
