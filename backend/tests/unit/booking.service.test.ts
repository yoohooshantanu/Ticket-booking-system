import type { Booking, Event } from '@prisma/client';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../src/errors';
import type {
  BookingWithEvent,
  IBookingRepository,
} from '../../src/repositories/booking.repository';
import type { IEventRepository } from '../../src/repositories/event.repository';
import { BookingService } from '../../src/services/booking.service';
import { BOOKING_STATUSES, EVENT_CATEGORIES } from '../../src/types';

function createMockBookingRepository(): jest.Mocked<IBookingRepository> {
  return {
    findByIdWithEvent: jest.fn(),
    findByUserId: jest.fn(),
    createAtomicBooking: jest.fn(),
    cancelAndRestoreSeats: jest.fn(),
  };
}

function createMockEventRepository(): jest.Mocked<IEventRepository> {
  return {
    findById: jest.fn(),
    findByCode: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findUpcoming: jest.fn(),
    search: jest.fn(),
    addSeats: jest.fn(),
    hasBookings: jest.fn(),
  };
}

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: 'event-1',
    code: 'EVT-001',
    name: 'Rock Concert',
    venue: 'Main Arena',
    category: EVENT_CATEGORIES.CONCERT,
    startsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    ticketPrice: 125000,
    seatsAvailable: 10,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 'booking-1',
    userId: 'user-1',
    eventId: 'event-1',
    tickets: 2,
    totalPrice: 250000,
    bookedAt: new Date(),
    status: BOOKING_STATUSES.CONFIRMED,
    cancelledAt: null,
    ...overrides,
  };
}

describe('BookingService', () => {
  describe('bookTickets', () => {
    it('calculates totalPrice snapshot from event.ticketPrice * tickets and delegates atomic creation', async () => {
      const bookingRepo = createMockBookingRepository();
      const eventRepo = createMockEventRepository();
      const service = new BookingService(bookingRepo, eventRepo);

      const event = makeEvent({ ticketPrice: 175050, seatsAvailable: 5 });
      const createdBooking = makeBooking({ tickets: 3, totalPrice: 525150 });

      eventRepo.findById.mockResolvedValue(event);
      bookingRepo.createAtomicBooking.mockResolvedValue(createdBooking);

      const result = await service.bookTickets('user-1', 'event-1', 3);

      expect(bookingRepo.createAtomicBooking).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-1',
          eventId: 'event-1',
          tickets: 3,
          totalPrice: 525150,
        })
      );
      expect(result).toEqual(createdBooking);
    });

    it('throws ValidationError for non-positive or non-integer ticket counts', async () => {
      const bookingRepo = createMockBookingRepository();
      const eventRepo = createMockEventRepository();
      const service = new BookingService(bookingRepo, eventRepo);

      await expect(service.bookTickets('user-1', 'event-1', 0)).rejects.toThrow(ValidationError);
      await expect(service.bookTickets('user-1', 'event-1', -2)).rejects.toThrow(ValidationError);
      await expect(service.bookTickets('user-1', 'event-1', 1.5)).rejects.toThrow(ValidationError);

      expect(eventRepo.findById).not.toHaveBeenCalled();
      expect(bookingRepo.createAtomicBooking).not.toHaveBeenCalled();
    });

    it('throws NotFoundError when the event does not exist', async () => {
      const bookingRepo = createMockBookingRepository();
      const eventRepo = createMockEventRepository();
      const service = new BookingService(bookingRepo, eventRepo);

      eventRepo.findById.mockResolvedValue(null);

      await expect(service.bookTickets('user-1', 'missing-event', 1)).rejects.toThrow(NotFoundError);
      expect(bookingRepo.createAtomicBooking).not.toHaveBeenCalled();
    });

    it('throws ConflictError with INSUFFICIENT_SEATS when requested tickets exceed seatsAvailable', async () => {
      const bookingRepo = createMockBookingRepository();
      const eventRepo = createMockEventRepository();
      const service = new BookingService(bookingRepo, eventRepo);

      eventRepo.findById.mockResolvedValue(makeEvent({ seatsAvailable: 2 }));

      let caught: unknown;
      try {
        await service.bookTickets('user-1', 'event-1', 3);
      } catch (err) {
        caught = err;
      }

      expect(caught).toBeInstanceOf(ConflictError);
      expect((caught as ConflictError).code).toBe('INSUFFICIENT_SEATS');
      expect(bookingRepo.createAtomicBooking).not.toHaveBeenCalled();
    });

    it('throws ConflictError with INSUFFICIENT_SEATS if atomic seat decrement loses a race condition', async () => {
      const bookingRepo = createMockBookingRepository();
      const eventRepo = createMockEventRepository();
      const service = new BookingService(bookingRepo, eventRepo);

      eventRepo.findById.mockResolvedValue(makeEvent({ seatsAvailable: 1 }));
      bookingRepo.createAtomicBooking.mockResolvedValue(null);

      let caught: unknown;
      try {
        await service.bookTickets('user-1', 'event-1', 1);
      } catch (err) {
        caught = err;
      }

      expect(caught).toBeInstanceOf(ConflictError);
      expect((caught as ConflictError).code).toBe('INSUFFICIENT_SEATS');
    });

    it('throws ConflictError with EVENT_ALREADY_STARTED when booking a past event', async () => {
      const bookingRepo = createMockBookingRepository();
      const eventRepo = createMockEventRepository();
      const service = new BookingService(bookingRepo, eventRepo);

      eventRepo.findById.mockResolvedValue(
        makeEvent({ startsAt: new Date(Date.now() - 60_000), seatsAvailable: 10 })
      );

      let caught: unknown;
      try {
        await service.bookTickets('user-1', 'event-1', 1);
      } catch (err) {
        caught = err;
      }

      expect(caught).toBeInstanceOf(ConflictError);
      expect((caught as ConflictError).code).toBe('EVENT_ALREADY_STARTED');
      expect(bookingRepo.createAtomicBooking).not.toHaveBeenCalled();
    });
  });

  describe('cancelBooking', () => {
    it('throws NotFoundError when the booking does not exist', async () => {
      const bookingRepo = createMockBookingRepository();
      const eventRepo = createMockEventRepository();
      const service = new BookingService(bookingRepo, eventRepo);

      bookingRepo.findByIdWithEvent.mockResolvedValue(null);

      await expect(service.cancelBooking('user-1', 'missing-booking')).rejects.toThrow(
        NotFoundError
      );
      expect(bookingRepo.cancelAndRestoreSeats).not.toHaveBeenCalled();
    });

    it('throws ForbiddenError when a different user attempts to cancel the booking', async () => {
      const bookingRepo = createMockBookingRepository();
      const eventRepo = createMockEventRepository();
      const service = new BookingService(bookingRepo, eventRepo);

      const bookingWithEvent: BookingWithEvent = {
        ...makeBooking({ userId: 'owner-1' }),
        event: makeEvent(),
      };
      bookingRepo.findByIdWithEvent.mockResolvedValue(bookingWithEvent);

      await expect(service.cancelBooking('other-user-2', 'booking-1')).rejects.toThrow(
        ForbiddenError
      );
      expect(bookingRepo.cancelAndRestoreSeats).not.toHaveBeenCalled();
    });

    it('throws ConflictError when the booking is already cancelled', async () => {
      const bookingRepo = createMockBookingRepository();
      const eventRepo = createMockEventRepository();
      const service = new BookingService(bookingRepo, eventRepo);

      const bookingWithEvent: BookingWithEvent = {
        ...makeBooking({
          userId: 'user-1',
          status: BOOKING_STATUSES.CANCELLED,
          cancelledAt: new Date(),
        }),
        event: makeEvent(),
      };
      bookingRepo.findByIdWithEvent.mockResolvedValue(bookingWithEvent);

      await expect(service.cancelBooking('user-1', 'booking-1')).rejects.toThrow(ConflictError);
      expect(bookingRepo.cancelAndRestoreSeats).not.toHaveBeenCalled();
    });

    it('throws ConflictError with EVENT_ALREADY_STARTED when cancelling after the event started', async () => {
      const bookingRepo = createMockBookingRepository();
      const eventRepo = createMockEventRepository();
      const service = new BookingService(bookingRepo, eventRepo);

      const bookingWithEvent: BookingWithEvent = {
        ...makeBooking({ userId: 'user-1' }),
        event: makeEvent({ startsAt: new Date(Date.now() - 60_000) }),
      };
      bookingRepo.findByIdWithEvent.mockResolvedValue(bookingWithEvent);

      let caught: unknown;
      try {
        await service.cancelBooking('user-1', 'booking-1');
      } catch (err) {
        caught = err;
      }

      expect(caught).toBeInstanceOf(ConflictError);
      expect((caught as ConflictError).code).toBe('EVENT_ALREADY_STARTED');
      expect(bookingRepo.cancelAndRestoreSeats).not.toHaveBeenCalled();
    });

    it('cancels the booking and restores seats when owned by caller and event has not started', async () => {
      const bookingRepo = createMockBookingRepository();
      const eventRepo = createMockEventRepository();
      const service = new BookingService(bookingRepo, eventRepo);

      const bookingWithEvent: BookingWithEvent = {
        ...makeBooking({ id: 'booking-1', userId: 'user-1', eventId: 'event-1', tickets: 3 }),
        event: makeEvent({ id: 'event-1' }),
      };
      const cancelledBooking = makeBooking({
        id: 'booking-1',
        status: BOOKING_STATUSES.CANCELLED,
        cancelledAt: new Date(),
      });

      bookingRepo.findByIdWithEvent.mockResolvedValue(bookingWithEvent);
      bookingRepo.cancelAndRestoreSeats.mockResolvedValue(cancelledBooking);

      const result = await service.cancelBooking('user-1', 'booking-1');

      expect(bookingRepo.cancelAndRestoreSeats).toHaveBeenCalledWith(
        expect.objectContaining({
          bookingId: 'booking-1',
          eventId: 'event-1',
          tickets: 3,
          cancelledAt: expect.any(Date),
        })
      );
      expect(result).toEqual(cancelledBooking);
    });
  });
});
