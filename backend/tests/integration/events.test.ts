import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config';
import { EVENT_CATEGORIES } from '../../src/types';
import { disconnectDatabase, resetDatabase } from '../helpers/db';
import {
  createAdminWithToken,
  createEventFixture,
  createUserWithToken,
} from '../helpers/factories';

describe('Events API', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  describe('POST /api/events', () => {
    const futureIso = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    it('returns 201 and creates an event when requested by ADMIN', async () => {
      const { token } = await createAdminWithToken();
      const startsAt = futureIso();

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          code: 'CONC-2026-001',
          name: 'Symphony Night',
          venue: 'Grand Hall',
          category: EVENT_CATEGORIES.CONCERT,
          startsAt,
          ticketPrice: 250000,
          seatsAvailable: 120,
        });

      expect(response.status).toBe(201);
      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          code: 'CONC-2026-001',
          name: 'Symphony Night',
          venue: 'Grand Hall',
          category: EVENT_CATEGORIES.CONCERT,
          ticketPrice: 250000,
          seatsAvailable: 120,
        })
      );

      const saved = await prisma.event.findUnique({ where: { code: 'CONC-2026-001' } });
      expect(saved).not.toBeNull();
    });

    it('returns 403 FORBIDDEN when requested by USER', async () => {
      const { token } = await createUserWithToken();

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          code: 'CONC-2026-002',
          name: 'User Attempt',
          venue: 'Grand Hall',
          category: EVENT_CATEGORIES.CONCERT,
          startsAt: futureIso(),
          ticketPrice: 100000,
          seatsAvailable: 50,
        });

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        error: {
          code: 'FORBIDDEN',
          message: expect.any(String),
        },
      });
    });

    it('returns 401 UNAUTHORIZED when no token is provided', async () => {
      const response = await request(app).post('/api/events').send({
        code: 'CONC-2026-003',
        name: 'Unauth Event',
        venue: 'Grand Hall',
        category: EVENT_CATEGORIES.CONCERT,
        startsAt: futureIso(),
        ticketPrice: 100000,
        seatsAvailable: 50,
      });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        error: {
          code: 'UNAUTHORIZED',
          message: expect.any(String),
        },
      });
    });

    it('returns 400 VALIDATION_ERROR for missing fields, bad category, negative price, negative seats, or invalid date', async () => {
      const { token } = await createAdminWithToken();
      const baseBody = {
        code: 'VAL-2026-001',
        name: 'Valid Name',
        venue: 'Main Arena',
        category: EVENT_CATEGORIES.CONFERENCE,
        startsAt: futureIso(),
        ticketPrice: 50000,
        seatsAvailable: 100,
      };

      const invalidPayloads = [
        { ...baseBody, name: '' },
        { ...baseBody, code: undefined },
        { ...baseBody, category: 'festival' },
        { ...baseBody, ticketPrice: -100 },
        { ...baseBody, seatsAvailable: -5 },
        { ...baseBody, startsAt: 'not-a-valid-date' },
        { ...baseBody, startsAt: new Date(Date.now() - 60_000).toISOString() },
      ];

      for (const payload of invalidPayloads) {
        const response = await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${token}`)
          .send(payload);

        expect(response.status).toBe(400);
        expect(response.body).toEqual({
          error: {
            code: 'VALIDATION_ERROR',
            message: expect.any(String),
          },
        });
      }
    });

    it('returns 409 CONFLICT on duplicate event code', async () => {
      const { token } = await createAdminWithToken();
      await createEventFixture({ code: 'DUP-2026-001' });

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          code: 'DUP-2026-001',
          name: 'Duplicate Event',
          venue: 'Arena',
          category: EVENT_CATEGORIES.SPORTS,
          startsAt: futureIso(),
          ticketPrice: 100000,
          seatsAvailable: 80,
        });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        error: {
          code: 'CONFLICT',
          message: expect.any(String),
        },
      });
    });
  });

  describe('PUT /api/events/:id', () => {
    it('returns 200 and updates the event for ADMIN', async () => {
      const { token } = await createAdminWithToken();
      const existing = await createEventFixture({
        code: 'UPD-001',
        name: 'Old Name',
        ticketPrice: 100000,
      });

      const response = await request(app)
        .put(`/api/events/${existing.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          code: 'UPD-001-NEW',
          name: 'Updated Name',
          ticketPrice: 120000,
        });

      expect(response.status).toBe(200);
      expect(response.body).toEqual(
        expect.objectContaining({
          id: existing.id,
          code: 'UPD-001-NEW',
          name: 'Updated Name',
          ticketPrice: 120000,
        })
      );
    });

    it('allows an event to keep its own code on update', async () => {
      const { token } = await createAdminWithToken();
      const existing = await createEventFixture({
        code: 'SAME-CODE-001',
        name: 'Original Title',
      });

      const response = await request(app)
        .put(`/api/events/${existing.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          code: 'SAME-CODE-001',
          name: 'Renamed Title',
        });

      expect(response.status).toBe(200);
      expect(response.body.code).toBe('SAME-CODE-001');
      expect(response.body.name).toBe('Renamed Title');
    });

    it('returns 403 FORBIDDEN when requested by USER', async () => {
      const { token } = await createUserWithToken();
      const existing = await createEventFixture();

      const response = await request(app)
        .put(`/api/events/${existing.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Hacked Title' });

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        error: {
          code: 'FORBIDDEN',
          message: expect.any(String),
        },
      });
    });

    it('returns 404 NOT_FOUND for an unknown event id', async () => {
      const { token } = await createAdminWithToken();

      const response = await request(app)
        .put('/api/events/nonexistent-event-id')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Updated Name' });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        error: {
          code: 'NOT_FOUND',
          message: expect.any(String),
        },
      });
    });

    it('returns 409 CONFLICT when updating to a code already used by another event', async () => {
      const { token } = await createAdminWithToken();
      const eventA = await createEventFixture({ code: 'CODE-A' });
      await createEventFixture({ code: 'CODE-B' });

      const response = await request(app)
        .put(`/api/events/${eventA.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ code: 'CODE-B' });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        error: {
          code: 'CONFLICT',
          message: expect.any(String),
        },
      });
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('returns 204 and deletes the event when requested by ADMIN', async () => {
      const { token } = await createAdminWithToken();
      const existing = await createEventFixture();

      const response = await request(app)
        .delete(`/api/events/${existing.id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(204);

      const deleted = await prisma.event.findUnique({ where: { id: existing.id } });
      expect(deleted).toBeNull();
    });

    it('returns 403 FORBIDDEN when requested by USER', async () => {
      const { token } = await createUserWithToken();
      const existing = await createEventFixture();

      const response = await request(app)
        .delete(`/api/events/${existing.id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        error: {
          code: 'FORBIDDEN',
          message: expect.any(String),
        },
      });
    });

    it('returns 404 NOT_FOUND for an unknown event id', async () => {
      const { token } = await createAdminWithToken();

      const response = await request(app)
        .delete('/api/events/nonexistent-event-id')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        error: {
          code: 'NOT_FOUND',
          message: expect.any(String),
        },
      });
    });

    it('returns 409 CONFLICT if the event has existing bookings', async () => {
      const { token } = await createAdminWithToken();
      const { user } = await createUserWithToken();
      const existing = await createEventFixture();

      await prisma.booking.create({
        data: {
          userId: user.id,
          eventId: existing.id,
          tickets: 2,
          totalPrice: existing.ticketPrice * 2,
        },
      });

      const response = await request(app)
        .delete(`/api/events/${existing.id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        error: {
          code: 'CONFLICT',
          message: expect.any(String),
        },
      });
    });
  });

  describe('GET /api/events', () => {
    it('requires authentication', async () => {
      const response = await request(app).get('/api/events');

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        error: {
          code: 'UNAUTHORIZED',
          message: expect.any(String),
        },
      });
    });

    it('returns only upcoming events sorted by startsAt ascending', async () => {
      const { token } = await createUserWithToken();
      const now = Date.now();

      await createEventFixture({
        code: 'PAST-001',
        name: 'Past Show',
        startsAt: new Date(now - 24 * 60 * 60 * 1000),
      });
      const laterEvent = await createEventFixture({
        code: 'FUT-002',
        name: 'Later Show',
        startsAt: new Date(now + 10 * 24 * 60 * 60 * 1000),
      });
      const soonerEvent = await createEventFixture({
        code: 'FUT-001',
        name: 'Sooner Show',
        startsAt: new Date(now + 2 * 24 * 60 * 60 * 1000),
      });

      const response = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.map((e: { id: string }) => e.id)).toEqual([
        soonerEvent.id,
        laterEvent.id,
      ]);
    });
  });

  describe('GET /api/events/search', () => {
    it('filters by name, venue, category, date range, price range, and combined filters', async () => {
      const { token } = await createUserWithToken();
      const day = 24 * 60 * 60 * 1000;
      const base = Date.now();

      const rockConcert = await createEventFixture({
        code: 'SRCH-001',
        name: 'Midnight Rock Festival',
        venue: 'National Stadium',
        category: EVENT_CATEGORIES.CONCERT,
        startsAt: new Date(base + 5 * day),
        ticketPrice: 150000,
      });

      const techConf = await createEventFixture({
        code: 'SRCH-002',
        name: 'Cloud Architecture Summit',
        venue: 'Tech Convention Center',
        category: EVENT_CATEGORIES.CONFERENCE,
        startsAt: new Date(base + 15 * day),
        ticketPrice: 400000,
      });

      const jazzConcert = await createEventFixture({
        code: 'SRCH-003',
        name: 'Evening Jazz Quartet',
        venue: 'City Theatre',
        category: EVENT_CATEGORIES.CONCERT,
        startsAt: new Date(base + 25 * day),
        ticketPrice: 80000,
      });

      // Partial, case-insensitive name filter
      const byName = await request(app)
        .get('/api/events/search')
        .query({ name: 'rock' })
        .set('Authorization', `Bearer ${token}`);
      expect(byName.status).toBe(200);
      expect(byName.body.map((e: { id: string }) => e.id)).toEqual([rockConcert.id]);

      // Venue filter (partial, case-insensitive)
      const byVenue = await request(app)
        .get('/api/events/search')
        .query({ venue: 'convention' })
        .set('Authorization', `Bearer ${token}`);
      expect(byVenue.status).toBe(200);
      expect(byVenue.body.map((e: { id: string }) => e.id)).toEqual([techConf.id]);

      // Category filter
      const byCategory = await request(app)
        .get('/api/events/search')
        .query({ category: EVENT_CATEGORIES.CONCERT })
        .set('Authorization', `Bearer ${token}`);
      expect(byCategory.status).toBe(200);
      expect(byCategory.body.map((e: { id: string }) => e.id)).toEqual([
        rockConcert.id,
        jazzConcert.id,
      ]);

      // Date range filter (from/to)
      const byDate = await request(app)
        .get('/api/events/search')
        .query({
          from: new Date(base + 10 * day).toISOString(),
          to: new Date(base + 20 * day).toISOString(),
        })
        .set('Authorization', `Bearer ${token}`);
      expect(byDate.status).toBe(200);
      expect(byDate.body.map((e: { id: string }) => e.id)).toEqual([techConf.id]);

      // Price range filter (minPrice/maxPrice)
      const byPrice = await request(app)
        .get('/api/events/search')
        .query({ minPrice: '100000', maxPrice: '200000' })
        .set('Authorization', `Bearer ${token}`);
      expect(byPrice.status).toBe(200);
      expect(byPrice.body.map((e: { id: string }) => e.id)).toEqual([rockConcert.id]);

      // Combined filters
      const combined = await request(app)
        .get('/api/events/search')
        .query({
          category: EVENT_CATEGORIES.CONCERT,
          maxPrice: '100000',
          venue: 'theatre',
        })
        .set('Authorization', `Bearer ${token}`);
      expect(combined.status).toBe(200);
      expect(combined.body.map((e: { id: string }) => e.id)).toEqual([jazzConcert.id]);

      // Empty result returns []
      const empty = await request(app)
        .get('/api/events/search')
        .query({ name: 'definitely-no-matching-event' })
        .set('Authorization', `Bearer ${token}`);
      expect(empty.status).toBe(200);
      expect(empty.body).toEqual([]);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('increases seatsAvailable when requested by ADMIN', async () => {
      const { token } = await createAdminWithToken();
      const existing = await createEventFixture({ seatsAvailable: 20 });

      const response = await request(app)
        .post(`/api/events/${existing.id}/add-seats`)
        .set('Authorization', `Bearer ${token}`)
        .send({ seats: 15 });

      expect(response.status).toBe(200);
      expect(response.body.seatsAvailable).toBe(35);

      const updated = await prisma.event.findUnique({ where: { id: existing.id } });
      expect(updated!.seatsAvailable).toBe(35);
    });

    it('returns 403 FORBIDDEN when requested by USER', async () => {
      const { token } = await createUserWithToken();
      const existing = await createEventFixture({ seatsAvailable: 20 });

      const response = await request(app)
        .post(`/api/events/${existing.id}/add-seats`)
        .set('Authorization', `Bearer ${token}`)
        .send({ seats: 10 });

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        error: {
          code: 'FORBIDDEN',
          message: expect.any(String),
        },
      });
    });

    it('returns 400 VALIDATION_ERROR for seats < 1 or non-integer', async () => {
      const { token } = await createAdminWithToken();
      const existing = await createEventFixture({ seatsAvailable: 20 });

      for (const seats of [0, -3, 1.5, '5']) {
        const response = await request(app)
          .post(`/api/events/${existing.id}/add-seats`)
          .set('Authorization', `Bearer ${token}`)
          .send({ seats });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({
          error: {
            code: 'VALIDATION_ERROR',
            message: expect.any(String),
          },
        });
      }
    });
  });
});
