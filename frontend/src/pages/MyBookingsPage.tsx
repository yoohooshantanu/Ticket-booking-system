import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../api/bookingsApi';
import { ApiError } from '../api/client';
import { eventsApi } from '../api/eventsApi';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ErrorMessage } from '../components/ErrorMessage';
import { CheckCircleIcon, TicketIcon } from '../components/Icons';
import { Spinner } from '../components/Spinner';
import { TicketPassCard, type EnrichedBooking } from '../components/TicketPassCard';
import { TicketPassModal } from '../components/TicketPassModal';
import { Toast, type ToastState } from '../components/Toast';
import { BOOKING_STATUSES } from '../types';
import { hasEventStarted } from '../utils/formatDate';

type BookingFilterTab = 'ALL' | 'UPCOMING' | 'PAST' | 'CANCELLED';

/**
 * Displays the authenticated user's bookings as ticket passes with stats, filters, and cancellation.
 */
export function MyBookingsPage() {
  const [bookings, setBookings] = useState<EnrichedBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [activeTab, setActiveTab] = useState<BookingFilterTab>('ALL');
  const [passToView, setPassToView] = useState<EnrichedBooking | null>(null);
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

  const stats = useMemo(() => {
    let totalTickets = 0;
    let confirmedUpcoming = 0;
    let completed = 0;
    let cancelled = 0;

    for (const booking of bookings) {
      const event = booking.resolvedEvent;
      const started = event ? hasEventStarted(event.startsAt) : true;

      if (booking.status === BOOKING_STATUSES.CANCELLED) {
        cancelled += 1;
      } else {
        totalTickets += booking.tickets;
        if (started) {
          completed += 1;
        } else {
          confirmedUpcoming += 1;
        }
      }
    }

    return {
      all: bookings.length,
      totalTickets,
      confirmedUpcoming,
      completed,
      cancelled,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (activeTab === 'ALL') {
      return bookings;
    }

    return bookings.filter((booking) => {
      const started = booking.resolvedEvent
        ? hasEventStarted(booking.resolvedEvent.startsAt)
        : true;

      if (activeTab === 'CANCELLED') {
        return booking.status === BOOKING_STATUSES.CANCELLED;
      }
      if (activeTab === 'UPCOMING') {
        return booking.status === BOOKING_STATUSES.CONFIRMED && !started;
      }
      return booking.status === BOOKING_STATUSES.CONFIRMED && started;
    });
  }, [bookings, activeTab]);

  const tabs: { key: BookingFilterTab; label: string; count: number }[] = [
    { key: 'ALL', label: `All Bookings (${stats.all})`, count: stats.all },
    { key: 'UPCOMING', label: `Upcoming (${stats.confirmedUpcoming})`, count: stats.confirmedUpcoming },
    { key: 'PAST', label: `Past (${stats.completed})`, count: stats.completed },
    { key: 'CANCELLED', label: `Cancelled (${stats.cancelled})`, count: stats.cancelled },
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review your ticket reservations, download passes, and manage cancellations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs tabular-nums">
            <TicketIcon className="h-4 w-4 text-indigo-500" />
            <span>Total Tickets: {stats.totalTickets}</span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs tabular-nums">
            <CheckCircleIcon className="h-4 w-4 text-emerald-600" />
            <span>
              Confirmed: {stats.confirmedUpcoming} • Completed: {stats.completed}
            </span>
          </div>
        </div>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
      <ErrorMessage message={loadError} />

      {!isLoading && bookings.length > 0 && (
        <div
          role="tablist"
          aria-label="Filter bookings by status"
          className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition tabular-nums ${
                  isActive
                    ? 'bg-white font-semibold text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {isLoading ? (
        <Spinner label="Loading your bookings..." />
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-2xs">
          <h2 className="text-base font-semibold text-slate-900">No bookings yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Explore upcoming events and reserve your seats.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            Browse Events
          </Link>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center shadow-2xs">
          <h2 className="text-base font-semibold text-slate-900">No bookings in this view</h2>
          <p className="mt-1 text-sm text-slate-500">
            Switch tabs to view your other ticket reservations.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <TicketPassCard
              key={booking.id}
              booking={booking}
              onViewPass={setPassToView}
              onCancelClick={setBookingToCancel}
            />
          ))}
        </div>
      )}

      <TicketPassModal booking={passToView} onClose={() => setPassToView(null)} />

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
