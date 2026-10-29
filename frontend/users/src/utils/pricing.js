// Kept so any file that still imports these keeps working.
// They are no longer used to calculate prices.
export const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
export const NEW_ARRIVAL_DISCOUNT_PERCENT = 10;
export const FLAT_DISCOUNT_AMOUNT = 300;

export function isNewArrival(product) {
  if (!product?.created_at) return false;
  return Date.now() - new Date(product.created_at).getTime() < THIRTY_DAYS_MS;
}

// Prices are now calculated by the backend from the sales set in the admin
// dashboard. This function only reads what the backend sent:
//   original_price, final_price, discount_label, sale_name
// If a product has no sale, or is an old cart item saved before this change
// (so it has no final_price), it shows the normal list price.
export function getDiscountedPrice(product) {
  const originalPrice = Number(product?.original_price ?? product?.price ?? 0);
  const discountedPrice = Number(product?.final_price ?? originalPrice);
  const discountAmount = Math.max(originalPrice - discountedPrice, 0);
  const hasDiscount = discountAmount > 0;

  return {
    originalPrice,
    discountedPrice,
    discountAmount,
    discountLabel: hasDiscount ? product?.discount_label || null : null,
    hasDiscount,
    saleName: hasDiscount ? product?.sale_name || null : null,
    isNewArrival: isNewArrival(product),
  };
}