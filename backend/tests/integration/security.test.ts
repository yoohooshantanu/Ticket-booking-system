import request from 'supertest';
import { app } from '../../src/app';

describe('Security headers and body parser hardening', () => {
  it('sets helmet security headers and removes the X-Powered-By header', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-powered-by']).toBeUndefined();
  });

  it('returns 413 PAYLOAD_TOO_LARGE when JSON body exceeds the size limit', async () => {
    const oversizedPayload = {
      email: 'large@example.com',
      password: 'x'.repeat(20 * 1024),
    };

    const response = await request(app).post('/api/auth/login').send(oversizedPayload);

    expect(response.status).toBe(413);
    expect(response.body).toEqual({
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: expect.any(String),
      },
    });
  });

  it('returns 400 INVALID_JSON when request body contains malformed JSON', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": malformed-json');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'INVALID_JSON',
        message: expect.any(String),
      },
    });
  });
});
