import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../api/bookingsApi';
import { ApiError } from '../api/client';
import { eventsApi } from '../api/eventsApi';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ErrorMessage } from '../components/ErrorMessage';
import { Spinner } from '../components/Spinner';
import { Toast, type ToastState } from '../components/Toast';
import { BOOKING_STATUSES, type Booking, type Event } from '../types';
import { formatEventDate, hasEventStarted } from '../utils/formatDate';
import { formatPrice } from '../utils/formatPrice';

interface EnrichedBooking extends Booking {
  resolvedEvent?: Event;
}

/**
 * Displays the authenticated user's bookings with status badges and self-service cancellation.
 */
export function MyBookingsPage() {
  const [bookings, setBookings] = useState<EnrichedBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [bookingToCancel, setBookingToCancel] = useState<EnrichedBooking | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [myBookings, allEvents] = await Promise.all([
        bookingsApi.listMyBookings(),
        eventsApi.search({}),
      ]);

      const eventsById = new Map(allEvents.map((event) => [event.id, event]));
      const enriched: EnrichedBooking[] = myBookings.map((booking) => ({
        ...booking,
        resolvedEvent: booking.event ?? eventsById.get(booking.eventId),
      }));

      setBookings(enriched);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load bookings.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const handleConfirmCancel = async () => {
    if (!bookingToCancel) {
      return;
    }

    setIsCancelling(true);
    try {
      await bookingsApi.cancelBooking(bookingToCancel.id);
      const eventLabel = bookingToCancel.resolvedEvent?.name ?? 'this event';
      setBookingToCancel(null);
      setToast({
        variant: 'success',
        message: `Cancelled booking for ${eventLabel}. Seats have been returned.`,
      });
      await fetchBookings();
    } catch (err) {
      setBookingToCancel(null);
      const message =
        err instanceof ApiError || err instanceof Error
          ? err.message
          : 'Failed to cancel booking.';
      setToast({ variant: 'error', message });
      await fetchBookings();
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          My Bookings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review your ticket reservations and cancel eligible upcoming bookings.
        </p>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
      <ErrorMessage message={loadError} />

      {isLoading ? (
        <Spinner label="Loading your bookings..." />
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <h2 className="text-base font-semibold text-slate-900">No bookings yet</h2>
          <p className="mt-1 text-sm text-slate-600">
            Explore upcoming events and reserve your seats.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const event = booking.resolvedEvent;
            const isConfirmed = booking.status === BOOKING_STATUSES.CONFIRMED;
            const eventStarted = event ? hasEventStarted(event.startsAt) : true;
            const canCancel = isConfirmed && Boolean(event) && !eventStarted;

            return (
              <article
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-semibold text-slate-900">
                      {event?.name ?? `Event ${booking.eventId}`}
                    </h2>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isConfirmed
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-600">
                    <div>
                      <dt className="inline font-medium text-slate-500">Event date: </dt>
                      <dd className="inline text-slate-800">
                        {event ? formatEventDate(event.startsAt) : 'Unavailable'}
                      </dd>
                    </div>
                    <div>
                      <dt className="inline font-medium text-slate-500">Tickets: </dt>
                      <dd className="inline font-semibold text-slate-800">{booking.tickets}</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium text-slate-500">Total: </dt>
                      <dd className="inline font-semibold text-slate-900">
                        {formatPrice(booking.totalPrice)}
                      </dd>
                    </div>
                    <div>
                      <dt className="inline font-medium text-slate-500">Booked at: </dt>
                      <dd className="inline text-slate-700">
                        {formatEventDate(booking.bookedAt)}
                      </dd>
                    </div>
                  </dl>
                </div>

                {canCancel && (
                  <div className="shrink-0">
                    <button
                      type="button"
                      onClick={() => setBookingToCancel(booking)}
                      className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(bookingToCancel)}
        title="Cancel booking?"
        description={
          bookingToCancel
            ? `Are you sure you want to cancel your ${bookingToCancel.tickets} ${
                bookingToCancel.tickets === 1 ? 'ticket' : 'tickets'
              } for ${bookingToCancel.resolvedEvent?.name ?? 'this event'}?`
            : ''
        }
        confirmLabel="Confirm Cancellation"
        cancelLabel="Keep Booking"
        isDangerous
        isSubmitting={isCancelling}
        onCancel={() => {
          if (!isCancelling) {
            setBookingToCancel(null);
          }
        }}
        onConfirm={() => {
          void handleConfirmCancel();
        }}
      />
    </section>
  );
}
