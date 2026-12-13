import { BOOKING_STATUSES } from '../types';
import { formatEventDate } from '../utils/formatDate';
import { formatPrice } from '../utils/formatPrice';
import { CategoryBadge } from './CategoryBadge';
import { formatBookingCode, type EnrichedBooking } from './TicketPassCard';

interface TicketPassModalProps {
  booking: EnrichedBooking | null;
  onClose: () => void;
}

function buildQrCells(seed: string): boolean[] {
  const size = 9;
  const cells: boolean[] = [];
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const isCorner =
        (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
      if (isCorner) {
        const localR = r < 3 ? r : r - (size - 3);
        const localC = c < 3 ? c : c - (size - 3);
        cells.push(localR !== 1 || localC !== 1 || (localR === 1 && localC === 1));
      } else {
        hash ^= (r * 31 + c * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        cells.push((hash & 1) === 1);
      }
    }
  }
  return cells;
}

/**
 * Modal showing the digital ticket pass and scannable pass code for a booking.
 */
export function TicketPassModal({ booking, onClose }: TicketPassModalProps) {
  if (!booking) {
    return null;
  }

  const event = booking.resolvedEvent;
  const bookingCode = formatBookingCode(booking.id);
  const cells = buildQrCells(booking.id);
  const isConfirmed = booking.status === BOOKING_STATUSES.CONFIRMED;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-pass-modal-title"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 id="ticket-pass-modal-title" className="text-lg font-bold text-slate-900">
              Digital Event Pass
            </h2>
            <p className="font-mono text-xs text-slate-500">{bookingCode}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close ticket pass"
            className="rounded-lg px-2 py-1 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <svg
              viewBox="0 0 90 90"
              className="h-36 w-36 rounded-xl border border-slate-200 bg-white p-2.5 text-slate-900"
              role="img"
              aria-label={`QR code for ${bookingCode}`}
            >
              {cells.map((filled, idx) => {
                if (!filled) {
                  return null;
                }
                const x = (idx % 9) * 10;
                const y = Math.floor(idx / 9) * 10;
                return <rect key={idx} x={x} y={y} width="9" height="9" rx="1.5" fill="currentColor" />;
              })}
            </svg>
            <span className="mt-3 font-mono text-xs font-semibold tracking-wider text-slate-600">
              {bookingCode}
            </span>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-bold text-slate-900">
                {event?.name ?? `Event ${booking.eventId}`}
              </span>
              {event && <CategoryBadge category={event.category} />}
            </div>
            {event && (
              <>
                <p className="text-slate-600">{event.venue}</p>
                <p className="text-slate-600 tabular-nums">{formatEventDate(event.startsAt)}</p>
              </>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
            <div>
              <span className="text-slate-500">Admits: </span>
              <span className="font-bold text-slate-900 tabular-nums">
                {booking.tickets} {booking.tickets === 1 ? 'person' : 'people'}
              </span>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                isConfirmed
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              {booking.status} · {formatPrice(booking.totalPrice)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
