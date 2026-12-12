import { Router } from 'express';

const healthRouter = Router();

/**
 * Minimal health check endpoint for smoke testing and service readiness probes.
 */
healthRouter.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

export { healthRouter };
