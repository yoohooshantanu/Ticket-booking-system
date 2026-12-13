import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { config } from './config';
import { errorHandler } from './middleware/error.middleware';
import { createApiRouter } from './routes';
import type { RateLimitOptions } from './routes/auth.routes';

export type { RateLimitOptions };

export interface CreateAppOptions {
  rateLimit?: RateLimitOptions;
  trustProxy?: boolean | number | string;
  jsonBodyLimit?: string;
}

/**
 * Builds and returns the configured Express application without binding a network port.
 */
export function createApp(options?: CreateAppOptions): Express {
  const app = express();
  app.set('trust proxy', options?.trustProxy ?? config.trustProxy);
  app.use(helmet());
  app.use(cors({ origin: config.frontendOrigin }));
  app.use(express.json({ limit: options?.jsonBodyLimit ?? config.jsonBodyLimit }));
  app.use('/api', createApiRouter(options?.rateLimit));
  app.use(errorHandler);
  return app;
}

export const app = createApp();
