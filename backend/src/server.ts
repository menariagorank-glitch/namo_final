import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { env, isWhatsAppConfigured, getWhatsAppDestinationNumber, isAdminKeyConfigured } from './config/env.js';
import apiRouter from './routes/index.js';
import enquiryRoutes from './routes/enquiry.routes.js';
import { errorHandler } from './middleware/error.middleware.js';
import { notFoundHandler } from './middleware/notFound.middleware.js';
import { apiRateLimiter } from './middleware/rateLimit.middleware.js';
import { logger } from './utils/logger.js';
import { WhatsAppService } from './services/whatsapp/whatsapp.service.js';

export const createApp = (): Application => {
  const app = express();

  // Security HTTP headers
  app.use(helmet());

  // CORS Configuration
  const configuredOrigins = (env.FRONTEND_URL || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const defaultLocalOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
  ];

  const allowedOrigins = Array.from(new Set([...configuredOrigins, ...defaultLocalOrigins]));

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin or matching configured/local/vercel domains
        if (
          !origin ||
          allowedOrigins.includes(origin) ||
          origin.endsWith('.vercel.app') ||
          env.NODE_ENV === 'development'
        ) {
          callback(null, true);
        } else {
          callback(new Error(`CORS origin ${origin} not allowed`));
        }
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-key', 'x-api-key'],
      credentials: true,
    })
  );

  // General rate limiting
  app.use(apiRateLimiter);

  // Cookie Parsing Middleware
  app.use(cookieParser());

  // Increase limit for base64 image uploads
  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // Static Images Serving (serves all real property photos and uploads)
  let frontendImagesPath = path.resolve(process.cwd(), '../Frontend/public/images');
  if (!fs.existsSync(frontendImagesPath)) {
    frontendImagesPath = path.resolve(process.cwd(), 'public/images');
  }
  const uploadsDir = path.join(frontendImagesPath, 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/images', express.static(frontendImagesPath));

  // Direct Enquiry Endpoints (mounted under both /enquiry and /api/enquiry)
  app.use('/enquiry', enquiryRoutes);
  app.use('/api/enquiry', enquiryRoutes);
  app.use('/api/v1/enquiry', enquiryRoutes);

  // API Routes (mounted under /, /api, and /api/v1 for complete flexibility)
  app.use('/api', apiRouter);
  app.use('/api/v1', apiRouter);
  app.use('/', apiRouter);



  // 404 Route Handler
  app.use(notFoundHandler);

  // Centralized Error Handling Middleware
  app.use(errorHandler);

  return app;
};

const startServer = async () => {
  const app = createApp();

  const destNumber = getWhatsAppDestinationNumber();
  if (destNumber) {
    logger.info(`📱 WhatsApp Destination Number configured: ${destNumber}`);
  } else {
    logger.warn('⚠️ WHATSAPP_DESTINATION_NUMBER is not set in environment variables.');
  }

  if (!isWhatsAppConfigured()) {
    logger.info('ℹ️ WhatsApp Cloud API credentials not full set in .env. Operating in dev simulation mode.');
  } else {
    logger.info('🟢 WhatsApp Integration Status: CONFIGURED & READY');
  }

  if (isAdminKeyConfigured()) {
    logger.info('🔐 Admin API Key Status: CONFIGURED & ACTIVE');
  } else {
    logger.warn('⚠️ ADMIN_API_KEY is not set in environment variables. Protected admin routes will reject requests with 500 error.');
  }

  const server = app.listen(env.PORT, () => {
    logger.info(`🚀 NAMO Hotel Backend running on http://localhost:${env.PORT} in [${env.NODE_ENV}] mode`);
    logger.info(`📋 Health endpoint available at: http://localhost:${env.PORT}/api/v1/health`);
    logger.info(`📩 Primary enquiry endpoint available at: http://localhost:${env.PORT}/api/enquiry`);
  });

  // Graceful Shutdown Logic
  const gracefulShutdown = async (signal: string) => {
    logger.info(`Received ${signal}. Starting graceful shutdown...`);

    server.close(() => {
      logger.info('HTTP server closed cleanly.');
      process.exit(0);
    });

    // Force exit after 10 seconds if shutdown hangs
    setTimeout(() => {
      logger.error('Could not close connections in time, forcing shutdown');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  process.on('unhandledRejection', (reason: unknown) => {
    logger.error('Unhandled Promise Rejection:', reason);
  });

  process.on('uncaughtException', (error: Error) => {
    logger.error('Uncaught Exception thrown:', error);
    process.exit(1);
  });
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

