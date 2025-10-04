import axios, { AxiosInstance } from 'axios';
import { config } from '../config';
import { Product, BlogPost } from '../../../shared/types';

// Centralized Directus API client
export class DirectusService {
  private client: AxiosInstance;
  private baseUrl: string;

  constructor(baseUrl: string = config.directusUrl!) {
    this.baseUrl = baseUrl;
    this.client = axios.create({
      baseURL: baseUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async authenticateAdmin(email: string, password: string): Promise<string> {
    const response = await this.client.post('/auth/login', {
      email,
      password,
    });
    return response.data.data.access_token;
  }

  async createUser(
    adminToken: string,
    userData: {
      email: string;
      password: string;
      first_name?: string;
      last_name?: string;
    }
  ): Promise<{ id: string; email: string }> {
    const response = await this.client.post(
      '/users',
      {
        ...userData,
        role: null,
      },
      {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      }
    );
    return {
      id: response.data.data.id,
      email: response.data.data.email,
    };
  }

  async loginUser(
    email: string,
    password: string
  ): Promise<{
    access_token: string;
    user: {
      id: string;
      email: string;
      first_name?: string;
      last_name?: string;
    };
  }> {
    const authResponse = await this.client.post('/auth/login', {
      email,
      password,
    });

    const { access_token } = authResponse.data.data;

    const userResponse = await this.client.get('/users/me', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    return {
      access_token,
      user: userResponse.data.data,
    };
  }

  async getProducts(params: {
    page?: number;
    limit?: number;
    filter?: Record<string, unknown>;
    sort?: string;
  }): Promise<{ data: Product[]; meta: Record<string, unknown> }> {
    const response = await this.client.get('/items/products', { params });
    return {
      data: response.data.data,
      meta: response.data.meta || {},
    };
  }

  async getBlogPosts(params: {
    page?: number;
    limit?: number;
    filter?: Record<string, unknown>;
    sort?: string;
  }): Promise<{ data: BlogPost[]; meta: Record<string, unknown> }> {
    const response = await this.client.get('/items/blog_posts', { params });
    return {
      data: response.data.data,
      meta: response.data.meta || {},
    };
  }

  async getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
    const response = await this.client.get('/items/blog_posts', {
      params: {
        filter: { slug: { _eq: slug }, status: { _eq: 'published' } },
        limit: 1,
      },
    });
    return response.data.data[0] || null;
  }
}

export const directusService = new DirectusService();
