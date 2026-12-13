import type { Booking } from '@prisma/client';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../errors';
import type { IBookingRepository } from '../repositories/booking.repository';
import type { IEventRepository } from '../repositories/event.repository';
import { BOOKING_STATUSES } from '../types';

/**
 * Implements atomic booking creation, seat inventory checks, and cancellation business rules.
 */
export class BookingService {
  constructor(
    private readonly bookingRepository: IBookingRepository,
    private readonly eventRepository: IEventRepository
  ) {}

  async bookTickets(userId: string, eventId: string, tickets: number): Promise<Booking> {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new ValidationError('Tickets must be a positive integer');
    }

    const event = await this.eventRepository.findById(eventId);
    if (!event) {
      throw new NotFoundError('Event not found');
    }

    const now = new Date();
    if (event.startsAt <= now) {
      throw new ConflictError('Event has already started', 'EVENT_ALREADY_STARTED');
    }

    if (tickets > event.seatsAvailable) {
      throw new ConflictError('Insufficient seats available', 'INSUFFICIENT_SEATS');
    }

    const totalPrice = event.ticketPrice * tickets;
    const booking = await this.bookingRepository.createAtomicBooking({
      userId,
      eventId,
      tickets,
      totalPrice,
      now,
    });

    if (!booking) {
      throw new ConflictError('Insufficient seats available', 'INSUFFICIENT_SEATS');
    }

    return booking;
  }

  async listUserBookings(userId: string): Promise<Booking[]> {
    return this.bookingRepository.findByUserId(userId);
  }

  async cancelBooking(userId: string, bookingId: string): Promise<Booking> {
    const booking = await this.bookingRepository.findByIdWithEvent(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }

    if (booking.userId !== userId) {
      throw new ForbiddenError('You can only cancel your own bookings');
    }

    if (booking.status === BOOKING_STATUSES.CANCELLED) {
      throw new ConflictError('Booking is already cancelled');
    }

    const now = new Date();
    if (booking.event.startsAt <= now) {
      throw new ConflictError('Event has already started', 'EVENT_ALREADY_STARTED');
    }

    return this.bookingRepository.cancelAndRestoreSeats({
      bookingId,
      eventId: booking.eventId,
      tickets: booking.tickets,
      cancelledAt: now,
    });
  }
}
