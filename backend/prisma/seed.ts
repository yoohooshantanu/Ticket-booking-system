import path from 'path';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { EVENT_CATEGORIES, USER_ROLES } from '../src/types';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const prisma = new PrismaClient();

/**
 * Default password for the seeded admin account when SEED_ADMIN_PASSWORD is not set.
 */
const DEFAULT_SEED_ADMIN_PASSWORD = 'AdminPassword123!';
const ADMIN_EMAIL = 'admin@example.com';

function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

const SAMPLE_EVENTS = [
  {
    code: 'CONC-2026-001',
    name: 'Midnight Indie Live',
    venue: 'Phoenix Arena',
    category: EVENT_CATEGORIES.CONCERT,
    startsAt: daysFromNow(5),
    ticketPrice: 149900,
    seatsAvailable: 120,
  },
  {
    code: 'CONF-2026-002',
    name: 'Cloud Native Summit',
    venue: 'Bengaluru Tech Center',
    category: EVENT_CATEGORIES.CONFERENCE,
    startsAt: daysFromNow(10),
    ticketPrice: 299900,
    seatsAvailable: 200,
  },
  {
    code: 'SPRT-2026-003',
    name: 'City Derby Finals',
    venue: 'National Stadium',
    category: EVENT_CATEGORIES.SPORTS,
    startsAt: daysFromNow(14),
    ticketPrice: 99900,
    seatsAvailable: 350,
  },
  {
    code: 'THTR-2026-004',
    name: 'The Glass Stage',
    venue: 'Royal Opera House',
    category: EVENT_CATEGORIES.THEATRE,
    startsAt: daysFromNow(21),
    ticketPrice: 125000,
    seatsAvailable: 80,
  },
  {
    code: 'CONC-2026-005',
    name: 'Acoustic Sunset Sessions',
    venue: 'Lakeside Amphitheatre',
    category: EVENT_CATEGORIES.CONCERT,
    startsAt: daysFromNow(28),
    ticketPrice: 79900,
    seatsAvailable: 150,
  },
];

/**
 * Seeds the database with an admin account and five upcoming sample events across categories.
 */
async function main(): Promise<void> {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || DEFAULT_SEED_ADMIN_PASSWORD;
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {
      name: 'System Admin',
      passwordHash,
      role: USER_ROLES.ADMIN,
    },
    create: {
      name: 'System Admin',
      email: ADMIN_EMAIL,
      passwordHash,
      role: USER_ROLES.ADMIN,
    },
  });

  for (const event of SAMPLE_EVENTS) {
    await prisma.event.upsert({
      where: { code: event.code },
      update: {
        name: event.name,
        venue: event.venue,
        category: event.category,
        startsAt: event.startsAt,
        ticketPrice: event.ticketPrice,
        seatsAvailable: event.seatsAvailable,
      },
      create: event,
    });
  }

  console.log(`Seeded admin (${admin.email}) and ${SAMPLE_EVENTS.length} upcoming events.`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
