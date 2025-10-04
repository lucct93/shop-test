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

export const getBlogPosts = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      page = String(API_CONFIG.DEFAULT_PAGE),
      limit = String(API_CONFIG.DEFAULT_LIMIT),
    } = req.query;

    logger.info('Fetching blog posts', { page, limit });

    const filters = {
      status: { _eq: ItemStatus.PUBLISHED },
    };

    const { data, meta } = await directusService.getBlogPosts({
      page: Number(page),
      limit: Number(limit),
      filter: filters,
      sort: '-published_date',
    });

    logger.info('Blog posts fetched successfully', { count: data.length });
    res.json({ data, meta });
  } catch (error) {
    logger.error('Failed to fetch blog posts', error);
    sendError(
      res,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      ERROR_CODES.FETCH_FAILED,
      'Failed to fetch blog posts',
      error
    );
  }
};

export const getBlogPostBySlug = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { slug } = req.params;
    logger.info('Fetching blog post by slug', { slug });

    const post = await directusService.getBlogPostBySlug(slug);

    if (!post) {
      logger.warn('Blog post not found', { slug });
      sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
        'Blog post not found'
      );
      return;
    }

    logger.info('Blog post fetched successfully', { slug, id: post.id });
    res.json(post);
  } catch (error) {
    logger.error('Failed to fetch blog post', error);
    sendError(
      res,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      ERROR_CODES.FETCH_FAILED,
      'Failed to fetch blog post',
      error
    );
  }
};
