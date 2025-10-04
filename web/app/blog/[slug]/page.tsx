import { BlogPost } from '@kobizo/shared';

const API_URL =
  process.env.INTERNAL_API_URL ||
  process.env.API_URL ||
  'http://localhost:4000';

async function getBlogPost(slug: string) {
  const res = await fetch(`${API_URL}/api/v1/blog/${slug}`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    return null;
  }

  return res.json();
}

async function getAllBlogSlugs() {
  try {
    const res = await fetch(`${API_URL}/api/v1/blog`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      return [];
    }

    const { data } = await res.json();
    return data.map((post: BlogPost) => post.slug);
  } catch (error) {
    console.warn('Failed to fetch blog slugs during build:', error);
    return [];
  }
}

export async function generateStaticParams() {
  if (process.env.SKIP_BUILD_STATIC_GENERATION) {
    return [];
  }
  const slugs = await getAllBlogSlugs();
  return slugs.map((slug: string) => ({ slug }));
}

export const dynamicParams = true;

export const revalidate = 60;

export default async function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = await getBlogPost(params.slug);

  if (!post) {
    return (
      <div className="text-center py-12">
        <h1 className="text-3xl font-bold mb-4">Post Not Found</h1>
        <p className="text-gray-600 mb-8">
          The blog post you are looking for does not exist.
        </p>
        <a href="/blog" className="text-blue-600 hover:underline">
          Back to Blog
        </a>
      </div>
    );
  }

  return (
    <article className="max-w-3xl mx-auto">
      <a
        href="/blog"
        className="text-blue-600 hover:underline mb-4 inline-block"
      >
        ← Back to Blog
      </a>

      <h1 className="text-4xl font-bold mb-4">{post.title}</h1>

      <div className="flex items-center gap-4 text-gray-600 mb-8">
        <span>{post.author}</span>
        <span>•</span>
        <time>{new Date(post.published_date).toLocaleDateString()}</time>
      </div>

      <div className="prose prose-lg max-w-none">
        {post.content.split('\n').map((paragraph: string, index: number) => (
          <p key={index} className="mb-4">
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  );
}
