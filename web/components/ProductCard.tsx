import { Product } from '@kobizo/shared';

export default function ProductCard({ product }: { product: Product }) {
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
          disabled={product.stock_quantity === 0}
          className={`px-4 py-2 rounded ${
            product.stock_quantity > 0
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
