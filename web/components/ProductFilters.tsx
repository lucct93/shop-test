'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useState } from 'react';

export default function ProductFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const params = new URLSearchParams();
    if (search) params.append('q', search);
    if (minPrice) params.append('minPrice', minPrice);
    if (maxPrice) params.append('maxPrice', maxPrice);

    router.push(`/products?${params.toString()}`);
  };

  const handleReset = () => {
    setSearch('');
    setMinPrice('');
    setMaxPrice('');
    router.push('/products');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-gray-50 p-6 rounded-lg mb-6 flex flex-wrap gap-4 items-end"
    >
      <div className="flex-1 min-w-[200px]">
        <label className="block text-sm font-medium mb-2">Search</label>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      <div className="w-32">
        <label className="block text-sm font-medium mb-2">Min Price</label>
        <input
          type="number"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          placeholder="0"
          min="0"
          step="0.01"
          className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      <div className="w-32">
        <label className="block text-sm font-medium mb-2">Max Price</label>
        <input
          type="number"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="1000"
          min="0"
          step="0.01"
          className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      <button
        type="submit"
        className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
      >
        Apply Filters
      </button>

      <button
        type="button"
        onClick={handleReset}
        className="px-6 py-2 bg-gray-200 rounded hover:bg-gray-300 transition"
      >
        Reset
      </button>
    </form>
  );
}
