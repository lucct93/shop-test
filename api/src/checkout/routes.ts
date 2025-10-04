import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { checkout } from './controller';

const router = Router();

router.post('/', authMiddleware, checkout);

export default router;
