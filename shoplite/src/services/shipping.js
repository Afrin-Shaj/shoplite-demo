// Shipping rules: free shipping on orders of ₹999 or more, otherwise ₹49. Express adds ₹99.
const FREE_SHIPPING_FROM = 999;
const STANDARD_FEE = 49;
const EXPRESS_FEE = 99;

const ZONE_DAYS = { 1: 3, 2: 4, 3: 4, 4: 3, 5: 2, 6: 2, 7: 5, 8: 5 };

export function quote({ subtotal, pincode, express = false }) {
  const base = subtotal >= FREE_SHIPPING_FROM ? 0 : STANDARD_FEE;
  const fee = base + (express ? EXPRESS_FEE : 0);
  const zone = Number(String(pincode ?? '').charAt(0));
  const days = (ZONE_DAYS[zone] ?? 6) - (express ? 1 : 0);
  // FIXME: pincodes are not validated, '0' and letters fall through to 6 days
  return { fee, freeShipping: base === 0, estimatedDays: days };
}
