import { checkStock } from '../service';
import { Product, CheckoutItem } from '../../../../shared/types';

describe('checkStock', () => {
  const mockProducts: Product[] = [
    {
      id: 1,
      name: 'Product A',
      slug: 'product-a',
      price: 99.99,
      description: 'Test product',
      stock_quantity: 10,
      status: 'published',
    },
    {
      id: 2,
      name: 'Product B',
      slug: 'product-b',
      price: 49.99,
      description: 'Test product',
      stock_quantity: 5,
      status: 'published',
    },
    {
      id: 3,
      name: 'Product C',
      slug: 'product-c',
      price: 29.99,
      description: 'Test product',
      stock_quantity: 0,
      status: 'published',
    },
  ];

  it('should return valid when all items have sufficient stock', () => {
    const items: CheckoutItem[] = [
      { productId: 1, qty: 5 },
      { productId: 2, qty: 3 },
    ];

    const result = checkStock(items, mockProducts);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should return errors when item has insufficient stock', () => {
    const items: CheckoutItem[] = [{ productId: 1, qty: 15 }];

    const result = checkStock(items, mockProducts);

    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toEqual({
      productId: 1,
      available: 10,
      requested: 15,
    });
  });

  it('should return errors when item is out of stock', () => {
    const items: CheckoutItem[] = [{ productId: 3, qty: 1 }];

    const result = checkStock(items, mockProducts);

    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toEqual({
      productId: 3,
      available: 0,
      requested: 1,
    });
  });

  it('should return errors when product does not exist', () => {
    const items: CheckoutItem[] = [{ productId: 999, qty: 1 }];

    const result = checkStock(items, mockProducts);

    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toEqual({
      productId: 999,
      available: 0,
      requested: 1,
    });
  });

  it('should handle multiple items with mixed stock availability', () => {
    const items: CheckoutItem[] = [
      { productId: 1, qty: 5 },
      { productId: 2, qty: 10 },
      { productId: 3, qty: 1 },
    ];

    const result = checkStock(items, mockProducts);

    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(2);
    expect(result.errors).toContainEqual({
      productId: 2,
      available: 5,
      requested: 10,
    });
    expect(result.errors).toContainEqual({
      productId: 3,
      available: 0,
      requested: 1,
    });
  });

  it('should validate each item independently for duplicate product IDs', () => {
    const items: CheckoutItem[] = [
      { productId: 1, qty: 5 },
      { productId: 1, qty: 5 },
    ];

    const result = checkStock(items, mockProducts);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should return valid for zero quantity request', () => {
    const items: CheckoutItem[] = [];

    const result = checkStock(items, mockProducts);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
});
