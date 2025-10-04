import { Product, CheckoutItem, StockError } from '../../../shared/types';

export const checkStock = (
  items: CheckoutItem[],
  products: Product[]
): { valid: boolean; errors: StockError[] } => {
  const errors: StockError[] = [];
  const productMap = new Map(products.map((p) => [p.id, p]));

  for (const item of items) {
    const product = productMap.get(item.productId);

    if (!product) {
      errors.push({
        productId: item.productId,
        available: 0,
        requested: item.qty,
      });
      continue;
    }

    if (product.stock_quantity < item.qty) {
      errors.push({
        productId: item.productId,
        available: product.stock_quantity,
        requested: item.qty,
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};
