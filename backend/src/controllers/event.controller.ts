import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import type { EventService } from '../services/event.service';
import { EVENT_CATEGORIES } from '../types';

const eventCategorySchema = z.enum(
  [
    EVENT_CATEGORIES.CONCERT,
    EVENT_CATEGORIES.CONFERENCE,
    EVENT_CATEGORIES.SPORTS,
    EVENT_CATEGORIES.THEATRE,
  ],
  'Invalid event category'
);

const eventDateSchema = z
  .string('Start date is required')
  .refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid start date')
  .transform((val) => new Date(val));

const createEventSchema = z.object({
  code: z.string('Event code is required').trim().min(1, 'Event code is required'),
  name: z.string('Event name is required').trim().min(1, 'Event name is required'),
  venue: z.string('Venue is required').trim().min(1, 'Venue is required'),
  category: eventCategorySchema,
  startsAt: eventDateSchema,
  ticketPrice: z
    .number('Ticket price is required')
    .int('Ticket price must be an integer')
    .min(0, 'Ticket price cannot be negative'),
  seatsAvailable: z
    .number('Seats available is required')
    .int('Seats available must be an integer')
    .min(0, 'Seats available cannot be negative'),
});

const updateEventSchema = createEventSchema.partial();

const addSeatsSchema = z.object({
  seats: z
    .number('Seats count is required')
    .int('Seats must be an integer')
    .min(1, 'Seats must be at least 1'),
});

const optionalQueryDate = z
  .string()
  .refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid date query parameter')
  .transform((val) => new Date(val))
  .optional();

const optionalQueryInt = z
  .string()
  .regex(/^\d+$/, 'Price filter must be a non-negative integer')
  .transform((val) => Number(val))
  .optional();

const searchEventsQuerySchema = z.object({
  name: z.string().trim().min(1).optional(),
  venue: z.string().trim().min(1).optional(),
  category: eventCategorySchema.optional(),
  from: optionalQueryDate,
  to: optionalQueryDate,
  minPrice: optionalQueryInt,
  maxPrice: optionalQueryInt,
});

/**
 * Handles HTTP requests and responses for listing, searching, creating, updating, and deleting events.
 */
export class EventController {
  constructor(private readonly eventService: EventService) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = createEventSchema.parse(req.body);
      const event = await this.eventService.createEvent(data);
      res.status(201).json(event);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = updateEventSchema.parse(req.body);
      const event = await this.eventService.updateEvent(String(req.params.id), data);
      res.status(200).json(event);
    } catch (error) {
      next(error);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.eventService.deleteEvent(String(req.params.id));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  listUpcoming = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const events = await this.eventService.listUpcomingEvents();
      res.status(200).json(events);
    } catch (error) {
      next(error);
    }
  };

  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters = searchEventsQuerySchema.parse(req.query);
      const events = await this.eventService.searchEvents(filters);
      res.status(200).json(events);
    } catch (error) {
      next(error);
    }
  };

  addSeats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { seats } = addSeatsSchema.parse(req.body);
      const event = await this.eventService.addSeats(String(req.params.id), seats);
      res.status(200).json(event);
    } catch (error) {
      next(error);
    }
  };
}
