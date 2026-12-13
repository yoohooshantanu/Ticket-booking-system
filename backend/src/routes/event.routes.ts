import { Router } from 'express';
import { BookingController } from '../controllers/booking.controller';
import { EventController } from '../controllers/event.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { BookingRepository } from '../repositories/booking.repository';
import { EventRepository } from '../repositories/event.repository';
import { BookingService } from '../services/booking.service';
import { EventService } from '../services/event.service';
import { USER_ROLES } from '../types';

const eventRouter = Router();

const eventRepository = new EventRepository();
const bookingRepository = new BookingRepository();
const eventService = new EventService(eventRepository);
const bookingService = new BookingService(bookingRepository, eventRepository);
const eventController = new EventController(eventService);
const bookingController = new BookingController(bookingService);

eventRouter.use(authenticate);

// Register /search before any /:id parameterized routes.
eventRouter.get('/search', eventController.search);
eventRouter.get('/', eventController.listUpcoming);

eventRouter.post('/', requireRole(USER_ROLES.ADMIN), eventController.create);
eventRouter.put('/:id', requireRole(USER_ROLES.ADMIN), eventController.update);
eventRouter.delete('/:id', requireRole(USER_ROLES.ADMIN), eventController.remove);
eventRouter.post('/:id/add-seats', requireRole(USER_ROLES.ADMIN), eventController.addSeats);
eventRouter.post('/:id/book', bookingController.book);

export { eventRouter };
