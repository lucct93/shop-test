'use client';

import { useCartStore } from '@/lib/store';
import { useEffect, useState } from 'react';

export default function CartCount() {
  const [totalItems, setTotalItems] = useState(0);
  const items = useCartStore((state) => state.items);

  useEffect(() => {
    // Only update on client side to avoid hydration mismatch
    const total = items.reduce((sum, item) => sum + item.quantity, 0);
    setTotalItems(total);
  }, [items]);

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
