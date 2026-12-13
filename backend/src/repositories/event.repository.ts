import type { Event } from '@prisma/client';
import type { EventCategory } from '../types';

export interface CreateEventData {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

export type UpdateEventData = Partial<CreateEventData>;

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: EventCategory;
  from?: Date;
  to?: Date;
  minPrice?: number;
  maxPrice?: number;
}

export interface IEventRepository {
  findById(id: string): Promise<Event | null>;
  findByCode(code: string): Promise<Event | null>;
  create(data: CreateEventData): Promise<Event>;
  update(id: string, data: UpdateEventData): Promise<Event>;
  delete(id: string): Promise<void>;
  findUpcoming(now: Date): Promise<Event[]>;
  search(filters: EventSearchFilters): Promise<Event[]>;
  addSeats(id: string, seats: number): Promise<Event>;
  hasBookings(id: string): Promise<boolean>;
}

/**
 * Encapsulates Prisma data access operations for the Event model.
 */
export class EventRepository implements IEventRepository {
  async findById(_id: string): Promise<Event | null> {
    throw new Error('Not implemented: EventRepository.findById');
  }

  async findByCode(_code: string): Promise<Event | null> {
    throw new Error('Not implemented: EventRepository.findByCode');
  }

  async create(_data: CreateEventData): Promise<Event> {
    throw new Error('Not implemented: EventRepository.create');
  }

  async update(_id: string, _data: UpdateEventData): Promise<Event> {
    throw new Error('Not implemented: EventRepository.update');
  }

  async delete(_id: string): Promise<void> {
    throw new Error('Not implemented: EventRepository.delete');
  }

  async findUpcoming(_now: Date): Promise<Event[]> {
    throw new Error('Not implemented: EventRepository.findUpcoming');
  }

  async search(_filters: EventSearchFilters): Promise<Event[]> {
    throw new Error('Not implemented: EventRepository.search');
  }

  async addSeats(_id: string, _seats: number): Promise<Event> {
    throw new Error('Not implemented: EventRepository.addSeats');
  }

  async hasBookings(_id: string): Promise<boolean> {
    throw new Error('Not implemented: EventRepository.hasBookings');
  }
}
