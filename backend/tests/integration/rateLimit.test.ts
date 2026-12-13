import request from 'supertest';
import { createApp } from '../../src/app';
import { disconnectDatabase, resetDatabase } from '../helpers/db';

describe('Auth rate limiting', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('returns 429 RATE_LIMITED on POST /api/auth/login after exceeding the configured limit', async () => {
    const limitedApp = createApp({
      rateLimit: {
        enabled: true,
        loginMax: 2,
        loginWindowMs: 60_000,
        registerMax: 2,
        registerWindowMs: 60_000,
      },
    });

    const payload = { email: 'nobody@example.com', password: 'WrongPassword123!' };

    const first = await request(limitedApp).post('/api/auth/login').send(payload);
    const second = await request(limitedApp).post('/api/auth/login').send(payload);
    const third = await request(limitedApp).post('/api/auth/login').send(payload);

    expect(first.status).toBe(401);
    expect(second.status).toBe(401);
    expect(third.status).toBe(429);
    expect(third.body).toEqual({
      error: {
        code: 'RATE_LIMITED',
        message: expect.any(String),
      },
    });
  });

  it('returns 429 RATE_LIMITED on POST /api/auth/register after exceeding the configured limit', async () => {
    const limitedApp = createApp({
      rateLimit: {
        enabled: true,
        loginMax: 2,
        loginWindowMs: 60_000,
        registerMax: 2,
        registerWindowMs: 60_000,
      },
    });

    const first = await request(limitedApp).post('/api/auth/register').send({
      name: 'User One',
      email: 'one@example.com',
      password: 'Password123!',
    });
    const second = await request(limitedApp).post('/api/auth/register').send({
      name: 'User Two',
      email: 'two@example.com',
      password: 'Password123!',
    });
    const third = await request(limitedApp).post('/api/auth/register').send({
      name: 'User Three',
      email: 'three@example.com',
      password: 'Password123!',
    });

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(third.status).toBe(429);
    expect(third.body).toEqual({
      error: {
        code: 'RATE_LIMITED',
        message: expect.any(String),
      },
    });
  });

  it('does not rate-limit unrelated routes when auth routes are exhausted', async () => {
    const limitedApp = createApp({
      rateLimit: {
        enabled: true,
        loginMax: 1,
        loginWindowMs: 60_000,
        registerMax: 1,
        registerWindowMs: 60_000,
      },
    });

    await request(limitedApp)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'WrongPassword123!' });

    const blockedLogin = await request(limitedApp)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'WrongPassword123!' });
    expect(blockedLogin.status).toBe(429);

    const healthRes = await request(limitedApp).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body).toEqual({ status: 'ok' });
  });
});
