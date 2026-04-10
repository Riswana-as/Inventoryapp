export const LOW_STOCK_THRESHOLD = 20;

const toQuantityNumber = (quantity) => {
  if (typeof quantity === "number") return quantity;
  if (typeof quantity === "string") {
    const match = quantity.match(/-?\d+(\.\d+)?/);
    if (match) return Number(match[0]);
    return 0;
  }
  const parsed = Number(quantity);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const isLowStock = (quantity) =>
  toQuantityNumber(quantity) <= LOW_STOCK_THRESHOLD;
