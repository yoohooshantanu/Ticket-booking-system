export const DEFAULT_SEED_ADMIN_PASSWORD = 'AdminPassword123!';

/**
 * Resolves the admin password for seeding, refusing to fall back to the dev default in production.
 */
export function resolveSeedAdminPassword(env: NodeJS.ProcessEnv = process.env): string {
  const rawPassword = env.SEED_ADMIN_PASSWORD?.trim() ?? '';

  if (env.NODE_ENV === 'production' && !rawPassword) {
    throw new Error('SEED_ADMIN_PASSWORD must be set when NODE_ENV is production');
  }

  return rawPassword || DEFAULT_SEED_ADMIN_PASSWORD;
}
