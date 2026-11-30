import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { bearer, createUser, validDocument } from './helpers.js';

describe('Endpoints IA (stubs à implémenter par le candidat)', () => {
  let token: string;

  beforeEach(async () => {
    token = (await createUser()).token;
  });

  it('POST /documents/:id/index renvoie 501', async () => {
    const { body: document } = await request(app).post('/api/documents').set(bearer(token)).send(validDocument);

    const res = await request(app).post(`/api/documents/${document.id}/index`).set(bearer(token));

    expect(res.status).toBe(501);
    expect(res.body).toEqual({ message: 'Non implémenté – tâche du candidat (indexation)' });
  });

  it('POST /briefs/generate renvoie 501', async () => {
    const res = await request(app).post('/api/briefs/generate').set(bearer(token)).send({});

    expect(res.status).toBe(501);
    expect(res.body).toEqual({ message: 'Non implémenté – tâche du candidat (génération de brief)' });
  });

  it('POST /ask renvoie 501', async () => {
    const res = await request(app).post('/api/ask').set(bearer(token)).send({ question: 'Test ?' });

    expect(res.status).toBe(501);
    expect(res.body).toEqual({ message: 'Non implémenté – tâche du candidat (RAG)' });
  });

  it('les stubs exigent un token (401)', async () => {
    const responses = await Promise.all([
      request(app).post('/api/documents/64b7f0c2a1b2c3d4e5f60718/index'),
      request(app).post('/api/briefs/generate'),
      request(app).post('/api/ask'),
    ]);

    expect(responses.map((res) => res.status)).toEqual([401, 401, 401]);
  });
});
