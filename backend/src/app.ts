import express, { Express } from 'express';
import { apiRouter } from './routes';

/**
 * Builds and returns the configured Express application without binding a network port.
 */
export function createApp(): Express {
  const app = express();
  app.use(express.json());
  app.use('/api', apiRouter);
  return app;
}

export const app = createApp();
