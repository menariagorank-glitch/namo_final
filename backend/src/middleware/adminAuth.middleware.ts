import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';
import { sendError } from '../utils/api-response.js';
import { AuthenticatedRequest } from '../types/auth.types.js';

/**
 * Admin Authentication Middleware Placeholder.
 * Validates request authorization header or x-admin-key against configured ADMIN_API_KEY.
 * Future admin JWT authentication or session tokens can be plugged directly into this middleware.
 */
export const requireAdminAuth = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const expectedKey = env.ADMIN_API_KEY ? env.ADMIN_API_KEY.trim() : '';

  // Reject if server has not configured ADMIN_API_KEY in environment
  if (!expectedKey) {
    sendError(
      res,
      'Server configuration error: ADMIN_API_KEY is not configured in server environment variables.',
      undefined,
      500
    );
    return;
  }

  const authHeader = req.headers['authorization'];
  const customKeyHeader = req.headers['x-admin-key'] || req.headers['x-api-key'];

  let token: string | undefined;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else if (typeof customKeyHeader === 'string') {
    token = customKeyHeader.trim();
  }

  if (!token || token !== expectedKey) {
    sendError(
      res,
      'Unauthorized: Valid admin API authorization token or x-admin-key header required to access this endpoint',
      undefined,
      401
    );
    return;
  }

  // Attach mock authenticated admin context to request
  req.user = {
    id: 'admin-super-01',
    name: 'NAMO Administrator',
    email: 'admin@namohotels.com',
    role: 'ADMIN',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  next();
};
