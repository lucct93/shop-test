export enum ItemStatus {
  PUBLISHED = 'published',
  DRAFT = 'draft',
}

export enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  DEBIT_CARD = 'debit_card',
  PAYPAL = 'paypal',
}

export enum OrderStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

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

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  orderId: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
}

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

export interface ApiResponse<T> {
  data: T;
  meta?: {
    filter_count?: number;
    total_count?: number;
  };
}
