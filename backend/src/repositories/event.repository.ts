import type { Event, Prisma } from '@prisma/client';
import { prisma } from '../config';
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
  async findById(id: string): Promise<Event | null> {
    return prisma.event.findUnique({ where: { id } });
  }

  async findByCode(code: string): Promise<Event | null> {
    return prisma.event.findUnique({ where: { code } });
  }

  async create(data: CreateEventData): Promise<Event> {
    return prisma.event.create({ data });
  }

  async update(id: string, data: UpdateEventData): Promise<Event> {
    return prisma.event.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await prisma.$transaction(async (tx) => {
      await tx.booking.deleteMany({
        where: {
          eventId: id,
          status: 'CANCELLED',
        },
      });

      await tx.event.delete({
        where: { id },
      });
    });
  }

  async findUpcoming(now: Date): Promise<Event[]> {
    return prisma.event.findMany({
      where: { startsAt: { gt: now } },
      orderBy: { startsAt: 'asc' },
    });
  }

  async search(filters: EventSearchFilters): Promise<Event[]> {
    const where: Prisma.EventWhereInput = {};

    if (filters.name !== undefined) {
      where.name = { contains: filters.name };
    }
    if (filters.venue !== undefined) {
      where.venue = { contains: filters.venue };
    }
    if (filters.category !== undefined) {
      where.category = filters.category;
    }
    if (filters.from !== undefined || filters.to !== undefined) {
      where.startsAt = {
        ...(filters.from !== undefined ? { gte: filters.from } : {}),
        ...(filters.to !== undefined ? { lte: filters.to } : {}),
      };
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.ticketPrice = {
        ...(filters.minPrice !== undefined ? { gte: filters.minPrice } : {}),
        ...(filters.maxPrice !== undefined ? { lte: filters.maxPrice } : {}),
      };
    }

    return prisma.event.findMany({
      where,
      orderBy: { startsAt: 'asc' },
    });
  }

  async addSeats(id: string, seats: number): Promise<Event> {
    return prisma.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    });
  }

  async hasBookings(id: string): Promise<boolean> {
    const count = await prisma.booking.count({
      where: {
        eventId: id,
        status: 'CONFIRMED',
      },
    });
    return count > 0;
  }
}
