import { Request, Response } from 'express';
import axios from 'axios';
import { sendError } from '../utils/errors';
import { config } from '../config';

const DIRECTUS_URL = config.directusUrl;

export const getBlogPosts = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { page = '1', limit = '10' } = req.query;

    const filters = {
      status: { _eq: 'published' },
    };

    const response = await axios.get(`${DIRECTUS_URL}/items/blog_posts`, {
      params: {
        filter: filters,
        page,
        limit,
        sort: '-published_date',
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
        'Failed to fetch blog posts';
      sendError(res, 500, 'FETCH_FAILED', message);
    } else {
      sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
    }
  }
};

export const getBlogPostBySlug = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { slug } = req.params;

    const response = await axios.get(`${DIRECTUS_URL}/items/blog_posts`, {
      params: {
        filter: {
          slug: { _eq: slug },
          status: { _eq: 'published' },
        },
        limit: 1,
      },
    });

    if (response.data.data.length === 0) {
      sendError(res, 404, 'NOT_FOUND', 'Blog post not found');
      return;
    }

    res.json(response.data.data[0]);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.errors?.[0]?.message ||
        'Failed to fetch blog post';
      sendError(res, 500, 'FETCH_FAILED', message);
    } else {
      sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
    }
  }
};
