export const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
export const NEW_ARRIVAL_DISCOUNT_PERCENT = 10;
export const FLAT_DISCOUNT_AMOUNT = 300;

export function isNewArrival(product) {
  if (!product?.created_at) return false;
  return Date.now() - new Date(product.created_at).getTime() < THIRTY_DAYS_MS;
}

// Returns the per-unit discounted price + display info for one product.
export function getDiscountedPrice(product) {
  const price = Number(product?.price || 0);
  const newArrival = isNewArrival(product);

  if (newArrival) {
    const discountAmount = Math.round(((price * NEW_ARRIVAL_DISCOUNT_PERCENT) / 100) * 100) / 100;
    return {
      originalPrice: price,
      discountedPrice: Math.round((price - discountAmount) * 100) / 100,
      discountAmount,
      discountLabel: `${NEW_ARRIVAL_DISCOUNT_PERCENT}% OFF`,
      isNewArrival: true,
    };
  }

  const discountAmount = Math.min(FLAT_DISCOUNT_AMOUNT, price);
  return {
    originalPrice: price,
    discountedPrice: Math.max(Math.round((price - FLAT_DISCOUNT_AMOUNT) * 100) / 100, 0),
    discountAmount,
    discountLabel: `₹${FLAT_DISCOUNT_AMOUNT} OFF`,
    isNewArrival: false,
  };
}