import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EVENT_CATEGORIES, type Event } from '../types';
import { EventCard } from './EventCard';

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: 'evt-1',
    code: 'CONC-2026-001',
    name: 'Symphony Under Stars',
    venue: 'Grand Amphitheatre',
    category: EVENT_CATEGORIES.CONCERT,
    startsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    ticketPrice: 150000,
    seatsAvailable: 25,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('EventCard', () => {
  it('disables the book button and labels it "Sold out" when seatsAvailable is 0', () => {
    const onBook = vi.fn();
    render(<EventCard event={makeEvent({ seatsAvailable: 0 })} onBook={onBook} />);

    const button = screen.getByRole('button', { name: /sold out/i });
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent('Sold out');
  });

  it('disables the book button and labels it "Started" when the event has started', () => {
    const onBook = vi.fn();
    const pastIso = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    render(<EventCard event={makeEvent({ startsAt: pastIso, seatsAvailable: 10 })} onBook={onBook} />);

    const button = screen.getByRole('button', { name: /started/i });
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent('Started');
  });

  it('enables the book button and calls onBook for an upcoming event with seats', () => {
    const onBook = vi.fn();
    const event = makeEvent({ seatsAvailable: 10 });

    render(<EventCard event={event} onBook={onBook} />);

    const button = screen.getByRole('button', { name: /book tickets/i });
    expect(button).toBeEnabled();

    fireEvent.click(button);
    expect(onBook).toHaveBeenCalledWith(event);
  });
});
