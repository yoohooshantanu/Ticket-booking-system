import type { Event, User } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../src/config';
import { EVENT_CATEGORIES, USER_ROLES, type EventCategory, type UserRole } from '../../src/types';

let sequence = 0;

function nextSequence(): number {
  sequence += 1;
  return sequence;
}

export interface AuthUserFixture {
  user: User;
  token: string;
}

/**
 * Signs a Bearer JWT for an existing user id and role using test config.
 */
export function createAuthToken(userId: string, role: UserRole): string {
  const jwtSecret = process.env.JWT_SECRET ?? 'test-jwt-secret';
  const jwtExpiresIn = (process.env.JWT_EXPIRES_IN ?? '1h') as jwt.SignOptions['expiresIn'];
  return jwt.sign({ sub: userId, role }, jwtSecret, {
    expiresIn: jwtExpiresIn,
  });
}

/**
 * Persists a test user with the specified role and returns both the record and a valid JWT.
 */
export async function createUserWithToken(
  overrides: Partial<{
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }> = {}
): Promise<AuthUserFixture> {
  const id = nextSequence();
  const role = overrides.role ?? USER_ROLES.USER;
  const email = (overrides.email ?? `user-${id}@example.com`).toLowerCase();
  const passwordHash = await bcrypt.hash(overrides.password ?? 'Password123!', 4);

  const user = await prisma.user.create({
    data: {
      name: overrides.name ?? `Test User ${id}`,
      email,
      passwordHash,
      role,
    },
  });

  return {
    user,
    token: createAuthToken(user.id, role),
  };
}

/**
 * Persists an ADMIN test user and returns both the record and a valid JWT.
 */
export async function createAdminWithToken(
  overrides: Partial<{ name: string; email: string; password: string }> = {}
): Promise<AuthUserFixture> {
  return createUserWithToken({
    name: overrides.name ?? 'Admin User',
    ...overrides,
    role: USER_ROLES.ADMIN,
  });
}

/**
 * Factory helper that persists an Event record with valid defaults (integer minor-unit price).
 */
export async function createEventFixture(
  overrides: Partial<{
    code: string;
    name: string;
    venue: string;
    category: EventCategory;
    startsAt: Date;
    ticketPrice: number;
    seatsAvailable: number;
  }> = {}
): Promise<Event> {
  const id = nextSequence();
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  return prisma.event.create({
    data: {
      code: overrides.code ?? `EVT-2026-${String(id).padStart(4, '0')}`,
      name: overrides.name ?? `Sample Event ${id}`,
      venue: overrides.venue ?? 'Main Auditorium',
      category: overrides.category ?? EVENT_CATEGORIES.CONCERT,
      startsAt: overrides.startsAt ?? futureDate,
      ticketPrice: overrides.ticketPrice ?? 150000,
      seatsAvailable: overrides.seatsAvailable ?? 100,
    },
  });
}
