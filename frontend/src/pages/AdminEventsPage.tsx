import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiError } from '../api/client';
import { eventsApi } from '../api/eventsApi';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { AdminEventRow } from '../components/AdminEventRow';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ErrorMessage } from '../components/ErrorMessage';
import { EventForm } from '../components/EventForm';
import {
  CalendarIcon,
  CheckCircleIcon,
  SearchIcon,
  TicketIcon,
} from '../components/Icons';
import { Spinner } from '../components/Spinner';
import { Toast, type ToastState } from '../components/Toast';
import type { CreateEventPayload, Event } from '../types';
import { hasEventStarted } from '../utils/formatDate';

/**
 * Admin management page with KPI cards, instant filtering, horizontal inventory rows, and CRUD modals.
 */
export function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSavingForm, setIsSavingForm] = useState(false);

  const [seatsEvent, setSeatsEvent] = useState<Event | null>(null);
  const [seatsError, setSeatsError] = useState<string | null>(null);
  const [isAddingSeats, setIsAddingSeats] = useState(false);

  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchAllEvents = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const result = await eventsApi.search({});
      setEvents(result);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load events.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAllEvents();
  }, [fetchAllEvents]);

  const stats = useMemo(() => {
    let availableSeats = 0;
    let upcomingCount = 0;

    for (const event of events) {
      availableSeats += event.seatsAvailable;
      if (!hasEventStarted(event.startsAt)) {
        upcomingCount += 1;
      }
    }

    return {
      totalEvents: events.length,
      availableSeats,
      upcomingCount,
    };
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return events;
    }
    return events.filter(
      (event) =>
        event.name.toLowerCase().includes(q) ||
        event.code.toLowerCase().includes(q) ||
        event.venue.toLowerCase().includes(q)
    );
  }, [events, searchQuery]);

  const openCreateModal = () => {
    setEditingEvent(null);
    setFormError(null);
    setIsFormOpen(true);
  };

  const openEditModal = (event: Event) => {
    setEditingEvent(event);
    setFormError(null);
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (!isSavingForm) {
      setIsFormOpen(false);
      setEditingEvent(null);
      setFormError(null);
    }
  };

  const handleSaveEvent = async (payload: CreateEventPayload) => {
    setIsSavingForm(true);
    setFormError(null);
    try {
      if (editingEvent) {
        await eventsApi.update(editingEvent.id, payload);
        setToast({ variant: 'success', message: `Updated event "${payload.name}".` });
      } else {
        await eventsApi.create(payload);
        setToast({ variant: 'success', message: `Created event "${payload.name}".` });
      }
      setIsFormOpen(false);
      setEditingEvent(null);
      await fetchAllEvents();
    } catch (err) {
      setFormError(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : 'Failed to save event.'
      );
    } finally {
      setIsSavingForm(false);
    }
  };

  const handleAddSeats = async (seats: number) => {
    if (!seatsEvent) {
      return;
    }
    setIsAddingSeats(true);
    setSeatsError(null);
    try {
      const updated = await eventsApi.addSeats(seatsEvent.id, seats);
      setSeatsEvent(null);
      setToast({
        variant: 'success',
        message: `Added ${seats} seats to "${updated.name}".`,
      });
      await fetchAllEvents();
    } catch (err) {
      setSeatsError(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : 'Failed to add seats.'
      );
    } finally {
      setIsAddingSeats(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!eventToDelete) {
      return;
    }
    setIsDeleting(true);
    try {
      await eventsApi.delete(eventToDelete.id);
      const deletedName = eventToDelete.name;
      setEventToDelete(null);
      setToast({ variant: 'success', message: `Deleted event "${deletedName}".` });
      await fetchAllEvents();
    } catch (err) {
      setEventToDelete(null);
      setToast({
        variant: 'error',
        message:
          err instanceof ApiError || err instanceof Error
            ? err.message
            : 'Failed to delete event.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header & KPI Row */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            Manage Events
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create new events, edit listings, add seat inventory, and monitor ticket bookings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-2xs">
            <CalendarIcon className="h-4 w-4 text-indigo-500" />
            <div>
              <div className="text-[11px] font-medium text-slate-500">Total Events</div>
              <div className="text-sm font-bold text-slate-900 tabular-nums">
                {stats.totalEvents}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-2xs">
            <TicketIcon className="h-4 w-4 text-indigo-500" />
            <div>
              <div className="text-[11px] font-medium text-slate-500">Seats available</div>
              <div className="text-sm font-bold text-slate-900 tabular-nums">
                {stats.availableSeats.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-2xs">
            <CheckCircleIcon className="h-4 w-4 text-emerald-600" />
            <div>
              <div className="text-[11px] font-medium text-slate-500">Upcoming</div>
              <div className="text-sm font-bold text-slate-900 tabular-nums">
                {stats.upcomingCount}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            + Create Event
          </button>
        </div>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
      <ErrorMessage message={loadError} />

      {/* Search Bar Row */}
      {!isLoading && events.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium text-slate-600 tabular-nums">
            Showing {filteredEvents.length} of {events.length}{' '}
            {events.length === 1 ? 'event' : 'events'}
          </p>

          <div className="relative w-full sm:w-72">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search managed events"
              placeholder="Search managed events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>
      )}

      {isLoading ? (
        <Spinner label="Loading events..." />
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-2xs">
          <h2 className="text-base font-semibold text-slate-900">No events yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Create your first event to make tickets available for booking.
          </p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center shadow-2xs">
          <h2 className="text-base font-semibold text-slate-900">No matching events</h2>
          <p className="mt-1 text-sm text-slate-500">
            No events match &ldquo;{searchQuery}&rdquo;. Try another name, code, or venue.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredEvents.map((event) => (
            <AdminEventRow
              key={event.id}
              event={event}
              onEdit={openEditModal}
              onAddSeats={(target) => {
                setSeatsError(null);
                setSeatsEvent(target);
              }}
              onDelete={setEventToDelete}
            />
          ))}
        </div>
      )}

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-form-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 id="event-form-title" className="text-xl font-bold text-slate-900">
                {editingEvent ? 'Edit Event' : 'Create Event'}
              </h2>
              <button
                type="button"
                onClick={closeFormModal}
                aria-label="Close event dialog"
                className="rounded-lg px-2 py-1 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <EventForm
              initialEvent={editingEvent}
              apiError={formError}
              isSubmitting={isSavingForm}
              onSubmit={handleSaveEvent}
              onCancel={closeFormModal}
            />
          </div>
        </div>
      )}

      <AddSeatsModal
        event={seatsEvent}
        apiError={seatsError}
        isSubmitting={isAddingSeats}
        onClose={() => {
          if (!isAddingSeats) {
            setSeatsEvent(null);
            setSeatsError(null);
          }
        }}
        onConfirm={handleAddSeats}
      />

      <ConfirmDialog
        isOpen={Boolean(eventToDelete)}
        title="Delete event?"
        description={
          eventToDelete
            ? `Are you sure you want to permanently delete "${eventToDelete.name}" (${eventToDelete.code})?`
            : ''
        }
        confirmLabel="Delete Event"
        cancelLabel="Cancel"
        isDangerous
        isSubmitting={isDeleting}
        onCancel={() => {
          if (!isDeleting) {
            setEventToDelete(null);
          }
        }}
        onConfirm={() => {
          void handleConfirmDelete();
        }}
      />
    </section>
  );
}
