import { execSync } from 'child_process';
import path from 'path';
import dotenv from 'dotenv';

/**
 * Ensures the isolated SQLite test database has all Prisma migrations applied before tests execute.
 */
export default async function globalSetup(): Promise<void> {
  dotenv.config({
    path: path.resolve(process.cwd(), '.env.test'),
    override: true,
  });

  execSync('npx prisma migrate deploy', {
    cwd: process.cwd(),
    env: process.env,
    stdio: 'pipe',
  });
}
