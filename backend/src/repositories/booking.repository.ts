import type { Booking, Event } from '@prisma/client';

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

/**
 * Encapsulates Prisma data access operations for the Booking model.
 */
export class BookingRepository implements IBookingRepository {
  async findByIdWithEvent(_id: string): Promise<BookingWithEvent | null> {
    throw new Error('Not implemented: BookingRepository.findByIdWithEvent');
  }

  async findByUserId(_userId: string): Promise<Booking[]> {
    throw new Error('Not implemented: BookingRepository.findByUserId');
  }

  async createAtomicBooking(_data: CreateAtomicBookingData): Promise<Booking | null> {
    throw new Error('Not implemented: BookingRepository.createAtomicBooking');
  }

  async cancelAndRestoreSeats(_data: CancelBookingData): Promise<Booking> {
    throw new Error('Not implemented: BookingRepository.cancelAndRestoreSeats');
  }
}
