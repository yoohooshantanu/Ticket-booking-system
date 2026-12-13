import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EVENT_CATEGORIES, type Event } from '../types';
import { BookModal } from './BookModal';

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: 'evt-1',
    code: 'CONC-2026-001',
    name: 'Symphony Under Stars',
    venue: 'Grand Amphitheatre',
    category: EVENT_CATEGORIES.CONCERT,
    startsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    ticketPrice: 150000,
    seatsAvailable: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('BookModal', () => {
  it('updates total price when ticket count changes and caps count at seatsAvailable', () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();

    render(
      <BookModal
        event={makeEvent({ ticketPrice: 150000, seatsAvailable: 3 })}
        onClose={onClose}
        onConfirm={onConfirm}
      />
    );

    const incrementBtn = screen.getByRole('button', { name: /increase tickets/i });
    const decrementBtn = screen.getByRole('button', { name: /decrease tickets/i });

    expect(screen.getByTestId('ticket-count')).toHaveTextContent('1');
    expect(screen.getByTestId('total-price')).toHaveTextContent('₹1,500.00');
    expect(decrementBtn).toBeDisabled();

    fireEvent.click(incrementBtn);
    expect(screen.getByTestId('ticket-count')).toHaveTextContent('2');
    expect(screen.getByTestId('total-price')).toHaveTextContent('₹3,000.00');

    fireEvent.click(incrementBtn);
    expect(screen.getByTestId('ticket-count')).toHaveTextContent('3');
    expect(screen.getByTestId('total-price')).toHaveTextContent('₹4,500.00');
    expect(incrementBtn).toBeDisabled();

    fireEvent.click(incrementBtn);
    expect(screen.getByTestId('ticket-count')).toHaveTextContent('3');

    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));
    expect(onConfirm).toHaveBeenCalledWith(3);
  });
});
