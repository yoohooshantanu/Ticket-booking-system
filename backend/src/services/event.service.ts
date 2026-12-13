import type { Event } from '@prisma/client';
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
  constructor(private readonly eventRepository: IEventRepository) {
    void this.eventRepository;
  }

  async createEvent(_data: CreateEventData): Promise<Event> {
    throw new Error('Not implemented: EventService.createEvent');
  }

  async updateEvent(_id: string, _data: UpdateEventData): Promise<Event> {
    throw new Error('Not implemented: EventService.updateEvent');
  }

  async deleteEvent(_id: string): Promise<void> {
    throw new Error('Not implemented: EventService.deleteEvent');
  }

  async listUpcomingEvents(): Promise<Event[]> {
    throw new Error('Not implemented: EventService.listUpcomingEvents');
  }

  async searchEvents(_filters: EventSearchFilters): Promise<Event[]> {
    throw new Error('Not implemented: EventService.searchEvents');
  }

  async addSeats(_id: string, _seats: number): Promise<Event> {
    throw new Error('Not implemented: EventService.addSeats');
  }
}
