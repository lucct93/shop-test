export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <h1 className="text-4xl font-bold mb-4">Welcome to Kobizo</h1>
      <p className="text-xl text-gray-600 mb-8">
        Your one-stop shop for quality products
      </p>
      <div className="flex gap-4">
        <a
          href="/products"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
        >
          Browse Products
        </a>
        <a
          href="/blog"
          className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 transition"
        >
          Read Blog
        </a>
      </div>
    </div>
  );
}
