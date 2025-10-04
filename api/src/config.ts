import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

export const config = {
  apiPort: process.env.API_PORT || 4000,
  directusUrl: process.env.DIRECTUS_URL || 'http://localhost:8055',
  directusAdminEmail: process.env.DIRECTUS_ADMIN_EMAIL,
  directusAdminPassword: process.env.DIRECTUS_ADMIN_PASSWORD,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  nodeEnv: process.env.NODE_ENV || 'development',
};
