import type { Booking } from '../types';
import { apiRequest } from './client';

/**
 * Bookings API endpoints for reserving tickets, listing user bookings, and cancelling.
 */
export const bookingsApi = {
  bookEvent(eventId: string, tickets: number): Promise<Booking> {
    return apiRequest<Booking>(`/events/${eventId}/book`, {
      method: 'POST',
      body: { tickets },
    });
  },

  listMyBookings(): Promise<Booking[]> {
    return apiRequest<Booking[]>('/bookings/me');
  },

  cancelBooking(bookingId: string): Promise<Booking> {
    return apiRequest<Booking>(`/bookings/${bookingId}/cancel`, {
      method: 'POST',
    });
  },
};
