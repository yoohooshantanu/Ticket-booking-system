import { Router } from 'express';
import { BookingController } from '../controllers/booking.controller';
import { authenticate } from '../middleware/auth.middleware';
import { BookingRepository } from '../repositories/booking.repository';
import { EventRepository } from '../repositories/event.repository';
import { BookingService } from '../services/booking.service';

const bookingRouter = Router();

const bookingRepository = new BookingRepository();
const eventRepository = new EventRepository();
const bookingService = new BookingService(bookingRepository, eventRepository);
const bookingController = new BookingController(bookingService);

bookingRouter.use(authenticate);

bookingRouter.get('/me', bookingController.listMyBookings);
bookingRouter.post('/:id/cancel', bookingController.cancel);

export { bookingRouter };
