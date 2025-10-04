import { Request, Response } from 'express';
import { signToken } from '../utils/jwt';
import { sendError } from '../utils/errors';
import { config } from '../config';
import { directusService } from '../services/directus.service';
import { logger } from '../utils/logger';
import { HTTP_STATUS, ERROR_CODES } from '../../../shared/constants';

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    logger.info('Signup attempt', { email: req.body.email });

    if (!config.directusAdminEmail || !config.directusAdminPassword) {
      logger.error('Admin credentials not configured');
      sendError(
        res,
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        ERROR_CODES.SERVER_MISCONFIGURED,
        'Admin credentials not configured'
      );
      return;
    }

    const adminToken = await directusService.authenticateAdmin(
      config.directusAdminEmail,
      config.directusAdminPassword
    );

    const user = await directusService.createUser(adminToken, {
      email: req.body.email,
      password: req.body.password,
      first_name: req.body.first_name,
      last_name: req.body.last_name,
    });

    logger.info('User created successfully', { userId: user.id });
    res.status(HTTP_STATUS.CREATED).json({
      message: 'User created successfully',
      user,
    });
  } catch (error) {
    logger.error('Signup failed', error);
    sendError(
      res,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.SIGNUP_FAILED,
      'Signup failed',
      error
    );
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    logger.info('Login attempt', { email: req.body.email });

    const { access_token, user } = await directusService.loginUser(
      req.body.email,
      req.body.password
    );

    const token = signToken({
      userId: user.id,
      email: user.email,
      directusToken: access_token,
    });

    res.cookie('token', token, {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    logger.info('Login successful', { userId: user.id });
    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
      },
    });
  } catch (error) {
    logger.error('Login failed', error);
    sendError(
      res,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.LOGIN_FAILED,
      'Invalid credentials',
      error
    );
  }
};

export const logout = (_req: Request, res: Response): void => {
  logger.info('User logout');
  res.clearCookie('token');
  res.json({ message: 'Logout successful' });
};

export const me = async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.cookies.token;
    if (!token) {
      sendError(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
        'Not authenticated'
      );
      return;
    }

    const { verifyToken } = await import('../utils/jwt');
    const payload = verifyToken(token);

    res.json({
      user: {
        userId: payload.userId,
        email: payload.email,
      },
    });
  } catch (error) {
    logger.error('Invalid token', error);
    sendError(
      res,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_TOKEN,
      'Invalid or expired token'
    );
  }
};
