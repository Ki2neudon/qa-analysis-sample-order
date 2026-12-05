// F-04 金額計算
export const DISCOUNT_THRESHOLD = 10000; // 小計がこの金額以上で割引
export const DISCOUNT_RATE = 0.05;
export const TAX_RATE = 0.1;
export const FREE_SHIPPING_THRESHOLD = 5000; // 税込金額がこの金額以上で送料無料
export const SHIPPING_FEE = 500;

export function calcSubtotal(lines) {
  return lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
}

export function calcDiscount(subtotal) {
  if (subtotal > DISCOUNT_THRESHOLD) {
    return Math.floor(subtotal * DISCOUNT_RATE);
  }
  return 0;
}

export function calcTax(taxableAmount) {
  return Math.round(taxableAmount * TAX_RATE);
}

export function calcShipping(subtotal, taxIncludedAmount) {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}

export function calcOrderAmount(lines) {
  const subtotal = calcSubtotal(lines);
  const discount = calcDiscount(subtotal);
  const tax = calcTax(subtotal - discount);
  const taxIncluded = subtotal - discount + tax;
  const shippingFee = calcShipping(subtotal, taxIncluded);
  const total = taxIncluded + shippingFee;
  return { subtotal, discount, tax, shippingFee, total };
}
