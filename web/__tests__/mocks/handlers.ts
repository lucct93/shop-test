import { http, HttpResponse } from 'msw';

const API_URL = 'http://localhost:4000';

export const handlers = [
  http.get(`${API_URL}/api/v1/products`, () => {
    return HttpResponse.json({
      data: [
        {
          id: 1,
          name: 'Laptop Stand',
          slug: 'laptop-stand',
          price: 29.99,
          description: 'Ergonomic laptop stand',
          stock_quantity: 50,
          status: 'published',
        },
        {
          id: 2,
          name: 'Wireless Mouse',
          slug: 'wireless-mouse',
          price: 19.99,
          description: 'Wireless optical mouse',
          stock_quantity: 100,
          status: 'published',
        },
      ],
      meta: {
        filter_count: 2,
        total_count: 2,
      },
    });
  }),

  http.get(`${API_URL}/auth/me`, () => {
    return HttpResponse.json(
      { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      { status: 401 }
    );
  }),
];
