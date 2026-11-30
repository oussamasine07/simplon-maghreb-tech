import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';

describe('GET /api/health', () => {
  it('répond { status: "ok" } sans authentification', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('renvoie un 404 JSON pour une route inconnue', async () => {
    const res = await request(app).get('/api/inexistante');

    expect(res.status).toBe(404);
    expect(res.body.message).toBeTypeOf('string');
  });
});
