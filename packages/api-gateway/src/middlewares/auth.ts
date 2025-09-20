import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { createError, Errors } from './errorHandler';
import { createKafkaLogger } from '../../../../shared/kafka/src';


const logger = createKafkaLogger('auth-middleware');

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    isVerified: boolean;
  };
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  isVerified: boolean;
  iat?: number;
  exp?: number;
}

// JWT secret from environment
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw Errors.Unauthorized('No token provided');
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify JWT token
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    
    // Check if token has required fields
    if (!decoded.userId || !decoded.email) {
      throw Errors.Unauthorized('Invalid token payload');
    }

    // Add user info to request
    req.user = {
      id: decoded.userId,
      email: decoded.email,
      role: decoded.role || 'user',
      isVerified: decoded.isVerified || false
    };

    // Log successful authentication
    logger.info('User authenticated', {
      userId: decoded.userId,
      email: decoded.email,
      route: req.url,
      method: req.method
    });

    next();
  } catch (error) {
    const err = error as Error & { name?: string };
    if (err.name === 'TokenExpiredError') {
      next(Errors.Unauthorized('Token expired'));
    } else if (err.name === 'JsonWebTokenError') {
      next(Errors.Unauthorized('Invalid token'));
    } else {
      next(error);
    }
  }
};

export const optionalAuth = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
      req.user = {
        id: decoded.userId,
        email: decoded.email,
        role: decoded.role || 'user',
        isVerified: decoded.isVerified || false
      };
    } catch (error) {
      // Silently fail for optional auth - user will be undefined
      const err = error as Error;
      logger.warn('Optional auth failed', {
        error: err.message,
        route: req.url
      });
    }
  }

  next();
};

export const requireRole = (allowedRoles: string | string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw Errors.Unauthorized('Authentication required');
    }

    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    
    if (!roles.includes(req.user.role)) {
      throw Errors.Forbidden('Insufficient permissions');
    }

    next();
  };
};

export const requireVerified = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    throw Errors.Unauthorized('Authentication required');
  }

  if (!req.user.isVerified) {
    throw Errors.Forbidden('Account verification required');
  }

  next();
};

export const rateLimitMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // This would integrate with Redis or another rate limiting service
  // For now, we'll just pass through - actual rate limiting is handled by express-rate-limit
  next();
};

export const validateApiKey = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const apiKey = req.headers['x-api-key'] || req.query.apiKey;
  
  if (!apiKey) {
    throw Errors.Unauthorized('API key required');
  }

  // Validate API key (in production, this would check against a database)
  const validApiKeys = process.env.API_KEYS?.split(',') || [];
  
  if (!validApiKeys.includes(apiKey as string)) {
    throw Errors.Unauthorized('Invalid API key');
  }

  next();
};