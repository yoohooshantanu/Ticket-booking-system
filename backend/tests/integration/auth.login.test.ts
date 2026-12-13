import bcrypt from 'bcryptjs';
import jwt, { JwtPayload } from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app';
import { config, prisma } from '../../src/config';
import { USER_ROLES } from '../../src/types';
import { disconnectDatabase, resetDatabase } from '../helpers/db';

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('returns 200 with { token, user } and a JWT decoding to sub and role for valid credentials', async () => {
    const passwordHash = await bcrypt.hash('Password123!', 10);
    const createdUser = await prisma.user.create({
      data: {
        name: 'Alice',
        email: 'alice@example.com',
        passwordHash,
        role: USER_ROLES.USER,
      },
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123!',
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).toEqual({
      id: createdUser.id,
      name: 'Alice',
      email: 'alice@example.com',
      role: USER_ROLES.USER,
    });
    expect(response.body.user).not.toHaveProperty('passwordHash');

    const decoded = jwt.verify(response.body.token, config.jwtSecret) as JwtPayload;
    expect(decoded.sub).toBe(createdUser.id);
    expect(decoded.role).toBe(USER_ROLES.USER);
  });

  it('returns 401 UNAUTHORIZED with the exact same message for wrong password and unknown email', async () => {
    const passwordHash = await bcrypt.hash('Password123!', 10);
    await prisma.user.create({
      data: {
        name: 'Alice',
        email: 'alice@example.com',
        passwordHash,
        role: USER_ROLES.USER,
      },
    });

    const wrongPasswordRes = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'WrongPassword!',
    });

    const unknownEmailRes = await request(app).post('/api/auth/login').send({
      email: 'unknown@example.com',
      password: 'Password123!',
    });

    expect(wrongPasswordRes.status).toBe(401);
    expect(unknownEmailRes.status).toBe(401);

    expect(wrongPasswordRes.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: expect.any(String),
      },
    });
    expect(unknownEmailRes.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: expect.any(String),
      },
    });
    expect(wrongPasswordRes.body.error.message).toBe(unknownEmailRes.body.error.message);
  });

  it('returns 400 VALIDATION_ERROR when required login fields are missing', async () => {
    const missingPasswordRes = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
    });

    expect(missingPasswordRes.status).toBe(400);
    expect(missingPasswordRes.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      },
    });

    const missingEmailRes = await request(app).post('/api/auth/login').send({
      password: 'Password123!',
    });

    expect(missingEmailRes.status).toBe(400);
    expect(missingEmailRes.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      },
    });
  });
});
