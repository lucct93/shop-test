'use client';

import { Product } from '@kobizo/shared';
import { useCartStore } from '@/lib/store';
import { useState, useEffect } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          credentials: 'include',
        });
        setIsAuthenticated(res.ok);
      } catch {
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }
    addItem({
      productId: product.id,
      name: product.name,
      price: Number(product.price),
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="border rounded-lg p-6 hover:shadow-lg transition">
      <h3 className="text-xl font-semibold mb-2">{product.name}</h3>
      <p className="text-2xl font-bold text-blue-600 mb-3">
        ${Number(product.price).toFixed(2)}
      </p>
      <p className="text-gray-600 mb-4 line-clamp-3">{product.description}</p>
      <div className="flex items-center justify-between">
        <span
          className={`text-sm ${product.stock_quantity > 0 ? 'text-green-600' : 'text-red-600'}`}
        >
          {product.stock_quantity > 0
            ? `${product.stock_quantity} in stock`
            : 'Out of stock'}
        </span>
        <button
          onClick={handleAddToCart}
          disabled={product.stock_quantity === 0 || loading}
          className={`px-4 py-2 rounded ${
            product.stock_quantity > 0 && !loading
              ? added
                ? 'bg-green-600 text-white'
                : 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {loading ? 'Loading...' : added ? 'Added!' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
