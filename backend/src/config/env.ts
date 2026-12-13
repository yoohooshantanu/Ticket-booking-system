import path from 'path';
import dotenv from 'dotenv';

const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
dotenv.config({ path: path.resolve(process.cwd(), envFile) });

const DEV_JWT_SECRET_FALLBACK = 'dev-jwt-secret-change-in-production';
const DISALLOWED_PRODUCTION_SECRETS = new Set([
  DEV_JWT_SECRET_FALLBACK,
  'change-me-in-production',
]);
const MIN_PRODUCTION_JWT_SECRET_LENGTH = 32;

export interface RateLimitConfig {
  enabled: boolean;
  loginMax: number;
  loginWindowMs: number;
  registerMax: number;
  registerWindowMs: number;
}

export interface AppConfig {
  nodeEnv: string;
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  frontendOrigin: string;
  trustProxy: boolean | number | string;
  jsonBodyLimit: string;
  rateLimit: RateLimitConfig;
}

function parsePositiveInt(raw: string | undefined, fallback: number, name: string): number {
  if (raw === undefined || raw.trim() === '') {
    return fallback;
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`Invalid ${name} environment variable: ${raw}`);
  }
  return parsed;
}

function parseTrustProxy(raw: string | undefined): boolean | number | string {
  if (!raw || raw.trim() === '' || raw.trim().toLowerCase() === 'false') {
    return false;
  }
  const trimmed = raw.trim();
  if (trimmed.toLowerCase() === 'true') {
    return true;
  }
  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed);
  }
  return trimmed;
}

function resolveJwtSecret(env: NodeJS.ProcessEnv, nodeEnv: string): string {
  const rawSecret = env.JWT_SECRET?.trim() ?? '';

  if (nodeEnv === 'production') {
    if (!rawSecret) {
      throw new Error('JWT_SECRET must be set in production');
    }
    if (DISALLOWED_PRODUCTION_SECRETS.has(rawSecret)) {
      throw new Error('JWT_SECRET must not use a development default in production');
    }
    if (rawSecret.length < MIN_PRODUCTION_JWT_SECRET_LENGTH) {
      throw new Error(
        `JWT_SECRET must be at least ${MIN_PRODUCTION_JWT_SECRET_LENGTH} characters in production`
      );
    }
    return rawSecret;
  }

  return rawSecret || DEV_JWT_SECRET_FALLBACK;
}

/**
 * Loads and validates typed application configuration from the supplied environment object.
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const nodeEnv = env.NODE_ENV ?? 'development';

  return {
    nodeEnv,
    port: parsePositiveInt(env.PORT, 4000, 'PORT'),
    databaseUrl: env.DATABASE_URL ?? 'file:./dev.db',
    jwtSecret: resolveJwtSecret(env, nodeEnv),
    jwtExpiresIn: env.JWT_EXPIRES_IN ?? '1h',
    frontendOrigin: env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
    trustProxy: parseTrustProxy(env.TRUST_PROXY),
    jsonBodyLimit: env.JSON_BODY_LIMIT?.trim() || '10kb',
    rateLimit: {
      enabled:
        env.RATE_LIMIT_ENABLED !== undefined
          ? env.RATE_LIMIT_ENABLED.toLowerCase() === 'true'
          : nodeEnv !== 'test',
      loginMax: parsePositiveInt(env.RATE_LIMIT_LOGIN_MAX, 10, 'RATE_LIMIT_LOGIN_MAX'),
      loginWindowMs: parsePositiveInt(
        env.RATE_LIMIT_LOGIN_WINDOW_MS,
        15 * 60 * 1000,
        'RATE_LIMIT_LOGIN_WINDOW_MS'
      ),
      registerMax: parsePositiveInt(
        env.RATE_LIMIT_REGISTER_MAX,
        5,
        'RATE_LIMIT_REGISTER_MAX'
      ),
      registerWindowMs: parsePositiveInt(
        env.RATE_LIMIT_REGISTER_WINDOW_MS,
        60 * 60 * 1000,
        'RATE_LIMIT_REGISTER_WINDOW_MS'
      ),
    },
  };
}

/**
 * Typed application configuration loaded from the process environment.
 */
export const config: AppConfig = loadConfig(process.env);
