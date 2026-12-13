import type { Event } from '@prisma/client';
import { ConflictError, NotFoundError, ValidationError } from '../errors';
import type {
  CreateEventData,
  EventSearchFilters,
  IEventRepository,
  UpdateEventData,
} from '../repositories/event.repository';

/**
 * Implements event management business logic, validation, and filtering rules.
 */
export class EventService {
  constructor(private readonly eventRepository: IEventRepository) {}

  async createEvent(data: CreateEventData): Promise<Event> {
    if (data.startsAt <= new Date()) {
      throw new ValidationError('Event start date must be in the future');
    }

    const existing = await this.eventRepository.findByCode(data.code);
    if (existing) {
      throw new ConflictError('An event with this code already exists');
    }

    return this.eventRepository.create(data);
  }

  async updateEvent(id: string, data: UpdateEventData): Promise<Event> {
    if (data.startsAt !== undefined && data.startsAt <= new Date()) {
      throw new ValidationError('Event start date must be in the future');
    }

    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    if (data.code !== undefined && data.code !== existing.code) {
      const codeOwner = await this.eventRepository.findByCode(data.code);
      if (codeOwner && codeOwner.id !== id) {
        throw new ConflictError('An event with this code already exists');
      }
    }

    return this.eventRepository.update(id, data);
  }

  async deleteEvent(id: string): Promise<void> {
    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    const hasBookings = await this.eventRepository.hasBookings(id);
    if (hasBookings) {
      throw new ConflictError('Cannot delete an event with existing bookings');
    }

    await this.eventRepository.delete(id);
  }

  async listUpcomingEvents(): Promise<Event[]> {
    return this.eventRepository.findUpcoming(new Date());
  }

  async searchEvents(filters: EventSearchFilters): Promise<Event[]> {
    return this.eventRepository.search(filters);
  }

  async addSeats(id: string, seats: number): Promise<Event> {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new ValidationError('Seats must be a positive integer');
    }

    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    return this.eventRepository.addSeats(id, seats);
  }
}
