import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { checkout, processPayment } from './controller';
import { validateRequest, sanitizeBody } from '../middleware/validation';
import { checkoutSchema, paymentSchema } from '../../../shared/schemas';

const router = Router();

router.post(
  '/',
  authMiddleware,
  sanitizeBody,
  validateRequest(checkoutSchema),
  checkout
);
router.post(
  '/payment',
  authMiddleware,
  sanitizeBody,
  validateRequest(paymentSchema),
  processPayment
);

export default router;
