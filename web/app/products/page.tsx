import { Product } from '@kobizo/shared';
import ProductCard from '@/components/ProductCard';
import ProductFilters from '@/components/ProductFilters';

const API_URL =
  process.env.INTERNAL_API_URL ||
  process.env.API_URL ||
  'http://localhost:4000';

async function getProducts(searchParams: {
  page?: string;
  limit?: string;
  q?: string;
  minPrice?: string;
  maxPrice?: string;
}) {
  const params = new URLSearchParams();
  if (searchParams.page) params.append('page', searchParams.page);
  if (searchParams.limit) params.append('limit', searchParams.limit);
  if (searchParams.q) params.append('q', searchParams.q);
  if (searchParams.minPrice) params.append('minPrice', searchParams.minPrice);
  if (searchParams.maxPrice) params.append('maxPrice', searchParams.maxPrice);

  const res = await fetch(`${API_URL}/api/v1/products?${params.toString()}`, {
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error('Failed to fetch products');
  }

  return res.json();
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: {
    page?: string;
    limit?: string;
    q?: string;
    minPrice?: string;
    maxPrice?: string;
  };
}) {
  const { data: products, meta } = await getProducts(searchParams);
  const currentPage = parseInt(searchParams.page || '1');
  const totalPages = Math.ceil(
    (meta?.filter_count || 0) / parseInt(searchParams.limit || '10')
  );

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Products</h1>

      <ProductFilters />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {products.length === 0 ? (
          <p className="col-span-full text-center text-gray-500 py-12">
            No products found
          </p>
        ) : (
          products.map((product: Product) => (
            <ProductCard key={product.id} product={product} />
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {currentPage > 1 && (
            <a
              href={`/products?page=${currentPage - 1}${searchParams.q ? `&q=${searchParams.q}` : ''}${searchParams.minPrice ? `&minPrice=${searchParams.minPrice}` : ''}${searchParams.maxPrice ? `&maxPrice=${searchParams.maxPrice}` : ''}`}
              className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
            >
              Previous
            </a>
          )}
          <span className="px-4 py-2">
            Page {currentPage} of {totalPages}
          </span>
          {currentPage < totalPages && (
            <a
              href={`/products?page=${currentPage + 1}${searchParams.q ? `&q=${searchParams.q}` : ''}${searchParams.minPrice ? `&minPrice=${searchParams.minPrice}` : ''}${searchParams.maxPrice ? `&maxPrice=${searchParams.maxPrice}` : ''}`}
              className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
            >
              Next
            </a>
          )}
        </div>
      )}
    </div>
  );
}
