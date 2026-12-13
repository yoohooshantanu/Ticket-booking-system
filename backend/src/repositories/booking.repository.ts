import type { Booking, Event } from '@prisma/client';
import { prisma } from '../config';
import { ConflictError } from '../errors';
import { BOOKING_STATUSES } from '../types';

export type BookingWithEvent = Booking & { event: Event };

export interface CreateAtomicBookingData {
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  now: Date;
}

export interface CancelBookingData {
  bookingId: string;
  eventId: string;
  tickets: number;
  cancelledAt: Date;
}

export interface IBookingRepository {
  findByIdWithEvent(id: string): Promise<BookingWithEvent | null>;
  findByUserId(userId: string): Promise<Booking[]>;
  createAtomicBooking(data: CreateAtomicBookingData): Promise<Booking | null>;
  cancelAndRestoreSeats(data: CancelBookingData): Promise<Booking>;
}

const MAX_SQLITE_LOCK_RETRIES = 5;

function isSqliteLockError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  const code = (error as { code?: unknown }).code;
  return (
    code === 'P2034' ||
    /SQLITE_BUSY|database is locked|write conflict/i.test(error.message)
  );
}

async function withSqliteRetry<T>(operation: () => Promise<T>): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await operation();
    } catch (error) {
      if (!isSqliteLockError(error) || attempt >= MAX_SQLITE_LOCK_RETRIES) {
        throw error;
      }
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, 10 * attempt));
    }
  }
}

/**
 * Encapsulates Prisma data access operations for the Booking model.
 */
export class BookingRepository implements IBookingRepository {
  async findByIdWithEvent(id: string): Promise<BookingWithEvent | null> {
    return prisma.booking.findUnique({
      where: { id },
      include: { event: true },
    });
  }

  async findByUserId(userId: string): Promise<Booking[]> {
    return prisma.booking.findMany({
      where: { userId },
      orderBy: { bookedAt: 'desc' },
    });
  }

  /**
   * Atomically decrements event seats (if sufficient) and creates a CONFIRMED booking.
   * Returns null if seats were depleted before the conditional update executed.
   */
  async createAtomicBooking(data: CreateAtomicBookingData): Promise<Booking | null> {
    return withSqliteRetry(() =>
      prisma.$transaction(async (tx) => {
        const updated = await tx.event.updateMany({
          where: {
            id: data.eventId,
            seatsAvailable: { gte: data.tickets },
            startsAt: { gt: data.now },
          },
          data: {
            seatsAvailable: { decrement: data.tickets },
          },
        });

        if (updated.count === 0) {
          return null;
        }

        return tx.booking.create({
          data: {
            userId: data.userId,
            eventId: data.eventId,
            tickets: data.tickets,
            totalPrice: data.totalPrice,
            status: BOOKING_STATUSES.CONFIRMED,
          },
        });
      })
    );
  }

  /**
   * Atomically marks a CONFIRMED booking as CANCELLED and restores its seats to the event.
   */
  async cancelAndRestoreSeats(data: CancelBookingData): Promise<Booking> {
    return withSqliteRetry(() =>
      prisma.$transaction(async (tx) => {
        const updated = await tx.booking.updateMany({
          where: {
            id: data.bookingId,
            status: BOOKING_STATUSES.CONFIRMED,
          },
          data: {
            status: BOOKING_STATUSES.CANCELLED,
            cancelledAt: data.cancelledAt,
          },
        });

        if (updated.count === 0) {
          throw new ConflictError('Booking is already cancelled');
        }

        await tx.event.update({
          where: { id: data.eventId },
          data: {
            seatsAvailable: { increment: data.tickets },
          },
        });

        const cancelled = await tx.booking.findUnique({
          where: { id: data.bookingId },
        });
        if (!cancelled) {
          throw new ConflictError('Booking could not be retrieved after cancellation');
        }

        return cancelled;
      })
    );
  }
}
