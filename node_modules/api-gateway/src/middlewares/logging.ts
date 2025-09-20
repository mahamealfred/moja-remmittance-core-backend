import { Request, Response, NextFunction } from 'express';
import { createKafkaLogger } from '../../../../shared/kafka/src';

const logger = createKafkaLogger('api-gateway');

export interface LogEntry {
  method: string;
  url: string;
  statusCode: number;
  responseTime: number;
  userAgent?: string;
  ip?: string;
  userId?: string;
  timestamp: string;
}

export const logRequests = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();
  const { method, originalUrl, headers, ip } = req;
  res.on('finish', () => {
    const duration = Date.now() - start;
    const userId = (req as any).user?.id || headers['x-user-id'] as string;
    const logEntry: LogEntry = {
      method,
      url: originalUrl,
      statusCode: res.statusCode,
      responseTime: duration,
      userAgent: headers['user-agent'],
      ip: ip || headers['x-forwarded-for'] as string || req.socket.remoteAddress,
      userId,
      timestamp: new Date().toISOString()
    };
    if (res.statusCode >= 500) {
      logger.error('Server error', null, logEntry);
    } else if (res.statusCode >= 400) {
      logger.warn('Client error', logEntry);
    } else {
      logger.info('Request completed', logEntry);
    }
  });
  next();
};

export const logErrors = (error: Error, req: Request, res: Response, next: NextFunction): void => {
  logger.error('Unhandled error', error, {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.headers['user-agent'],
    timestamp: new Date().toISOString()
  });
  next(error);
};

export const logAuthAttempts = (req: Request, res: Response, next: NextFunction): void => {
  const { method, originalUrl } = req;
  if (originalUrl.includes('/auth')) {
    res.on('finish', () => {
      const logData = {
        method,
        url: originalUrl,
        statusCode: res.statusCode,
        timestamp: new Date().toISOString()
      };
      if (res.statusCode >= 200 && res.statusCode < 300) {
        logger.info('Authentication successful', logData);
      } else {
        logger.warn('Authentication failed', logData);
      }
    });
  }
  next();
};

export const logSlowRequests = (threshold: number = 1000) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      if (duration > threshold) {
        logger.warn('Slow request detected', {
          method: req.method,
          url: req.url,
          duration,
          threshold,
          timestamp: new Date().toISOString()
        });
      }
    });
    next();
  };
};