import { useEffect, useState } from 'react';
import type { Event } from '../types';
import { ErrorMessage } from './ErrorMessage';

interface AddSeatsModalProps {
  event: Event | null;
  apiError?: string | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirm: (seats: number) => Promise<void> | void;
}

/**
 * Compact modal dialog for adding positive integer seat inventory to an existing event.
 */
export function AddSeatsModal({
  event,
  apiError = null,
  isSubmitting = false,
  onClose,
  onConfirm,
}: AddSeatsModalProps) {
  const [seatsInput, setSeatsInput] = useState('10');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setSeatsInput('10');
    setValidationError(null);
  }, [event?.id]);

  if (!event) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(seatsInput);
    if (seatsInput.trim() === '' || Number.isNaN(parsed) || !Number.isInteger(parsed) || parsed < 1) {
      setValidationError('Enter a whole number of seats (at least 1).');
      return;
    }

    setValidationError(null);
    void onConfirm(parsed);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-seats-title"
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 id="add-seats-title" className="text-lg font-bold text-slate-900">
              Add Seats
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 tabular-nums">
              {event.name} · {event.seatsAvailable} available
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add seats dialog"
            className="rounded-lg px-2 py-1 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <ErrorMessage message={apiError ?? validationError} />

          <div>
            <label htmlFor="add-seats-input" className="block text-sm font-semibold text-slate-700">
              Seats to Add
            </label>
            <input
              id="add-seats-input"
              type="number"
              min="1"
              step="1"
              value={seatsInput}
              onChange={(e) => setSeatsInput(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSubmitting ? 'Adding...' : 'Add Seats'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
