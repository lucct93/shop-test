import { Request, Response } from 'express';
import axios from 'axios';
import { loginSchema, signupSchema } from '../../../shared/schemas';
import { signToken } from '../utils/jwt';
import { sendError } from '../utils/errors';
import { config } from '../config';

const DIRECTUS_URL = config.directusUrl;

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = signupSchema.parse(req.body);

    if (!config.directusAdminEmail || !config.directusAdminPassword) {
      sendError(
        res,
        500,
        'SERVER_MISCONFIGURED',
        'Admin credentials not configured'
      );
      return;
    }

    const adminAuth = await axios.post(`${DIRECTUS_URL}/auth/login`, {
      email: config.directusAdminEmail,
      password: config.directusAdminPassword,
    });

    const adminToken = adminAuth.data.data.access_token;

    const response = await axios.post(
      `${DIRECTUS_URL}/users`,
      {
        email: validatedData.email,
        password: validatedData.password,
        first_name: validatedData.first_name,
        last_name: validatedData.last_name,
        role: null,
      },
      {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      }
    );

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: response.data.data.id,
        email: response.data.data.email,
      },
    });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.errors?.[0]?.message || 'Signup failed';
      sendError(res, 400, 'SIGNUP_FAILED', message);
    } else {
      sendError(res, 400, 'VALIDATION_ERROR', 'Invalid input data');
    }
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const response = await axios.post(`${DIRECTUS_URL}/auth/login`, {
      email: validatedData.email,
      password: validatedData.password,
    });

    const { access_token } = response.data.data;
    const userResponse = await axios.get(`${DIRECTUS_URL}/users/me`, {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const user = userResponse.data.data;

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
    if (axios.isAxiosError(error)) {
      sendError(res, 401, 'LOGIN_FAILED', 'Invalid credentials');
    } else {
      sendError(res, 400, 'VALIDATION_ERROR', 'Invalid input data');
    }
  }
};

export const logout = (_req: Request, res: Response): void => {
  res.clearCookie('token');
  res.json({ message: 'Logout successful' });
};

export const me = async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.cookies.token;
    if (!token) {
      sendError(res, 401, 'UNAUTHORIZED', 'Not authenticated');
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
    sendError(res, 401, 'INVALID_TOKEN', 'Invalid or expired token');
  }
};
