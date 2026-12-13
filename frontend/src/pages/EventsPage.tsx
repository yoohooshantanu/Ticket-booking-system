import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { bookingsApi } from '../api/bookingsApi';
import { ApiError } from '../api/client';
import { eventsApi } from '../api/eventsApi';
import { BookModal } from '../components/BookModal';
import { ErrorMessage } from '../components/ErrorMessage';
import { EventCard } from '../components/EventCard';
import { SearchFilters } from '../components/SearchFilters';
import { Spinner } from '../components/Spinner';
import { Toast, type ToastState } from '../components/Toast';
import type { Event, EventSearchParams } from '../types';

function hasActiveFilters(params: EventSearchParams | null): params is EventSearchParams {
  if (!params) {
    return false;
  }
  return Boolean(
    params.name?.trim() ||
      params.venue?.trim() ||
      params.category ||
      params.from ||
      params.to ||
      params.minPrice ||
      params.maxPrice
  );
}

/**
 * Main events dashboard displaying summary stats, search filters, event grid, and booking modal.
 */
export function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const quickQuery = searchParams.get('q') ?? '';

  const [events, setEvents] = useState<Event[]>([]);
  const [activeFilters, setActiveFilters] = useState<EventSearchParams | null>(() =>
    quickQuery ? { name: quickQuery } : null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (quickQuery) {
      setActiveFilters({ name: quickQuery });
    }
  }, [quickQuery]);

  const fetchEvents = useCallback(async (filters: EventSearchParams | null) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const result = hasActiveFilters(filters)
        ? await eventsApi.search(filters)
        : await eventsApi.listUpcoming();
      setEvents(result);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load events.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchEvents(activeFilters);
  }, [fetchEvents, activeFilters]);

  const summary = useMemo(() => {
    const categories = new Set(events.map((event) => event.category)).size;
    const venues = new Set(events.map((event) => event.venue)).size;
    return {
      total: events.length,
      categories,
      venues,
    };
  }, [events]);

  const handleSearch = (params: EventSearchParams) => {
    if (quickQuery) {
      setSearchParams({}, { replace: true });
    }
    setActiveFilters(hasActiveFilters(params) ? params : null);
  };

  const handleReset = () => {
    if (quickQuery) {
      setSearchParams({}, { replace: true });
    }
    setActiveFilters(null);
  };

  const handleOpenBookModal = (event: Event) => {
    setModalError(null);
    setSelectedEvent(event);
  };

  const handleCloseBookModal = () => {
    if (!isBooking) {
      setSelectedEvent(null);
      setModalError(null);
    }
  };

  const handleConfirmBooking = async (tickets: number) => {
    if (!selectedEvent) {
      return;
    }
    setIsBooking(true);
    setModalError(null);

    try {
      await bookingsApi.bookEvent(selectedEvent.id, tickets);
      const bookedName = selectedEvent.name;
      setSelectedEvent(null);
      setToast({
        variant: 'success',
        message: `Confirmed ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for ${bookedName}.`,
      });
      await fetchEvents(activeFilters);
    } catch (err) {
      if (
        err instanceof ApiError &&
        (err.code === 'INSUFFICIENT_SEATS' || err.code === 'EVENT_ALREADY_STARTED')
      ) {
        setSelectedEvent(null);
        setToast({
          variant: 'error',
          message: err.message,
        });
        await fetchEvents(activeFilters);
      } else {
        setModalError(err instanceof Error ? err.message : 'Failed to complete booking.');
      }
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            Explore Upcoming Events
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Discover live concerts, tech conferences, sports tournaments, and theatrical performances near you.
          </p>
        </div>

        <div className="inline-flex w-fit items-center rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 shadow-2xs tabular-nums">
          Showing {summary.total} {summary.total === 1 ? 'event' : 'events'} · {summary.categories}{' '}
          {summary.categories === 1 ? 'category' : 'categories'} · {summary.venues}{' '}
          {summary.venues === 1 ? 'venue' : 'venues'}
        </div>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />

      <SearchFilters
        initialName={quickQuery}
        onSearch={handleSearch}
        onReset={handleReset}
        isLoading={isLoading}
      />

      <ErrorMessage message={loadError} />

      {isLoading ? (
        <Spinner label="Loading upcoming events..." />
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-2xs">
          <h2 className="text-base font-semibold text-slate-900">No events found</h2>
          <p className="mt-1 text-sm text-slate-500">
            {activeFilters
              ? 'Try adjusting or resetting your search filters.'
              : 'Check back soon for newly scheduled events.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={handleOpenBookModal} />
          ))}
        </div>
      )}

      <BookModal
        event={selectedEvent}
        isSubmitting={isBooking}
        errorMessage={modalError}
        onClose={handleCloseBookModal}
        onConfirm={handleConfirmBooking}
      />
    </section>
  );
}
