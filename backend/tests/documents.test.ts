import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { bearer, createUser, validDocument } from './helpers.js';

describe('Documents', () => {
  let ownerToken: string;
  let otherToken: string;

  beforeEach(async () => {
    ownerToken = (await createUser()).token;
    otherToken = (await createUser()).token;
  });

  async function createDocument(body: object = validDocument) {
    return request(app).post('/api/documents').set(bearer(ownerToken)).send(body);
  }

  it('renvoie 401 sans token', async () => {
    const res = await request(app).get('/api/documents');

    expect(res.status).toBe(401);
  });

  it('crée un document (201) non indexé', async () => {
    const res = await createDocument();

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: validDocument.title,
      type: 'guide',
      indexStatus: 'not_indexed',
      indexedAt: null,
    });
    expect(res.body.id).toBeTypeOf('string');
    expect(res.body.createdBy.name).toBeTypeOf('string');
  });

  it('refuse un document invalide avec une 422 au format commun', async () => {
    const res = await createDocument({ title: '', type: 'inconnu' });

    expect(res.status).toBe(422);
    expect(res.body.message).toBeTypeOf('string');
    expect(res.body.errors.title).toEqual(['Le titre est obligatoire.']);
    expect(res.body.errors.type).toHaveLength(1);
    expect(res.body.errors.content).toHaveLength(1);
  });

  it('liste les documents avec pagination et filtres', async () => {
    await createDocument();
    await createDocument({ ...validDocument, title: 'Référentiel CDA', type: 'referentiel' });

    const all = await request(app).get('/api/documents?perPage=1').set(bearer(ownerToken));
    expect(all.status).toBe(200);
    expect(all.body.data).toHaveLength(1);
    expect(all.body.meta).toEqual({ page: 1, perPage: 1, total: 2, totalPages: 2 });

    const byType = await request(app).get('/api/documents?type=referentiel').set(bearer(ownerToken));
    expect(byType.body.data.map((doc: { title: string }) => doc.title)).toEqual(['Référentiel CDA']);

    const bySearch = await request(app).get('/api/documents?q=guide').set(bearer(ownerToken));
    expect(bySearch.body.meta.total).toBe(1);
  });

  it('renvoie 404 pour un document inexistant ou un identifiant mal formé', async () => {
    const unknown = await request(app).get('/api/documents/64b7f0c2a1b2c3d4e5f60718').set(bearer(ownerToken));
    const malformed = await request(app).get('/api/documents/abc').set(bearer(ownerToken));

    expect(unknown.status).toBe(404);
    expect(malformed.status).toBe(404);
  });

  it("interdit la modification et la suppression par un autre utilisateur (403)", async () => {
    const { body: document } = await createDocument();

    const update = await request(app)
      .put(`/api/documents/${document.id}`)
      .set(bearer(otherToken))
      .send({ ...validDocument, title: 'Piraté' });
    const remove = await request(app).delete(`/api/documents/${document.id}`).set(bearer(otherToken));

    expect(update.status).toBe(403);
    expect(remove.status).toBe(403);
  });

  it('permet au propriétaire de modifier puis supprimer son document', async () => {
    const { body: document } = await createDocument();

    const update = await request(app)
      .put(`/api/documents/${document.id}`)
      .set(bearer(ownerToken))
      .send({ ...validDocument, title: 'Titre modifié' });
    expect(update.status).toBe(200);
    expect(update.body.title).toBe('Titre modifié');

    const remove = await request(app).delete(`/api/documents/${document.id}`).set(bearer(ownerToken));
    expect(remove.status).toBe(204);

    const detail = await request(app).get(`/api/documents/${document.id}`).set(bearer(ownerToken));
    expect(detail.status).toBe(404);
  });
});
