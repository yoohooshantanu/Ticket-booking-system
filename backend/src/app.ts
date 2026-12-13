import cors from 'cors';
import express, { Express } from 'express';
import { config } from './config';
import { errorHandler } from './middleware/error.middleware';
import { apiRouter } from './routes';

export interface RateLimitOptions {
  enabled?: boolean;
  loginMax?: number;
  loginWindowMs?: number;
  registerMax?: number;
  registerWindowMs?: number;
}

export interface CreateAppOptions {
  rateLimit?: RateLimitOptions;
  trustProxy?: boolean | number | string;
}

/**
 * Builds and returns the configured Express application without binding a network port.
 */
export function createApp(_options?: CreateAppOptions): Express {
  const app = express();
  app.use(cors({ origin: config.frontendOrigin }));
  app.use(express.json());
  app.use('/api', apiRouter);
  app.use(errorHandler);
  return app;
}

export const app = createApp();
