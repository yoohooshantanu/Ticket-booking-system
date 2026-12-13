import { useEffect, useState } from 'react';
import {
  EVENT_CATEGORIES,
  type CreateEventPayload,
  type Event,
  type EventCategory,
} from '../types';
import { ErrorMessage } from './ErrorMessage';

interface EventFormProps {
  initialEvent?: Event | null;
  apiError?: string | null;
  isSubmitting?: boolean;
  onSubmit: (payload: CreateEventPayload) => Promise<void> | void;
  onCancel: () => void;
}

interface FieldErrors {
  code?: string;
  name?: string;
  venue?: string;
  category?: string;
  startsAt?: string;
  ticketPriceRupees?: string;
  seatsAvailable?: string;
}

function toDateTimeLocalValue(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const offsetMinutes = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offsetMinutes * 60_000);
  return local.toISOString().slice(0, 16);
}

/**
 * Reusable event form supporting both creation and editing, converting rupee inputs into integer paise.
 */
export function EventForm({
  initialEvent = null,
  apiError = null,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: EventFormProps) {
  const [code, setCode] = useState(initialEvent?.code ?? '');
  const [name, setName] = useState(initialEvent?.name ?? '');
  const [venue, setVenue] = useState(initialEvent?.venue ?? '');
  const [category, setCategory] = useState<EventCategory>(
    initialEvent?.category ?? EVENT_CATEGORIES.CONCERT
  );
  const [startsAt, setStartsAt] = useState(
    initialEvent ? toDateTimeLocalValue(initialEvent.startsAt) : ''
  );
  const [ticketPriceRupees, setTicketPriceRupees] = useState(
    initialEvent ? (initialEvent.ticketPrice / 100).toFixed(2) : ''
  );
  const [seatsAvailable, setSeatsAvailable] = useState(
    initialEvent ? String(initialEvent.seatsAvailable) : ''
  );
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    setCode(initialEvent?.code ?? '');
    setName(initialEvent?.name ?? '');
    setVenue(initialEvent?.venue ?? '');
    setCategory(initialEvent?.category ?? EVENT_CATEGORIES.CONCERT);
    setStartsAt(initialEvent ? toDateTimeLocalValue(initialEvent.startsAt) : '');
    setTicketPriceRupees(initialEvent ? (initialEvent.ticketPrice / 100).toFixed(2) : '');
    setSeatsAvailable(initialEvent ? String(initialEvent.seatsAvailable) : '');
    setFieldErrors({});
  }, [initialEvent]);

  const validate = (): CreateEventPayload | null => {
    const errors: FieldErrors = {};

    const trimmedCode = code.trim();
    const trimmedName = name.trim();
    const trimmedVenue = venue.trim();

    if (!trimmedCode) {
      errors.code = 'Event code is required.';
    }
    if (!trimmedName) {
      errors.name = 'Event name is required.';
    }
    if (!trimmedVenue) {
      errors.venue = 'Venue is required.';
    }

    const parsedDate = Date.parse(startsAt);
    if (!startsAt || Number.isNaN(parsedDate)) {
      errors.startsAt = 'Valid start date and time is required.';
    } else if (parsedDate <= Date.now()) {
      errors.startsAt = 'Start date and time must be in the future.';
    }

    const parsedRupees = Number(ticketPriceRupees);
    if (ticketPriceRupees.trim() === '' || Number.isNaN(parsedRupees) || parsedRupees < 0) {
      errors.ticketPriceRupees = 'Ticket price must be a non-negative amount in rupees.';
    }

    const parsedSeats = Number(seatsAvailable);
    if (
      seatsAvailable.trim() === '' ||
      Number.isNaN(parsedSeats) ||
      !Number.isInteger(parsedSeats) ||
      parsedSeats < 0
    ) {
      errors.seatsAvailable = 'Seats must be a non-negative whole number.';
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return null;
    }

    return {
      code: trimmedCode,
      name: trimmedName,
      venue: trimmedVenue,
      category,
      startsAt: new Date(parsedDate).toISOString(),
      ticketPrice: Math.round(parsedRupees * 100),
      seatsAvailable: parsedSeats,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = validate();
    if (!payload) {
      return;
    }
    void onSubmit(payload);
  };

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <ErrorMessage message={apiError} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="event-code" className="block text-sm font-semibold text-slate-700">
            Event Code
          </label>
          <input
            id="event-code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="CONC-2026-001"
            className={inputClass}
          />
          {fieldErrors.code && (
            <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.code}</p>
          )}
        </div>

        <div>
          <label htmlFor="event-category" className="block text-sm font-semibold text-slate-700">
            Category
          </label>
          <select
            id="event-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as EventCategory)}
            className={inputClass}
          >
            <option value={EVENT_CATEGORIES.CONCERT}>Concert</option>
            <option value={EVENT_CATEGORIES.CONFERENCE}>Conference</option>
            <option value={EVENT_CATEGORIES.SPORTS}>Sports</option>
            <option value={EVENT_CATEGORIES.THEATRE}>Theatre</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="event-name" className="block text-sm font-semibold text-slate-700">
          Event Name
        </label>
        <input
          id="event-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Midnight Indie Live"
          className={inputClass}
        />
        {fieldErrors.name && (
          <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.name}</p>
        )}
      </div>

      <div>
        <label htmlFor="event-venue" className="block text-sm font-semibold text-slate-700">
          Venue
        </label>
        <input
          id="event-venue"
          type="text"
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          placeholder="National Stadium"
          className={inputClass}
        />
        {fieldErrors.venue && (
          <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.venue}</p>
        )}
      </div>

      <div>
        <label htmlFor="event-starts-at" className="block text-sm font-semibold text-slate-700">
          Start Date &amp; Time
        </label>
        <input
          id="event-starts-at"
          type="datetime-local"
          min={toDateTimeLocalValue(new Date().toISOString())}
          value={startsAt}
          onChange={(e) => setStartsAt(e.target.value)}
          className={inputClass}
        />
        {fieldErrors.startsAt && (
          <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.startsAt}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="event-price" className="block text-sm font-semibold text-slate-700">
            Ticket Price (₹)
          </label>
          <input
            id="event-price"
            type="number"
            min="0"
            step="0.01"
            value={ticketPriceRupees}
            onChange={(e) => setTicketPriceRupees(e.target.value)}
            placeholder="1499.00"
            className={inputClass}
          />
          {fieldErrors.ticketPriceRupees && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {fieldErrors.ticketPriceRupees}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="event-seats" className="block text-sm font-semibold text-slate-700">
            Seats Available
          </label>
          <input
            id="event-seats"
            type="number"
            min="0"
            step="1"
            value={seatsAvailable}
            onChange={(e) => setSeatsAvailable(e.target.value)}
            placeholder="100"
            className={inputClass}
          />
          {fieldErrors.seatsAvailable && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {fieldErrors.seatsAvailable}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onCancel}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSubmitting
            ? 'Saving...'
            : initialEvent
              ? 'Save Changes'
              : 'Create Event'}
        </button>
      </div>
    </form>
  );
}
