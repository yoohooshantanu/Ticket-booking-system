import type { Event } from '../types';
import { formatEventDate, hasEventStarted } from '../utils/formatDate';
import { formatPrice } from '../utils/formatPrice';
import { CategoryBadge } from './CategoryBadge';
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  MapPinIcon,
  TicketIcon,
} from './Icons';

const LOW_SEATS_THRESHOLD = 20;

interface EventCardProps {
  event: Event;
  onBook: (event: Event) => void;
}

/**
 * Ticket-pass styled event card with category ribbon, venue/schedule details, seat status pill, and perforated booking stub.
 */
export function EventCard({ event, onBook }: EventCardProps) {
  const isSoldOut = event.seatsAvailable <= 0;
  const isStarted = hasEventStarted(event.startsAt);
  const isLowSeats = !isSoldOut && !isStarted && event.seatsAvailable < LOW_SEATS_THRESHOLD;
  const isDisabled = isSoldOut || isStarted;

  let buttonLabel = 'Book Tickets';
  if (isSoldOut) {
    buttonLabel = 'Sold Out';
  } else if (isStarted) {
    buttonLabel = 'Event Started';
  }

  return (
    <article className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:border-indigo-200 hover:shadow-md">
      {/* Main Ticket Body */}
      <div className="p-5 pb-4">
        <div className="flex items-center justify-between gap-2">
          <CategoryBadge category={event.category} />
          <span className="font-mono text-xs font-medium text-slate-400">{event.code}</span>
        </div>

        <h2 className="mt-3.5 text-lg font-bold tracking-tight text-slate-900">{event.name}</h2>

        <div className="mt-3 space-y-2.5 text-sm">
          <div className="flex items-center gap-2 text-slate-700">
            <MapPinIcon className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="font-semibold text-slate-800">{event.venue}</span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 tabular-nums">
            <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
            <span>{formatEventDate(event.startsAt)}</span>
          </div>

          <div className="pt-0.5">
            {isSoldOut ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 tabular-nums">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" aria-hidden="true" />
                Sold Out • 0 seats remaining
              </span>
            ) : isStarted ? (
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 tabular-nums">
                Event Started
              </span>
            ) : isLowSeats ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 tabular-nums">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                {event.seatsAvailable} left • Selling fast
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 tabular-nums">
                <CheckCircleIcon className="h-3.5 w-3.5" />
                {event.seatsAvailable} seats available
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Perforated Ticket Stub Footer */}
      <div className="relative flex items-center justify-between gap-3 border-t border-dashed border-slate-200 bg-slate-50/50 px-5 py-4">
        <span
          aria-hidden="true"
          className="absolute -top-2.5 -left-2.5 h-5 w-5 rounded-full border border-slate-200 bg-[#f6f7fb]"
        />
        <span
          aria-hidden="true"
          className="absolute -top-2.5 -right-2.5 h-5 w-5 rounded-full border border-slate-200 bg-[#f6f7fb]"
        />

        <div>
          <span className="block text-xs font-medium text-slate-500">Per ticket</span>
          <span className="text-lg font-bold tracking-tight text-slate-900 tabular-nums">
            {formatPrice(event.ticketPrice)}
          </span>
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBook(event)}
          aria-label={`${buttonLabel} for ${event.name}`}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
            isDisabled
              ? 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
              : 'bg-indigo-600 text-white shadow-xs hover:bg-indigo-700'
          }`}
        >
          {!isDisabled && <TicketIcon className="h-4 w-4" />}
          <span>{buttonLabel}</span>
          {!isDisabled && <ArrowRightIcon className="h-3.5 w-3.5" />}
        </button>
      </div>
    </article>
  );
}
