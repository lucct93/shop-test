import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { checkout, processPayment } from './controller';

const router = Router();

router.post('/', authMiddleware, checkout);
router.post('/payment', authMiddleware, processPayment);

export default router;
