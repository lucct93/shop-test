import './config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import authRoutes from './auth/routes';
import productsRoutes from './products/routes';
import checkoutRoutes from './checkout/routes';
import blogRoutes from './blog/routes';
import { config } from './config';

const app = express();
const PORT = config.apiPort;

app.use(helmet());
app.use(
  cors({
    origin: ['http://localhost:3000', 'http://localhost:8055'],
    credentials: true,
  })
);

// Limit request size to prevent DOS
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Rate limiting: 100 requests per 15 minutes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/auth', authRoutes);
app.use('/api/v1/products', productsRoutes);
app.use('/api/v1/checkout', checkoutRoutes);
app.use('/api/v1/blog', blogRoutes);

app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on http://localhost:${PORT}`);
});
