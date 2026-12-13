import { BOOKING_STATUSES, type Booking, type Event } from '../types';
import {
  formatEventDate,
  formatPassDate,
  formatPassTime,
  hasEventStarted,
} from '../utils/formatDate';
import { formatPrice } from '../utils/formatPrice';
import { CATEGORY_META, CategoryBadge } from './CategoryBadge';
import {
  BanIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  MapPinIcon,
  TicketIcon,
} from './Icons';

export interface EnrichedBooking extends Booking {
  resolvedEvent?: Event;
}

export function formatBookingCode(bookingId: string): string {
  const clean = bookingId.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const suffix = clean.slice(-7).padStart(7, '0');
  return `#TKT-${suffix.slice(0, 5)}-${suffix.slice(5)}`;
}

interface TicketPassCardProps {
  booking: EnrichedBooking;
  onViewPass: (booking: EnrichedBooking) => void;
  onCancelClick: (booking: EnrichedBooking) => void;
}

/**
 * Ticket-pass style booking card with left date stub, perforated seams, middle event metadata, and right action stub.
 */
export function TicketPassCard({ booking, onViewPass, onCancelClick }: TicketPassCardProps) {
  const event = booking.resolvedEvent;
  const isConfirmed = booking.status === BOOKING_STATUSES.CONFIRMED;
  const eventStarted = event ? hasEventStarted(event.startsAt) : true;
  const canCancel = isConfirmed && Boolean(event) && !eventStarted;

  const categoryMeta = event ? CATEGORY_META[event.category] : null;
  const perTicketPrice = Math.round(booking.totalPrice / Math.max(1, booking.tickets));
  const bookingCode = formatBookingCode(booking.id);

  return (
    <article className="relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:border-slate-300 hover:shadow-md md:flex-row">
      {/* Left Ticket Stub / Date Badge */}
      <div className="relative flex shrink-0 flex-row items-center justify-between gap-3 border-b border-dashed border-slate-200 bg-slate-50/80 px-5 py-4 md:w-44 md:flex-col md:justify-center md:border-r md:border-b-0 md:px-4 md:py-5">
        <span
          aria-hidden="true"
          className="absolute -top-2.5 -right-2.5 hidden h-5 w-5 rounded-full border border-slate-200 bg-[#f6f7fb] md:block"
        />
        <span
          aria-hidden="true"
          className="absolute -right-2.5 -bottom-2.5 hidden h-5 w-5 rounded-full border border-slate-200 bg-[#f6f7fb] md:block"
        />

        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600 shadow-2xs">
          {categoryMeta ? categoryMeta.icon('h-5 w-5') : <TicketIcon className="h-5 w-5" />}
        </div>

        <div className="text-right md:text-center">
          <div className="flex items-center justify-end gap-1.5 text-sm font-bold tracking-wide text-slate-900 tabular-nums md:justify-center">
            <CalendarIcon className="h-3.5 w-3.5 text-slate-400 md:hidden" />
            <span>{event ? formatPassDate(event.startsAt) : 'DATE TBD'}</span>
          </div>
          <div className="mt-1 flex items-center justify-end gap-1 text-xs font-medium text-slate-500 tabular-nums md:justify-center">
            <ClockIcon className="h-3.5 w-3.5 text-slate-400" />
            <span>{event ? formatPassTime(event.startsAt) : '—'}</span>
          </div>
        </div>
      </div>

      {/* Middle Event & Details Body */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:px-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              {event?.name ?? `Event ${booking.eventId}`}
            </h2>
            {event && <CategoryBadge category={event.category} />}
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                isConfirmed
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-rose-200/80 bg-rose-50 text-rose-700'
              }`}
            >
              {isConfirmed ? (
                <CheckCircleIcon className="h-3.5 w-3.5" />
              ) : (
                <BanIcon className="h-3.5 w-3.5" />
              )}
              <span>{booking.status}</span>
            </span>
          </div>

          {event && (
            <p className="font-mono text-xs font-medium text-slate-400">
              Event Code: {event.code}
            </p>
          )}

          <p className="flex items-center gap-1.5 text-sm text-slate-600">
            <MapPinIcon className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{event?.venue ?? 'Venue unavailable'}</span>
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3.5 sm:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-slate-500">Tickets</dt>
            <dd className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-slate-900 tabular-nums">
              <TicketIcon className="h-3.5 w-3.5 text-indigo-500" />
              <span>
                {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
              </span>
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500">Total Paid</dt>
            <dd className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
              {formatPrice(booking.totalPrice)}
            </dd>
            <dd className="text-xs text-slate-400 tabular-nums">
              {formatPrice(perTicketPrice)} / ticket
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500">Booked on</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-800 tabular-nums">
              {formatEventDate(booking.bookedAt)}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500">Booking ID</dt>
            <dd className="mt-0.5 font-mono text-xs font-semibold text-slate-800">
              {bookingCode}
            </dd>
          </div>
        </dl>
      </div>

      {/* Right Action Stub */}
      <div className="relative flex shrink-0 flex-row items-center justify-end gap-2.5 border-t border-dashed border-slate-200 bg-slate-50/50 px-5 py-4 md:w-52 md:flex-col md:justify-center md:border-t-0 md:border-l md:px-5 md:py-5">
        <span
          aria-hidden="true"
          className="absolute -top-2.5 -left-2.5 hidden h-5 w-5 rounded-full border border-slate-200 bg-[#f6f7fb] md:block"
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-2.5 -left-2.5 hidden h-5 w-5 rounded-full border border-slate-200 bg-[#f6f7fb] md:block"
        />

        <button
          type="button"
          onClick={() => onViewPass(booking)}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <TicketIcon className="h-4 w-4 text-slate-500" />
          <span>View Ticket / QR</span>
        </button>

        <button
          type="button"
          disabled={!canCancel}
          onClick={() => onCancelClick(booking)}
          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-rose-500 ${
            canCancel
              ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
              : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
          }`}
        >
          <BanIcon className="h-4 w-4" />
          <span>Cancel Booking</span>
        </button>
      </div>
    </article>
  );
}
