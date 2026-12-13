import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { eventsApi } from '../api/eventsApi';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ErrorMessage } from '../components/ErrorMessage';
import { EventForm } from '../components/EventForm';
import { Spinner } from '../components/Spinner';
import { Toast, type ToastState } from '../components/Toast';
import type { CreateEventPayload, Event } from '../types';
import { formatEventDate } from '../utils/formatDate';
import { formatPrice } from '../utils/formatPrice';

/**
 * Admin management page for creating, editing, deleting, and adding seats to events.
 */
export function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Manage Events
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create new events, edit listings, add seat inventory, or remove unbooked events.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
        >
          + Create Event
        </button>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
      <ErrorMessage message={loadError} />

      {isLoading ? (
        <Spinner label="Loading events..." />
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <h2 className="text-base font-semibold text-slate-900">No events yet</h2>
          <p className="mt-1 text-sm text-slate-600">
            Create your first event to make tickets available for booking.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((event) => (
            <article
              key={event.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:flex-row lg:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    {event.code}
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-indigo-700">
                    {event.category}
                  </span>
                </div>

                <h2 className="text-lg font-semibold text-slate-900">{event.name}</h2>

                <p className="text-sm text-slate-600">
                  {event.venue} · {formatEventDate(event.startsAt)} ·{' '}
                  <span className="font-semibold text-slate-900">
                    {formatPrice(event.ticketPrice)}
                  </span>{' '}
                  · <span className="font-semibold">{event.seatsAvailable}</span> seats available
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(event)}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSeatsError(null);
                    setSeatsEvent(event);
                  }}
                  className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                >
                  Add seats
                </button>
                <button
                  type="button"
                  onClick={() => setEventToDelete(event)}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                >
                  Delete
                </button>
              </div>
            </article>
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
            <h2 id="event-form-title" className="mb-4 text-xl font-bold text-slate-900">
              {editingEvent ? 'Edit Event' : 'Create Event'}
            </h2>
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
