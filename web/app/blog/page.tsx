const API_URL =
  process.env.INTERNAL_API_URL ||
  process.env.API_URL ||
  'http://localhost:4000';

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  content: string;
  author: string;
  published_date: string;
  status: string;
}

async function getBlogPosts() {
  try {
    const res = await fetch(`${API_URL}/api/v1/blog`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      return { data: [], meta: {} };
    }

    return res.json();
  } catch (error) {
    console.error('Failed to fetch blog posts:', error);
    return { data: [], meta: {} };
  }
}

export default async function BlogPage() {
  const { data: posts } = await getBlogPosts();

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold mb-8">Blog</h1>

      {posts.length === 0 ? (
        <div className="bg-gray-100 p-8 rounded-lg text-center">
          <p className="text-gray-600">No blog posts available</p>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post: BlogPost) => (
            <article
              key={post.id}
              className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition"
            >
              <a href={`/blog/${post.slug}`}>
                <h2 className="text-2xl font-semibold mb-2 hover:text-blue-600">
                  {post.title}
                </h2>
              </a>
              <div className="text-sm text-gray-600 mb-4">
                <span>By {post.author}</span>
                <span className="mx-2">•</span>
                <span>
                  {new Date(post.published_date).toLocaleDateString()}
                </span>
              </div>
              <p className="text-gray-700 line-clamp-3 mb-4">
                {post.content.replace(/<[^>]*>/g, '').substring(0, 200)}...
              </p>
              <a
                href={`/blog/${post.slug}`}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Read more →
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
