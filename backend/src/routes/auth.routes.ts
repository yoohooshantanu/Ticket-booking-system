import { Router, type RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import { config, type RateLimitConfig } from '../config';
import { AuthController } from '../controllers/auth.controller';
import { UserRepository } from '../repositories/user.repository';
import { AuthService } from '../services/auth.service';

export type RateLimitOptions = Partial<RateLimitConfig>;

function buildLimiter(
  enabled: boolean,
  limit: number,
  windowMs: number,
  message: string
): RequestHandler {
  if (!enabled) {
    return (_req, _res, next) => next();
  }

  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        error: {
          code: 'RATE_LIMITED',
          message,
        },
      });
    },
  });
}

/**
 * Builds the authentication router with configurable per-route rate limiting on login and register.
 */
export function createAuthRouter(options?: RateLimitOptions): Router {
  const router = Router();

  const userRepository = new UserRepository();
  const authService = new AuthService(userRepository);
  const authController = new AuthController(authService);

  const enabled = options?.enabled ?? config.rateLimit.enabled;
  const registerLimiter = buildLimiter(
    enabled,
    options?.registerMax ?? config.rateLimit.registerMax,
    options?.registerWindowMs ?? config.rateLimit.registerWindowMs,
    'Too many registration attempts, please try again later'
  );
  const loginLimiter = buildLimiter(
    enabled,
    options?.loginMax ?? config.rateLimit.loginMax,
    options?.loginWindowMs ?? config.rateLimit.loginWindowMs,
    'Too many login attempts, please try again later'
  );

  router.post('/register', registerLimiter, authController.register);
  router.post('/login', loginLimiter, authController.login);

  return router;
}

export const authRouter = createAuthRouter();
