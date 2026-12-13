import { EVENT_CATEGORIES, type Event, type EventCategory } from '../types';
import { formatEventDate, hasEventStarted } from '../utils/formatDate';
import { formatPrice } from '../utils/formatPrice';

interface EventCardProps {
  event: Event;
  onBook: (event: Event) => void;
}

const CATEGORY_BADGE_CLASSES: Record<EventCategory, string> = {
  [EVENT_CATEGORIES.CONCERT]: 'bg-purple-100 text-purple-800',
  [EVENT_CATEGORIES.CONFERENCE]: 'bg-sky-100 text-sky-800',
  [EVENT_CATEGORIES.SPORTS]: 'bg-emerald-100 text-emerald-800',
  [EVENT_CATEGORIES.THEATRE]: 'bg-amber-100 text-amber-800',
};

/**
 * Displays an event summary card with category badge, price, seat count, and booking action.
 */
export function EventCard({ event, onBook }: EventCardProps) {
  const isSoldOut = event.seatsAvailable <= 0;
  const isStarted = hasEventStarted(event.startsAt);
  const isDisabled = isSoldOut || isStarted;

  let buttonLabel = 'Book Tickets';
  if (isSoldOut) {
    buttonLabel = 'Sold out';
  } else if (isStarted) {
    buttonLabel = 'Started';
  }

  const badgeStyle = CATEGORY_BADGE_CLASSES[event.category] ?? 'bg-slate-100 text-slate-700';

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeStyle}`}
          >
            {event.category}
          </span>
          <span className="font-mono text-xs font-medium text-slate-400">{event.code}</span>
        </div>

        <h2 className="mt-3 text-lg font-semibold text-slate-900">{event.name}</h2>

        <dl className="mt-3 space-y-1.5 text-sm text-slate-600">
          <div className="flex items-center justify-between gap-2">
            <dt className="font-medium text-slate-500">Venue</dt>
            <dd className="text-right text-slate-800">{event.venue}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="font-medium text-slate-500">Starts</dt>
            <dd className="text-right text-slate-800">{formatEventDate(event.startsAt)}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="font-medium text-slate-500">Seats left</dt>
            <dd
              className={`font-semibold ${
                isSoldOut ? 'text-rose-600' : 'text-emerald-700'
              }`}
            >
              {event.seatsAvailable}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <span className="block text-xs text-slate-500">Per ticket</span>
          <span className="text-lg font-bold text-slate-900">
            {formatPrice(event.ticketPrice)}
          </span>
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBook(event)}
          aria-label={`${buttonLabel} for ${event.name}`}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
            isDisabled
              ? 'cursor-not-allowed bg-slate-100 text-slate-400'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {buttonLabel}
        </button>
      </div>
    </article>
  );
}
