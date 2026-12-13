import type { Booking } from '@prisma/client';
import type { IBookingRepository } from '../repositories/booking.repository';
import type { IEventRepository } from '../repositories/event.repository';

/**
 * Implements atomic booking creation, seat inventory checks, and cancellation business rules.
 */
export class BookingService {
  constructor(
    private readonly bookingRepository: IBookingRepository,
    private readonly eventRepository: IEventRepository
  ) {
    void this.bookingRepository;
    void this.eventRepository;
  }

  async bookTickets(_userId: string, _eventId: string, _tickets: number): Promise<Booking> {
    throw new Error('Not implemented: BookingService.bookTickets');
  }

  async listUserBookings(_userId: string): Promise<Booking[]> {
    throw new Error('Not implemented: BookingService.listUserBookings');
  }

  async cancelBooking(_userId: string, _bookingId: string): Promise<Booking> {
    throw new Error('Not implemented: BookingService.cancelBooking');
  }
}
