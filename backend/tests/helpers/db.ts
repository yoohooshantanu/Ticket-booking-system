import { prisma } from '../../src/config';

/**
 * Clears all records from the test database in foreign-key-safe order between tests.
 */
export async function resetDatabase(): Promise<void> {
  await prisma.$transaction([
    prisma.booking.deleteMany(),
    prisma.event.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}

/**
 * Closes the shared Prisma database connection after test suites finish.
 */
export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}
