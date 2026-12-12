import { PrismaClient } from '@prisma/client';

/**
 * Shared Prisma client instance for database access across repositories and test helpers.
 */
export const prisma = new PrismaClient();
