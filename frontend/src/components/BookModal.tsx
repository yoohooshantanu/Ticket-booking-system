import { useEffect, useState } from 'react';
import type { Event } from '../types';
import { formatEventDate } from '../utils/formatDate';
import { formatPrice } from '../utils/formatPrice';
import { ErrorMessage } from './ErrorMessage';

interface BookModalProps {
  event: Event | null;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onConfirm: (tickets: number) => Promise<void> | void;
}

/**
 * Modal dialog with a bounded ticket stepper (1..seatsAvailable) and live total price calculation.
 */
export function BookModal({
  event,
  isSubmitting = false,
  errorMessage = null,
  onClose,
  onConfirm,
}: BookModalProps) {
  const [tickets, setTickets] = useState(1);

  useEffect(() => {
    setTickets(1);
  }, [event?.id]);

  if (!event) {
    return null;
  }

  const maxSeats = Math.max(1, event.seatsAvailable);
  const clampedTickets = Math.min(Math.max(1, tickets), maxSeats);
  const totalPrice = event.ticketPrice * clampedTickets;

  const handleDecrement = () => {
    setTickets((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setTickets((prev) => Math.min(maxSeats, prev + 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void onConfirm(clampedTickets);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-modal-title"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="book-modal-title" className="text-xl font-bold text-slate-900">
              Book Tickets
            </h2>
            <p className="mt-1 text-sm font-medium text-indigo-700">{event.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="rounded-lg px-2 py-1 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-sm text-slate-600">
          <p className="font-medium text-slate-800">{event.venue}</p>
          <p className="mt-0.5 tabular-nums">{formatEventDate(event.startsAt)}</p>
          <p className="mt-1.5 font-medium text-slate-800 tabular-nums">
            {formatPrice(event.ticketPrice)} per ticket · {event.seatsAvailable} seats available
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <ErrorMessage message={errorMessage} />

          <div className="flex items-center justify-between">
            <span id="ticket-count-label" className="text-sm font-semibold text-slate-700">
              Tickets
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleDecrement}
                disabled={clampedTickets <= 1 || isSubmitting}
                aria-label="Decrease tickets"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-lg font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                -
              </button>
              <span
                aria-labelledby="ticket-count-label"
                data-testid="ticket-count"
                className="min-w-8 text-center text-base font-bold text-slate-900 tabular-nums"
              >
                {clampedTickets}
              </span>
              <button
                type="button"
                onClick={handleIncrement}
                disabled={clampedTickets >= event.seatsAvailable || isSubmitting}
                aria-label="Increase tickets"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-lg font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm font-medium text-slate-600">Total price</span>
            <span data-testid="total-price" className="text-xl font-bold text-slate-900 tabular-nums">
              {formatPrice(totalPrice)}
            </span>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || event.seatsAvailable <= 0}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
