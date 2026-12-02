export const GST_RATE = 0.18;

export const round2 = (n) => Math.round(n * 100) / 100;

export const gst = (amount, rate = GST_RATE) => round2(amount * rate);

export const formatINR = (n) =>
  '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
