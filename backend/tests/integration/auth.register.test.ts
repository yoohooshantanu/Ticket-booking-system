import bcrypt from 'bcryptjs';
import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config';
import { USER_ROLES } from '../../src/types';
import { disconnectDatabase, resetDatabase } from '../helpers/db';

describe('POST /api/auth/register', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('returns 201 with { user: { id, name, email, role } } and omits passwordHash', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Password123!',
    });

    expect(response.status).toBe(201);
    expect(response.body.user).toEqual({
      id: expect.any(String),
      name: 'Alice',
      email: 'alice@example.com',
      role: USER_ROLES.USER,
    });
    expect(response.body.user).not.toHaveProperty('passwordHash');
  });

  it('stores a hashed password in the database that differs from the plaintext password', async () => {
    const plaintextPassword = 'StrongPassword123!';

    const response = await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@example.com',
      password: plaintextPassword,
    });

    expect(response.status).toBe(201);

    const savedUser = await prisma.user.findUnique({
      where: { email: 'bob@example.com' },
    });

    expect(savedUser).not.toBeNull();
    expect(savedUser!.passwordHash).not.toBe(plaintextPassword);
    await expect(bcrypt.compare(plaintextPassword, savedUser!.passwordHash)).resolves.toBe(true);
  });

  it('returns 409 CONFLICT when registering an email that already exists (case-insensitive)', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Password123!',
    });

    const exactDuplicate = await request(app).post('/api/auth/register').send({
      name: 'Alice Again',
      email: 'alice@example.com',
      password: 'Password123!',
    });

    expect(exactDuplicate.status).toBe(409);
    expect(exactDuplicate.body).toEqual({
      error: {
        code: 'CONFLICT',
        message: expect.any(String),
      },
    });

    const caseInsensitiveDuplicate = await request(app).post('/api/auth/register').send({
      name: 'Alice Upper',
      email: 'Alice@Example.COM',
      password: 'Password123!',
    });

    expect(caseInsensitiveDuplicate.status).toBe(409);
    expect(caseInsensitiveDuplicate.body).toEqual({
      error: {
        code: 'CONFLICT',
        message: expect.any(String),
      },
    });
  });

  it('returns 400 VALIDATION_ERROR when name is missing', async () => {
    const response = await request(app).post('/api/auth/register').send({
      email: 'noname@example.com',
      password: 'Password123!',
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      },
    });
  });

  it('returns 400 VALIDATION_ERROR when email is invalid', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Charlie',
      email: 'not-an-email',
      password: 'Password123!',
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      },
    });
  });

  it('returns 400 VALIDATION_ERROR when password is shorter than 8 characters', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Charlie',
      email: 'charlie@example.com',
      password: 'short',
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      },
    });
  });

  it('ignores role: "ADMIN" in the request body and creates a USER', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Eve',
      email: 'eve@example.com',
      password: 'Password123!',
      role: USER_ROLES.ADMIN,
    });

    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe(USER_ROLES.USER);

    const savedUser = await prisma.user.findUnique({
      where: { email: 'eve@example.com' },
    });

    expect(savedUser).not.toBeNull();
    expect(savedUser!.role).toBe(USER_ROLES.USER);
  });
});
