import { Router } from 'express';
import { signup, login, logout, me } from './controller';
import { validateRequest, sanitizeBody } from '../middleware/validation';
import { loginSchema, signupSchema } from '../../../shared/schemas';

const router = Router();

router.post('/signup', sanitizeBody, validateRequest(signupSchema), signup);
router.post('/login', sanitizeBody, validateRequest(loginSchema), login);
router.post('/logout', logout);
router.get('/me', me);

export default router;
