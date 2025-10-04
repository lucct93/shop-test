import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProductCard from '@/components/ProductCard';
import { useCartStore } from '@/lib/store';

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

// Mock fetch
global.fetch = jest.fn();

describe('ProductCard', () => {
  const mockProduct = {
    id: 1,
    name: 'Test Product',
    slug: 'test-product',
    price: 29.99,
    description: 'Test description',
    stock_quantity: 10,
    status: 'published' as const,
  };

  beforeEach(() => {
    useCartStore.setState({ items: [] });
    (global.fetch as jest.Mock).mockClear();
  });

  it('renders product information correctly', () => {
    render(<ProductCard product={mockProduct} />);

    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('$29.99')).toBeInTheDocument();
    expect(screen.getByText('Test description')).toBeInTheDocument();
    expect(screen.getByText('10 in stock')).toBeInTheDocument();
  });

  it('shows out of stock message when stock is 0', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
    });

    const outOfStockProduct = { ...mockProduct, stock_quantity: 0 };
    render(<ProductCard product={outOfStockProduct} />);

    expect(screen.getByText('Out of stock')).toBeInTheDocument();

    await waitFor(() => {
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });
  });

  it('redirects to login when not authenticated', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
    });

    const user = userEvent.setup();
    delete (window as { location?: { href: string } }).location;
    (window as { location: { href: string } }).location = { href: '' };

    render(<ProductCard product={mockProduct} />);

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /add to cart/i })
      ).not.toBeDisabled();
    });

    const addButton = screen.getByRole('button', { name: /add to cart/i });
    await user.click(addButton);

    await waitFor(() => {
      expect(window.location.href).toBe('/login');
    });
  });

  it('adds product to cart when authenticated', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
    });

    const user = userEvent.setup();
    render(<ProductCard product={mockProduct} />);

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /add to cart/i })
      ).not.toBeDisabled();
    });

    const addButton = screen.getByRole('button', { name: /add to cart/i });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByText('Added!')).toBeInTheDocument();
    });

    const cartItems = useCartStore.getState().items;
    expect(cartItems).toHaveLength(1);
    expect(cartItems[0]).toMatchObject({
      productId: 1,
      name: 'Test Product',
      price: 29.99,
      quantity: 1,
    });
  });
});
