'use client';

import { useCartStore } from '@/lib/store';
import { useEffect, useState } from 'react';

export default function CartCount() {
  const [mounted, setMounted] = useState(false);
  const getTotalItems = useCartStore((state) => state.getTotalItems);
  const totalItems = getTotalItems();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <a href="/cart" className="relative hover:text-gray-300">
      <span className="text-white">Cart</span>
      {totalItems > 0 && (
        <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
          {totalItems}
        </span>
      )}
    </a>
  );
}
