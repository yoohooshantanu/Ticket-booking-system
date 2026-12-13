import type { Event } from '../types';
import { formatEventDate, formatPassDate, formatPassTime } from '../utils/formatDate';
import { formatPrice } from '../utils/formatPrice';
import { CATEGORY_META, CategoryBadge } from './CategoryBadge';
import {
  BanIcon,
  CalendarIcon,
  CheckCircleIcon,
  MapPinIcon,
  PencilIcon,
  TrashIcon,
} from './Icons';

const LOW_SEATS_THRESHOLD = 20;

interface AdminEventRowProps {
  event: Event;
  onEdit: (event: Event) => void;
  onAddSeats: (event: Event) => void;
  onDelete: (event: Event) => void;
}

/**
 * Structured horizontal admin card displaying schedule/code stub, venue info, price, remaining seats, and actions.
 */
export function AdminEventRow({
  event,
  onEdit,
  onAddSeats,
  onDelete,
}: AdminEventRowProps) {
  const categoryMeta = CATEGORY_META[event.category];
  const isSoldOut = event.seatsAvailable <= 0;
  const isLowSeats = !isSoldOut && event.seatsAvailable < LOW_SEATS_THRESHOLD;

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300 hover:shadow-md lg:flex-row lg:items-center lg:gap-5">
      {/* Left Schedule & Code Block */}
      <div className="flex shrink-0 flex-row items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 lg:w-52 lg:flex-col lg:justify-center lg:text-center">
        <div className="flex items-center gap-2.5 lg:flex-col lg:gap-1.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-indigo-600">
            {categoryMeta.icon('h-4 w-4')}
          </div>
          <p className="text-xs font-bold tracking-wide text-slate-900 tabular-nums">
            {formatPassDate(event.startsAt)} • {formatPassTime(event.startsAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-1.5 lg:justify-center">
          <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
            {event.code}
          </span>
          <CategoryBadge category={event.category} />
        </div>
      </div>

      {/* Event & Venue Info */}
      <div className="min-w-0 flex-1 space-y-1.5">
        <h2 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
          {event.name}
        </h2>
        <p className="flex items-center gap-1.5 text-sm text-slate-600">
          <MapPinIcon className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="truncate">{event.venue}</span>
        </p>
        <p className="flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
          <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>{formatEventDate(event.startsAt)}</span>
        </p>
      </div>

      {/* Ticket Price */}
      <div className="flex items-center justify-between lg:block lg:w-32 lg:shrink-0">
        <span className="text-xs font-medium text-slate-500 lg:hidden">Ticket Price</span>
        <span className="text-base font-bold tracking-tight text-slate-900 tabular-nums">
          {formatPrice(event.ticketPrice)}
        </span>
      </div>

      {/* Seat Availability */}
      <div className="lg:w-44 lg:shrink-0">
        {isSoldOut ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200/80 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 tabular-nums">
            <BanIcon className="h-3 w-3" />
            <span>Sold Out • 0 seats left</span>
          </span>
        ) : isLowSeats ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 tabular-nums">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
            <span>{event.seatsAvailable} seats left</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 tabular-nums">
            <CheckCircleIcon className="h-3 w-3" />
            <span>{event.seatsAvailable} seats left</span>
          </span>
        )}
      </div>

      {/* Right Action Stack */}
      <div className="flex shrink-0 flex-row flex-wrap gap-2 lg:w-36 lg:flex-col">
        <button
          type="button"
          onClick={() => onEdit(event)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900 lg:w-full"
        >
          <PencilIcon className="h-3.5 w-3.5 text-slate-500" />
          <span>Edit Details</span>
        </button>
        <button
          type="button"
          onClick={() => onAddSeats(event)}
          className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 lg:w-full"
        >
          <span>+ Add Seats</span>
        </button>
        <button
          type="button"
          onClick={() => onDelete(event)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 lg:w-full"
        >
          <TrashIcon className="h-3.5 w-3.5" />
          <span>Delete</span>
        </button>
      </div>
    </article>
  );
}
