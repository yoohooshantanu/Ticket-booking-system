import type {
  CreateEventPayload,
  Event,
  EventSearchParams,
  UpdateEventPayload,
} from '../types';
import { apiRequest } from './client';

function toPaiseQueryValue(rupeesInput: string | undefined): string | undefined {
  if (!rupeesInput || !rupeesInput.trim()) {
    return undefined;
  }
  const parsed = Number(rupeesInput);
  if (Number.isNaN(parsed) || parsed < 0) {
    return undefined;
  }
  return String(Math.round(parsed * 100));
}

function toIsoDateQueryValue(dateInput: string | undefined, endOfDay = false): string | undefined {
  if (!dateInput || !dateInput.trim()) {
    return undefined;
  }
  const suffix = endOfDay ? 'T23:59:59.999Z' : 'T00:00:00.000Z';
  const isoCandidate = dateInput.includes('T') ? dateInput : `${dateInput}${suffix}`;
  const parsed = Date.parse(isoCandidate);
  return Number.isNaN(parsed) ? undefined : new Date(parsed).toISOString();
}

/**
 * Events API endpoints for browsing, searching, and administering events.
 */
export const eventsApi = {
  listUpcoming(): Promise<Event[]> {
    return apiRequest<Event[]>('/events');
  },

  search(params: EventSearchParams): Promise<Event[]> {
    const query = new URLSearchParams();

    if (params.name?.trim()) {
      query.set('name', params.name.trim());
    }
    if (params.venue?.trim()) {
      query.set('venue', params.venue.trim());
    }
    if (params.category) {
      query.set('category', params.category);
    }

    const fromIso = toIsoDateQueryValue(params.from, false);
    if (fromIso) {
      query.set('from', fromIso);
    }

    const toIso = toIsoDateQueryValue(params.to, true);
    if (toIso) {
      query.set('to', toIso);
    }

    const minPaise = toPaiseQueryValue(params.minPrice);
    if (minPaise !== undefined) {
      query.set('minPrice', minPaise);
    }

    const maxPaise = toPaiseQueryValue(params.maxPrice);
    if (maxPaise !== undefined) {
      query.set('maxPrice', maxPaise);
    }

    const queryString = query.toString();
    return apiRequest<Event[]>(queryString ? `/events/search?${queryString}` : '/events/search');
  },

  create(payload: CreateEventPayload): Promise<Event> {
    return apiRequest<Event>('/events', {
      method: 'POST',
      body: payload,
    });
  },

  update(id: string, payload: UpdateEventPayload): Promise<Event> {
    return apiRequest<Event>(`/events/${id}`, {
      method: 'PUT',
      body: payload,
    });
  },

  delete(id: string): Promise<void> {
    return apiRequest<void>(`/events/${id}`, {
      method: 'DELETE',
    });
  },

  addSeats(id: string, seats: number): Promise<Event> {
    return apiRequest<Event>(`/events/${id}/add-seats`, {
      method: 'POST',
      body: { seats },
    });
  },
};
