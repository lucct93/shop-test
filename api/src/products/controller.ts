import { Request, Response } from 'express';
import axios from 'axios';
import { sendError } from '../utils/errors';
import { config } from '../config';

const DIRECTUS_URL = config.directusUrl;

export const getProducts = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { page = '1', limit = '10', q, minPrice, maxPrice, status } = req.query;

    const filters: Record<string, unknown> = {};

    if (status) {
      filters.status = { _eq: status };
    } else {
      filters.status = { _eq: 'published' };
      filters.stock_quantity = { _gt: 0 };
    }

    if (q) {
      filters.name = { _icontains: q };
    }

    if (minPrice) {
      filters.price = { ...(filters.price as object), _gte: Number(minPrice) };
    }

    if (maxPrice) {
      filters.price = { ...(filters.price as object), _lte: Number(maxPrice) };
    }

    const response = await axios.get(`${DIRECTUS_URL}/items/products`, {
      params: {
        filter: filters,
        page,
        limit,
        sort: '-id',
      },
    });

    res.json({
      data: response.data.data,
      meta: response.data.meta,
    });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.errors?.[0]?.message ||
        'Failed to fetch products';
      sendError(res, 500, 'FETCH_FAILED', message);
    } else {
      sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
    }
  }
};
