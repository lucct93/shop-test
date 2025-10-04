export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  description: string | null;
  stock_quantity: number;
  status: 'draft' | 'published';
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  content: string;
  author: string;
  published_date: string | null;
  status: 'draft' | 'published';
}

export interface CheckoutItem {
  productId: number;
  qty: number;
}

export interface StockError {
  productId: number;
  available: number;
  requested: number;
}
