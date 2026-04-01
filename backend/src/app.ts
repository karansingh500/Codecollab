import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import config from './config';
import { authRoutes, sessionRoutes, feedbackRoutes } from './routes';
import { errorHandler, notFoundHandler } from './middlewares';
import logger from './utils/logger';

/**
 * Express Application Configuration
 * Sets up middleware, routes, and error handling
 */

/**
 * Creates and configures Express application
 * @returns Configured Express app
 */
export const createApp = (): Application => {
  const app = express();

  // ========== Security Middleware ==========

  // Helmet - Security headers
  app.use(
    helmet({
      contentSecurityPolicy: false, // Disable for development
    })
  );

  // CORS - Cross-Origin Resource Sharing
  app.use(
    cors({
      origin: config.cors.allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Rate Limiting - Prevent abuse
  const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use('/api/', limiter);

  // ========== Body Parsing Middleware ==========

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // ========== Logging Middleware ==========

  app.use((req, _res, next) => {
    logger.info(`${req.method} ${req.path}`, {
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
    next();
  });

  // ========== Health Check Endpoint ==========

  app.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: config.env,
    });
  });

  app.get('/', (_req, res) => {
    res.status(200).json({
      message: 'CodeCollab API Server',
      version: '1.0.0',
      status: 'Running',
      documentation: '/api/docs',
    });
  });

  // ========== API Routes ==========

  app.use('/api/auth', authRoutes);
  app.use('/api/sessions', sessionRoutes);
  app.use('/api/feedback', feedbackRoutes);

  // ========== Error Handling ==========

  // 404 Handler - Must be after all routes
  app.use(notFoundHandler);

  // Global Error Handler - Must be last
  app.use(errorHandler);

  logger.info('✅ Express app configured');

  return app;
};

export default createApp;
