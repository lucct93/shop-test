'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import CartCount from './CartCount';
import { useCartStore } from '@/lib/store';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function Header() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const clearCart = useCartStore((state) => state.clearCart);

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

  const handleLogout = async () => {
    await fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    }).catch((err) => console.error('Logout API failed:', err));
    clearCart();
    localStorage.removeItem('cart-storage');
    window.location.href = '/';
  };

  return (
    <header className="bg-gray-900 text-white">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <a href="/" className="flex items-center gap-3">
            <Image src="/logo.svg" alt="Kobizo Logo" width={128} height={32} />
          </a>
          <div className="flex gap-6 items-center">
            <a href="/" className="hover:text-gray-300">
              Home
            </a>
            <a href="/products" className="hover:text-gray-300">
              Products
            </a>
            <a href="/blog" className="hover:text-gray-300">
              Blog
            </a>
            <CartCount />
            {!loading && (
              <>
                {isAuthenticated ? (
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-red-600 rounded hover:bg-red-700"
                  >
                    Logout
                  </button>
                ) : (
                  <a
                    href="/login"
                    className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700"
                  >
                    Login
                  </a>
                )}
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
