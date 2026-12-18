import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { join } from 'node:path';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import apiRoutes from './routes/index.js';
import { stripeWebhook } from './controllers/orderController.js';
import { asyncHandler } from './middleware/asyncHandler.js';

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
  app.use('/uploads', express.static(join(process.cwd(), 'uploads'), { maxAge: '1d', fallthrough: false }));
  app.post('/api/v1/payments/webhook', express.raw({ type: 'application/json' }), asyncHandler(async (req, res) => { const id = await stripeWebhook(req.body as Buffer, req.header('stripe-signature')); res.json({ received: true, eventId: id }); }));
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser(process.env.JWT_SECRET));
  app.get('/health', (_req, res) => res.json({ success: true, data: { status: 'ok', database: 'connected' } }));
  app.use('/api/v1', apiLimiter, apiRoutes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
