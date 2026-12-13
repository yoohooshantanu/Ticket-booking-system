import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import { eventsApi } from '../api/eventsApi';
import { EVENT_CATEGORIES, type Event } from '../types';
import { AdminEventsPage } from './AdminEventsPage';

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

describe('AdminEventsPage', () => {
  const futureIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const pastIso = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  const sampleEvents: Event[] = [
    {
      id: 'evt-1',
      code: 'CON-12',
      name: 'Dhanji',
      venue: 'National Stadium',
      category: EVENT_CATEGORIES.CONCERT,
      startsAt: futureIso,
      ticketPrice: 121200,
      seatsAvailable: 0,
      createdAt: pastIso,
      updatedAt: pastIso,
    },
    {
      id: 'evt-2',
      code: 'CONF-2026-002',
      name: 'Cloud Native Summit',
      venue: 'Bengaluru Tech Center',
      category: EVENT_CATEGORIES.CONFERENCE,
      startsAt: futureIso,
      ticketPrice: 299900,
      seatsAvailable: 200,
      createdAt: pastIso,
      updatedAt: pastIso,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders KPI stats, filters managed events, and shows 409 error on delete with bookings', async () => {
    vi.mocked(eventsApi.search).mockResolvedValueOnce(sampleEvents);
    vi.mocked(eventsApi.delete).mockRejectedValueOnce(
      new ApiError('Cannot delete an event with existing bookings', 409, 'CONFLICT')
    );

    render(
      <MemoryRouter>
        <AdminEventsPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Dhanji')).toBeInTheDocument();
    expect(screen.getByText('Cloud Native Summit')).toBeInTheDocument();
    expect(screen.getByText('Sold Out • 0 seats left')).toBeInTheDocument();
    expect(screen.getByText('200 seats left')).toBeInTheDocument();
    expect(screen.getByText('Seats available')).toBeInTheDocument();
    expect(screen.getByText('200')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/search managed events/i), {
      target: { value: 'CON-12' },
    });
    expect(screen.getByText('Dhanji')).toBeInTheDocument();
    expect(screen.queryByText('Cloud Native Summit')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /delete/i }));
    fireEvent.click(screen.getByRole('button', { name: /delete event/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Cannot delete an event with existing bookings'
    );
  });
});
