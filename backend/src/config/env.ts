import path from 'path';
import dotenv from 'dotenv';

const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
dotenv.config({ path: path.resolve(process.cwd(), envFile) });

export interface AppConfig {
  nodeEnv: string;
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  frontendOrigin: string;
}

function parsePort(rawPort: string | undefined): number {
  const parsed = Number(rawPort ?? 4000);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`Invalid PORT environment variable: ${rawPort}`);
  }
  return parsed;
}

/**
 * Loads typed application configuration from the supplied environment object.
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return {
    nodeEnv: env.NODE_ENV ?? 'development',
    port: parsePort(env.PORT),
    databaseUrl: env.DATABASE_URL ?? 'file:./dev.db',
    jwtSecret: env.JWT_SECRET ?? 'dev-jwt-secret-change-in-production',
    jwtExpiresIn: env.JWT_EXPIRES_IN ?? '1h',
    frontendOrigin: env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
  };
}

/**
 * Typed application configuration loaded from the process environment.
 */
export const config: AppConfig = loadConfig(process.env);
