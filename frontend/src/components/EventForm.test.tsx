import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EVENT_CATEGORIES } from '../types';
import { EventForm } from './EventForm';

function toLocalInputString(date: Date): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

describe('EventForm', () => {
  it('converts ticket price in rupees to integer paise on submit', () => {
    const onSubmit = vi.fn();
    const onCancel = vi.fn();
    const futureLocal = toLocalInputString(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));

    render(<EventForm onSubmit={onSubmit} onCancel={onCancel} />);

    fireEvent.change(screen.getByLabelText(/event code/i), {
      target: { value: 'CONC-2026-099' },
    });
    fireEvent.change(screen.getByLabelText(/event name/i), {
      target: { value: 'Sunset Symphony' },
    });
    fireEvent.change(screen.getByLabelText(/venue/i), {
      target: { value: 'Royal Amphitheatre' },
    });
    fireEvent.change(screen.getByLabelText(/category/i), {
      target: { value: EVENT_CATEGORIES.THEATRE },
    });
    fireEvent.change(screen.getByLabelText(/start date/i), {
      target: { value: futureLocal },
    });
    fireEvent.change(screen.getByLabelText(/ticket price/i), {
      target: { value: '1499.50' },
    });
    fireEvent.change(screen.getByLabelText(/seats available/i), {
      target: { value: '75' },
    });

    fireEvent.click(screen.getByRole('button', { name: /create event/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      code: 'CONC-2026-099',
      name: 'Sunset Symphony',
      venue: 'Royal Amphitheatre',
      category: EVENT_CATEGORIES.THEATRE,
      startsAt: new Date(futureLocal).toISOString(),
      ticketPrice: 149950,
      seatsAvailable: 75,
    });
  });

  it('rejects a past start date and time without submitting', () => {
    const onSubmit = vi.fn();
    const onCancel = vi.fn();
    const pastLocal = toLocalInputString(new Date(Date.now() - 60 * 60 * 1000));

    render(<EventForm onSubmit={onSubmit} onCancel={onCancel} />);

    fireEvent.change(screen.getByLabelText(/event code/i), {
      target: { value: 'PAST-2026-001' },
    });
    fireEvent.change(screen.getByLabelText(/event name/i), {
      target: { value: 'Past Show' },
    });
    fireEvent.change(screen.getByLabelText(/venue/i), {
      target: { value: 'Main Hall' },
    });
    fireEvent.change(screen.getByLabelText(/start date/i), {
      target: { value: pastLocal },
    });
    fireEvent.change(screen.getByLabelText(/ticket price/i), {
      target: { value: '500' },
    });
    fireEvent.change(screen.getByLabelText(/seats available/i), {
      target: { value: '20' },
    });

    fireEvent.click(screen.getByRole('button', { name: /create event/i }));

    expect(screen.getByText(/start date and time must be in the future/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
