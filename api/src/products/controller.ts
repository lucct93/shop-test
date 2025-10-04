import { Request, Response } from 'express';
import { sendError } from '../utils/errors';
import { directusService } from '../services/directus.service';
import { logger } from '../utils/logger';
import {
  HTTP_STATUS,
  ERROR_CODES,
  API_CONFIG,
} from '../../../shared/constants';
import { ItemStatus } from '../../../shared/types';

export const getProducts = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      page = String(API_CONFIG.DEFAULT_PAGE),
      limit = String(API_CONFIG.DEFAULT_LIMIT),
      q,
      minPrice,
      maxPrice,
      status,
    } = req.query;

    logger.info('Fetching products', {
      page,
      limit,
      q,
      minPrice,
      maxPrice,
      status,
    });

    const filters: Record<string, unknown> = {};

    if (status) {
      filters.status = { _eq: status };
    } else {
      filters.status = { _eq: ItemStatus.PUBLISHED };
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

    const { data, meta } = await directusService.getProducts({
      page: Number(page),
      limit: Number(limit),
      filter: filters,
      sort: '-id',
    });

    logger.info('Products fetched successfully', { count: data.length });
    res.json({ data, meta });
  } catch (error) {
    logger.error('Failed to fetch products', error);
    sendError(
      res,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      ERROR_CODES.FETCH_FAILED,
      'Failed to fetch products',
      error
    );
  }
};
