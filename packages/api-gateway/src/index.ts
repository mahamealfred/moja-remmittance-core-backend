import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { 
  errorHandler, 
  logRequests, 
  authMiddleware,
  logAuthAttempts,
  logSlowRequests,
  sanitizeInput,
  corsMiddleware
} from './middlewares';

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(corsMiddleware);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});
app.use(limiter);

// Custom middleware
app.use(logRequests);
app.use(logAuthAttempts);
app.use(logSlowRequests(2000)); // Log requests slower than 2 seconds
app.use(sanitizeInput);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'api-gateway'
  });
});

// Public routes (no auth required)
app.use('/auth', createProxyMiddleware({ 
  target: 'http://auth-service:3001', 
  changeOrigin: true 
}));

// Protected routes (auth required)
app.use('/users', authMiddleware, createProxyMiddleware({ 
  target: 'http://user-service:3002', 
  changeOrigin: true 
}));

app.use('/wallets', authMiddleware, createProxyMiddleware({ 
  target: 'http://wallet-service:3003', 
  changeOrigin: true 
}));

app.use('/transactions', authMiddleware, createProxyMiddleware({ 
  target: 'http://transaction-service:3004', 
  changeOrigin: true 
}));

app.use('/fx', authMiddleware, createProxyMiddleware({ 
  target: 'http://fx-service:3005', 
  changeOrigin: true 
}));

app.use('/notifications', authMiddleware, createProxyMiddleware({ 
  target: 'http://notification-service:3006', 
  changeOrigin: true 
}));

app.use('/compliance', authMiddleware, createProxyMiddleware({ 
  target: 'http://compliance-service:3007', 
  changeOrigin: true 
}));

// API documentation route
app.get('/api-docs', (req, res) => {
  res.json({
    message: 'Moja Remmittance API Documentation',
    version: '1.0.0',
    endpoints: {
      auth: '/auth',
      users: '/users',
      wallets: '/wallets',
      transactions: '/transactions',
      fx: '/fx',
      notifications: '/notifications',
      compliance: '/compliance'
    }
  });
});

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: 'Route not found',
      path: req.originalUrl
    }
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);