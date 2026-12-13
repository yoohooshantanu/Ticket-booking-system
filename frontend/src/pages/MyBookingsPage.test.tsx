import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bookingsApi } from '../api/bookingsApi';
import { eventsApi } from '../api/eventsApi';
import { BOOKING_STATUSES, EVENT_CATEGORIES, type Booking, type Event } from '../types';
import { MyBookingsPage } from './MyBookingsPage';

vi.mock('../api/bookingsApi', () => ({
  bookingsApi: {
    listMyBookings: vi.fn(),
    cancelBooking: vi.fn(),
    bookEvent: vi.fn(),
  },
}));

vi.mock('../api/eventsApi', () => ({
  eventsApi: {
    listUpcoming: vi.fn(),
    search: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    addSeats: vi.fn(),
  },
}));

describe('MyBookingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('enables Cancel Booking only for CONFIRMED bookings whose event has not started and filters via tabs', async () => {
    const futureIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const pastIso = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

    const events: Event[] = [
      {
        id: 'evt-upcoming',
        code: 'CONC-1',
        name: 'Upcoming Concert',
        venue: 'Main Hall',
        category: EVENT_CATEGORIES.CONCERT,
        startsAt: futureIso,
        ticketPrice: 150000,
        seatsAvailable: 50,
        createdAt: pastIso,
        updatedAt: pastIso,
      },
      {
        id: 'evt-started',
        code: 'CONF-2',
        name: 'Started Conference',
        venue: 'Tech Center',
        category: EVENT_CATEGORIES.CONFERENCE,
        startsAt: pastIso,
        ticketPrice: 200000,
        seatsAvailable: 20,
        createdAt: pastIso,
        updatedAt: pastIso,
      },
      {
        id: 'evt-cancelled',
        code: 'THTR-3',
        name: 'Cancelled Theatre',
        venue: 'Opera House',
        category: EVENT_CATEGORIES.THEATRE,
        startsAt: futureIso,
        ticketPrice: 100000,
        seatsAvailable: 10,
        createdAt: pastIso,
        updatedAt: pastIso,
      },
    ];

    const bookings: Booking[] = [
      {
        id: 'bkg-1',
        userId: 'user-1',
        eventId: 'evt-upcoming',
        tickets: 2,
        totalPrice: 300000,
        bookedAt: pastIso,
        status: BOOKING_STATUSES.CONFIRMED,
        cancelledAt: null,
      },
      {
        id: 'bkg-2',
        userId: 'user-1',
        eventId: 'evt-started',
        tickets: 1,
        totalPrice: 200000,
        bookedAt: pastIso,
        status: BOOKING_STATUSES.CONFIRMED,
        cancelledAt: null,
      },
      {
        id: 'bkg-3',
        userId: 'user-1',
        eventId: 'evt-cancelled',
        tickets: 1,
        totalPrice: 100000,
        bookedAt: pastIso,
        status: BOOKING_STATUSES.CANCELLED,
        cancelledAt: pastIso,
      },
    ];

    vi.mocked(bookingsApi.listMyBookings).mockResolvedValueOnce(bookings);
    vi.mocked(eventsApi.search).mockResolvedValueOnce(events);

    render(
      <MemoryRouter>
        <MyBookingsPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Upcoming Concert')).toBeInTheDocument();
    expect(screen.getByText('Started Conference')).toBeInTheDocument();
    expect(screen.getByText('Cancelled Theatre')).toBeInTheDocument();
    expect(screen.getByText('₹3,000.00')).toBeInTheDocument();
    expect(screen.getByText('Total Tickets: 3')).toBeInTheDocument();
    expect(screen.getByText('Confirmed: 1 • Completed: 1')).toBeInTheDocument();

    const cancelButtons = screen.getAllByRole('button', { name: /cancel booking/i });
    expect(cancelButtons).toHaveLength(3);
    expect(cancelButtons.filter((btn) => !btn.hasAttribute('disabled'))).toHaveLength(1);
    expect(cancelButtons.filter((btn) => btn.hasAttribute('disabled'))).toHaveLength(2);

    fireEvent.click(screen.getByRole('tab', { name: /cancelled \(1\)/i }));
    expect(screen.getByText('Cancelled Theatre')).toBeInTheDocument();
    expect(screen.queryByText('Upcoming Concert')).not.toBeInTheDocument();
  });
});
