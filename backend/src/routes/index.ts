import { Router } from 'express';
import { createAuthRouter, type RateLimitOptions } from './auth.routes';
import { bookingRouter } from './booking.routes';
import { eventRouter } from './event.routes';
import { healthRouter } from './health.routes';

/**
 * Builds the root /api router with optional rate-limit overrides for isolated test apps.
 */
export function createApiRouter(rateLimitOptions?: RateLimitOptions): Router {
  const router = Router();

  router.use(healthRouter);
  router.use('/auth', createAuthRouter(rateLimitOptions));
  router.use('/events', eventRouter);
  router.use('/bookings', bookingRouter);

  return router;
}

export const apiRouter = createApiRouter();
