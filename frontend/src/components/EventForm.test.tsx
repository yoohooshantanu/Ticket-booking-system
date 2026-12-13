import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EVENT_CATEGORIES } from '../types';
import { EventForm } from './EventForm';

describe('EventForm', () => {
  it('converts ticket price in rupees to integer paise on submit', () => {
    const onSubmit = vi.fn();
    const onCancel = vi.fn();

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
      target: { value: '2026-12-25T19:30' },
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
      startsAt: new Date('2026-12-25T19:30').toISOString(),
      ticketPrice: 149950,
      seatsAvailable: 75,
    });
  });
});
