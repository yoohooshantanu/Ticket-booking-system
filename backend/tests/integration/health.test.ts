import request from 'supertest';
import { app } from '../../src/app';
import { disconnectDatabase, resetDatabase } from '../helpers/db';

describe('GET /api/health', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('returns 200 with status ok', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });
});
