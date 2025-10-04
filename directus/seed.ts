import axios from 'axios';

const DIRECTUS_URL = process.env.DIRECTUS_URL || 'http://localhost:8055';
const ADMIN_EMAIL = process.env.DIRECTUS_ADMIN_EMAIL || 'admin@kobizo.de';
const ADMIN_PASSWORD = process.env.DIRECTUS_ADMIN_PASSWORD || 'kobizo2025';

interface AuthResponse {
  data: {
    access_token: string;
    refresh_token: string;
  };
}

async function login(): Promise<string> {
  const response = await axios.post<AuthResponse>(
    `${DIRECTUS_URL}/auth/login`,
    {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    }
  );
  return response.data.data.access_token;
}

async function createCollections(token: string) {
  const headers = { Authorization: `Bearer ${token}` };

  try {
    await axios.post(
      `${DIRECTUS_URL}/collections`,
      {
        collection: 'products',
        meta: {
          icon: 'shopping_cart',
          note: 'E-commerce products',
        },
        schema: {},
      },
      { headers }
    );
  } catch (error) {
    console.log('Products collection already exists, skipping...');
  }

  const productFields = [
    {
      field: 'id',
      type: 'integer',
      schema: { is_primary_key: true, has_auto_increment: true },
      meta: { hidden: true, readonly: true },
    },
    {
      field: 'name',
      type: 'string',
      schema: { is_nullable: false, max_length: 255 },
      meta: { required: true, interface: 'input' },
    },
    {
      field: 'slug',
      type: 'string',
      schema: { is_nullable: false, is_unique: true, max_length: 255 },
      meta: { required: true, interface: 'input' },
    },
    {
      field: 'price',
      type: 'decimal',
      schema: { is_nullable: false, numeric_precision: 10, numeric_scale: 2 },
      meta: { required: true, interface: 'input' },
    },
    {
      field: 'description',
      type: 'text',
      schema: { is_nullable: true },
      meta: { interface: 'input-multiline' },
    },
    {
      field: 'stock_quantity',
      type: 'integer',
      schema: { is_nullable: false, default_value: 0 },
      meta: { required: true, interface: 'input' },
    },
    {
      field: 'status',
      type: 'string',
      schema: { is_nullable: false, default_value: 'draft', max_length: 20 },
      meta: {
        required: true,
        interface: 'select-dropdown',
        options: {
          choices: [
            { text: 'Draft', value: 'draft' },
            { text: 'Published', value: 'published' },
          ],
        },
      },
    },
  ];

  for (const field of productFields) {
    try {
      await axios.post(`${DIRECTUS_URL}/fields/products`, field, { headers });
    } catch (error) {
      // Field already exists
    }
  }

  try {
    await axios.post(
      `${DIRECTUS_URL}/collections`,
      {
        collection: 'blog_posts',
        meta: {
          icon: 'article',
          note: 'Blog posts',
        },
        schema: {},
      },
      { headers }
    );
  } catch (error) {
    console.log('Blog_posts collection already exists, skipping...');
  }

  const blogFields = [
    {
      field: 'id',
      type: 'integer',
      schema: { is_primary_key: true, has_auto_increment: true },
      meta: { hidden: true, readonly: true },
    },
    {
      field: 'title',
      type: 'string',
      schema: { is_nullable: false, max_length: 255 },
      meta: { required: true, interface: 'input' },
    },
    {
      field: 'slug',
      type: 'string',
      schema: { is_nullable: false, is_unique: true, max_length: 255 },
      meta: { required: true, interface: 'input' },
    },
    {
      field: 'content',
      type: 'text',
      schema: { is_nullable: false },
      meta: { required: true, interface: 'input-rich-text-md' },
    },
    {
      field: 'author',
      type: 'string',
      schema: { is_nullable: false, max_length: 255 },
      meta: { required: true, interface: 'input' },
    },
    {
      field: 'published_date',
      type: 'timestamp',
      schema: { is_nullable: true },
      meta: { interface: 'datetime' },
    },
    {
      field: 'status',
      type: 'string',
      schema: { is_nullable: false, default_value: 'draft', max_length: 20 },
      meta: {
        required: true,
        interface: 'select-dropdown',
        options: {
          choices: [
            { text: 'Draft', value: 'draft' },
            { text: 'Published', value: 'published' },
          ],
        },
      },
    },
  ];

  for (const field of blogFields) {
    try {
      await axios.post(`${DIRECTUS_URL}/fields/blog_posts`, field, { headers });
    } catch (error) {
      // Field already exists
    }
  }

  console.log('✅ Collections created successfully');
}

async function seedData(token: string) {
  const headers = { Authorization: `Bearer ${token}` };

  const products = [
    {
      name: 'Wireless Headphones',
      slug: 'wireless-headphones',
      price: 89.99,
      description:
        'Premium wireless headphones with noise cancellation and 30-hour battery life.',
      stock_quantity: 45,
      status: 'published',
    },
    {
      name: 'Smart Watch Pro',
      slug: 'smart-watch-pro',
      price: 299.99,
      description: 'Feature-rich smartwatch with health tracking and GPS.',
      stock_quantity: 23,
      status: 'published',
    },
    {
      name: 'USB-C Hub',
      slug: 'usb-c-hub',
      price: 49.99,
      description: '7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader.',
      stock_quantity: 150,
      status: 'published',
    },
    {
      name: 'Mechanical Keyboard',
      slug: 'mechanical-keyboard',
      price: 129.99,
      description:
        'RGB mechanical keyboard with blue switches and aluminum frame.',
      stock_quantity: 0,
      status: 'published',
    },
    {
      name: 'Laptop Stand',
      slug: 'laptop-stand',
      price: 39.99,
      description: 'Ergonomic aluminum laptop stand with adjustable height.',
      stock_quantity: 78,
      status: 'published',
    },
    {
      name: '4K Webcam',
      slug: '4k-webcam',
      price: 149.99,
      description:
        'Professional 4K webcam with auto-focus and built-in microphone.',
      stock_quantity: 12,
      status: 'draft',
    },
  ];

  await axios.post(`${DIRECTUS_URL}/items/products`, products, { headers });

  const blogPosts = [
    {
      title: 'Getting Started with TypeScript',
      slug: 'getting-started-with-typescript',
      content:
        '# Introduction\n\nTypeScript is a powerful superset of JavaScript that adds static typing...',
      author: 'Jane Doe',
      published_date: new Date('2024-01-15'),
      status: 'published',
    },
    {
      title: 'Building Scalable APIs with Node.js',
      slug: 'building-scalable-apis-nodejs',
      content:
        '# Introduction\n\nNode.js has become the go-to platform for building scalable APIs...',
      author: 'John Smith',
      published_date: new Date('2024-02-20'),
      status: 'published',
    },
    {
      title: 'Next.js App Router Deep Dive',
      slug: 'nextjs-app-router-deep-dive',
      content:
        '# Introduction\n\nThe Next.js App Router introduces a new paradigm for building React applications...',
      author: 'Jane Doe',
      published_date: new Date('2024-03-10'),
      status: 'published',
    },
    {
      title: 'Headless CMS Best Practices',
      slug: 'headless-cms-best-practices',
      content:
        '# Introduction\n\nHeadless CMS architecture offers flexibility and scalability...',
      author: 'John Smith',
      published_date: new Date('2024-04-05'),
      status: 'draft',
    },
  ];

  await axios.post(`${DIRECTUS_URL}/items/blog_posts`, blogPosts, { headers });

  console.log('✅ Data seeded successfully');
}

async function main() {
  try {
    console.log('🔐 Logging in...');
    const token = await login();

    console.log('📦 Creating collections...');
    await createCollections(token);

    console.log('🔒 Setting permissions...');
    console.log('⚠️  Please set permissions manually in Directus UI for now');

    console.log('🌱 Seeding data...');
    await seedData(token);

    console.log('\n✅ All done! Directus is ready.');
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('❌ Error:', error.response?.data || error.message);
    } else {
      console.error('❌ Error:', error);
    }
    process.exit(1);
  }
}

main();
