import express, { Express } from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { config } from '../../src/config';
import { authenticate } from '../../src/middleware/auth.middleware';
import { errorHandler } from '../../src/middleware/error.middleware';
import { requireRole } from '../../src/middleware/role.middleware';
import { USER_ROLES } from '../../src/types';

function createProtectedTestApp(): Express {
  const testApp = express();
  testApp.use(express.json());

  testApp.get('/test-protected', authenticate, (req, res) => {
    res.status(200).json({ user: req.user });
  });

  testApp.get(
    '/test-admin',
    authenticate,
    requireRole(USER_ROLES.ADMIN),
    (req, res) => {
      res.status(200).json({ user: req.user });
    }
  );

  testApp.use(errorHandler);
  return testApp;
}

describe('Auth and role guard middleware', () => {
  const testApp = createProtectedTestApp();

  it('returns 401 UNAUTHORIZED when no token is provided', async () => {
    const response = await request(testApp).get('/test-protected');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: expect.any(String),
      },
    });
  });

  it('returns 401 UNAUTHORIZED when the Authorization header is malformed', async () => {
    const response = await request(testApp)
      .get('/test-protected')
      .set('Authorization', 'Token not-bearer-format');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: expect.any(String),
      },
    });
  });

  it('returns 401 UNAUTHORIZED when the token is invalid', async () => {
    const response = await request(testApp)
      .get('/test-protected')
      .set('Authorization', 'Bearer invalid.jwt.token');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: expect.any(String),
      },
    });
  });

  it('returns 401 UNAUTHORIZED when the token is expired', async () => {
    const expiredToken = jwt.sign(
      { sub: 'user-1', role: USER_ROLES.USER },
      config.jwtSecret,
      { expiresIn: '-10s' }
    );

    const response = await request(testApp)
      .get('/test-protected')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: expect.any(String),
      },
    });
  });

  it('passes through with a valid token and attaches req.user = { id, role }', async () => {
    const validToken = jwt.sign(
      { sub: 'user-123', role: USER_ROLES.USER },
      config.jwtSecret,
      { expiresIn: '1h' }
    );

    const response = await request(testApp)
      .get('/test-protected')
      .set('Authorization', `Bearer ${validToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      user: {
        id: 'user-123',
        role: USER_ROLES.USER,
      },
    });
  });

  it('returns 403 FORBIDDEN when a USER accesses an admin-only route', async () => {
    const userToken = jwt.sign(
      { sub: 'user-123', role: USER_ROLES.USER },
      config.jwtSecret,
      { expiresIn: '1h' }
    );

    const response = await request(testApp)
      .get('/test-admin')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      error: {
        code: 'FORBIDDEN',
        message: expect.any(String),
      },
    });
  });

  it('allows an ADMIN to access an admin-only route', async () => {
    const adminToken = jwt.sign(
      { sub: 'admin-1', role: USER_ROLES.ADMIN },
      config.jwtSecret,
      { expiresIn: '1h' }
    );

    const response = await request(testApp)
      .get('/test-admin')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      user: {
        id: 'admin-1',
        role: USER_ROLES.ADMIN,
      },
    });
  });
});
