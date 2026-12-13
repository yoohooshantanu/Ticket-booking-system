import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config';
import { BOOKING_STATUSES } from '../../src/types';
import { disconnectDatabase, resetDatabase } from '../helpers/db';
import {
  createAdminWithToken,
  createEventFixture,
  createUserWithToken,
} from '../helpers/factories';

describe('Bookings API', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  describe('POST /api/events/:id/book', () => {
    it('returns 201 with booking details and decreases seatsAvailable by tickets', async () => {
      const { user, token } = await createUserWithToken();
      const event = await createEventFixture({
        ticketPrice: 125000,
        seatsAvailable: 10,
      });

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 3 });

      expect(response.status).toBe(201);
      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          userId: user.id,
          eventId: event.id,
          tickets: 3,
          totalPrice: 375000,
          bookedAt: expect.any(String),
          status: BOOKING_STATUSES.CONFIRMED,
        })
      );

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent!.seatsAvailable).toBe(7);
    });

    it('snapshots ticketPrice at booking time so later event price updates do not change existing bookings', async () => {
      const { token: userToken } = await createUserWithToken();
      const { token: adminToken } = await createAdminWithToken();
      const event = await createEventFixture({
        ticketPrice: 100000,
        seatsAvailable: 10,
      });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(bookRes.status).toBe(201);
      expect(bookRes.body.totalPrice).toBe(200000);

      await request(app)
        .put(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ticketPrice: 250000 });

      const existingBooking = await prisma.booking.findUnique({
        where: { id: bookRes.body.id },
      });
      expect(existingBooking!.totalPrice).toBe(200000);
    });

    it('returns 400 VALIDATION_ERROR for invalid tickets (0, -1, 1.5, "2", missing) and leaves seats unchanged', async () => {
      const { token } = await createUserWithToken();
      const event = await createEventFixture({ seatsAvailable: 10 });

      const invalidBodies = [
        { tickets: 0 },
        { tickets: -1 },
        { tickets: 1.5 },
        { tickets: '2' },
        {},
      ];

      for (const body of invalidBodies) {
        const response = await request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${token}`)
          .send(body);

        expect(response.status).toBe(400);
        expect(response.body).toEqual({
          error: {
            code: 'VALIDATION_ERROR',
            message: expect.any(String),
          },
        });
      }

      const unchangedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(unchangedEvent!.seatsAvailable).toBe(10);
    });

    it('returns 409 INSUFFICIENT_SEATS when tickets exceed seatsAvailable and leaves seats unchanged', async () => {
      const { token } = await createUserWithToken();
      const event = await createEventFixture({ seatsAvailable: 3 });

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 4 });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        error: {
          code: 'INSUFFICIENT_SEATS',
          message: expect.any(String),
        },
      });

      const unchangedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(unchangedEvent!.seatsAvailable).toBe(3);
    });

    it('returns 409 EVENT_ALREADY_STARTED when booking a past event', async () => {
      const { token } = await createUserWithToken();
      const pastEvent = await createEventFixture({
        startsAt: new Date(Date.now() - 60 * 60 * 1000),
        seatsAvailable: 10,
      });

      const response = await request(app)
        .post(`/api/events/${pastEvent.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1 });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        error: {
          code: 'EVENT_ALREADY_STARTED',
          message: expect.any(String),
        },
      });
    });

    it('returns 404 NOT_FOUND for an unknown event id', async () => {
      const { token } = await createUserWithToken();

      const response = await request(app)
        .post('/api/events/unknown-event-id/book')
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1 });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        error: {
          code: 'NOT_FOUND',
          message: expect.any(String),
        },
      });
    });

    it('returns 401 UNAUTHORIZED when no token is provided', async () => {
      const event = await createEventFixture({ seatsAvailable: 10 });

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .send({ tickets: 1 });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        error: {
          code: 'UNAUTHORIZED',
          message: expect.any(String),
        },
      });
    });

    it('allows booking the exact remaining seats leaving 0, and rejects a subsequent booking', async () => {
      const { token } = await createUserWithToken();
      const event = await createEventFixture({ seatsAvailable: 2 });

      const firstRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 2 });

      expect(firstRes.status).toBe(201);

      const afterFirst = await prisma.event.findUnique({ where: { id: event.id } });
      expect(afterFirst!.seatsAvailable).toBe(0);

      const secondRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1 });

      expect(secondRes.status).toBe(409);
      expect(secondRes.body).toEqual({
        error: {
          code: 'INSUFFICIENT_SEATS',
          message: expect.any(String),
        },
      });
    });

    it('handles concurrent requests for the last seat atomically so only one succeeds and seats never go negative', async () => {
      const { token: tokenA } = await createUserWithToken();
      const { token: tokenB } = await createUserWithToken();
      const event = await createEventFixture({ seatsAvailable: 1 });

      const [resA, resB] = await Promise.all([
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${tokenA}`)
          .send({ tickets: 1 }),
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${tokenB}`)
          .send({ tickets: 1 }),
      ]);

      const statuses = [resA.status, resB.status].sort((a, b) => a - b);
      expect(statuses).toEqual([201, 409]);

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent!.seatsAvailable).toBe(0);

      const bookingsCount = await prisma.booking.count({ where: { eventId: event.id } });
      expect(bookingsCount).toBe(1);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('returns only the caller bookings ordered newest first', async () => {
      const { user: userA, token: tokenA } = await createUserWithToken();
      const { user: userB } = await createUserWithToken();
      const event = await createEventFixture({ ticketPrice: 50000, seatsAvailable: 20 });

      const older = await prisma.booking.create({
        data: {
          userId: userA.id,
          eventId: event.id,
          tickets: 1,
          totalPrice: 50000,
          bookedAt: new Date(Date.now() - 60_000),
        },
      });

      const newer = await prisma.booking.create({
        data: {
          userId: userA.id,
          eventId: event.id,
          tickets: 2,
          totalPrice: 100000,
          bookedAt: new Date(),
        },
      });

      await prisma.booking.create({
        data: {
          userId: userB.id,
          eventId: event.id,
          tickets: 3,
          totalPrice: 150000,
        },
      });

      const response = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${tokenA}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.map((b: { id: string }) => b.id)).toEqual([newer.id, older.id]);
    });

    it('returns 401 UNAUTHORIZED when no token is provided', async () => {
      const response = await request(app).get('/api/bookings/me');

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        error: {
          code: 'UNAUTHORIZED',
          message: expect.any(String),
        },
      });
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('cancels the booking, sets cancelledAt, and returns seats to the event', async () => {
      const { user, token } = await createUserWithToken();
      const event = await createEventFixture({ ticketPrice: 75000, seatsAvailable: 7 });
      const booking = await prisma.booking.create({
        data: {
          userId: user.id,
          eventId: event.id,
          tickets: 3,
          totalPrice: 225000,
          status: BOOKING_STATUSES.CONFIRMED,
        },
      });

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(
        expect.objectContaining({
          id: booking.id,
          status: BOOKING_STATUSES.CANCELLED,
          cancelledAt: expect.any(String),
        })
      );

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent!.seatsAvailable).toBe(10);
    });

    it('returns 403 FORBIDDEN when another user tries to cancel the booking', async () => {
      const { user: owner } = await createUserWithToken();
      const { token: otherToken } = await createUserWithToken();
      const event = await createEventFixture({ seatsAvailable: 10 });
      const booking = await prisma.booking.create({
        data: {
          userId: owner.id,
          eventId: event.id,
          tickets: 2,
          totalPrice: event.ticketPrice * 2,
        },
      });

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${otherToken}`);

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        error: {
          code: 'FORBIDDEN',
          message: expect.any(String),
        },
      });
    });

    it('returns 404 NOT_FOUND for an unknown booking id', async () => {
      const { token } = await createUserWithToken();

      const response = await request(app)
        .post('/api/bookings/unknown-booking-id/cancel')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        error: {
          code: 'NOT_FOUND',
          message: expect.any(String),
        },
      });
    });

    it('returns 409 CONFLICT if already cancelled and does not return seats twice', async () => {
      const { user, token } = await createUserWithToken();
      const event = await createEventFixture({ seatsAvailable: 10 });
      const booking = await prisma.booking.create({
        data: {
          userId: user.id,
          eventId: event.id,
          tickets: 4,
          totalPrice: event.ticketPrice * 4,
          status: BOOKING_STATUSES.CANCELLED,
          cancelledAt: new Date(),
        },
      });

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        error: {
          code: 'CONFLICT',
          message: expect.any(String),
        },
      });

      const unchangedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(unchangedEvent!.seatsAvailable).toBe(10);
    });

    it('returns 409 EVENT_ALREADY_STARTED when cancelling a booking for an event that has started', async () => {
      const { user, token } = await createUserWithToken();
      const startedEvent = await createEventFixture({
        startsAt: new Date(Date.now() - 60 * 60 * 1000),
        seatsAvailable: 10,
      });
      const booking = await prisma.booking.create({
        data: {
          userId: user.id,
          eventId: startedEvent.id,
          tickets: 2,
          totalPrice: startedEvent.ticketPrice * 2,
          status: BOOKING_STATUSES.CONFIRMED,
        },
      });

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        error: {
          code: 'EVENT_ALREADY_STARTED',
          message: expect.any(String),
        },
      });
    });
  });
});
