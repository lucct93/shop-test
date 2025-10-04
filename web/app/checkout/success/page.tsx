'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-green-100 p-8 rounded-lg text-center">
        <div className="mb-6">
          <svg
            className="w-20 h-20 text-green-600 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-green-800 mb-4">
          Payment Successful!
        </h1>
        <p className="text-gray-700 mb-2">
          Your order has been placed successfully.
        </p>
        {orderId && (
          <p className="text-gray-600 mb-8">
            Order ID: <span className="font-mono font-semibold">{orderId}</span>
          </p>
        )}
        <a
          href="/products"
          className="inline-block px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
        >
          Back to Products
        </a>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
