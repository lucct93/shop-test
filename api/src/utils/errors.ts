import { Response } from 'express';
import { ApiError } from '../../../shared/types';

export const sendError = (
  res: Response,
  statusCode: number,
  code: string,
  message: string,
  details?: unknown
): Response => {
  const error: ApiError = { code, message, details };
  return res.status(statusCode).json(error);
};
