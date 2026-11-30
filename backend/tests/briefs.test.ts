import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { bearer, createCompetences, createUser, validBrief } from './helpers.js';

describe('Briefs', () => {
  let ownerToken: string;
  let otherToken: string;

  beforeEach(async () => {
    await createCompetences();
    ownerToken = (await createUser()).token;
    otherToken = (await createUser()).token;
  });

  async function createBrief(body: object = validBrief) {
    return request(app).post('/api/briefs').set(bearer(ownerToken)).send(body);
  }

  it('crée un brief humain en brouillon (201)', async () => {
    const res = await createBrief();

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ status: 'draft', origin: 'human', sources: [] });
    expect(res.body.competences).toEqual(validBrief.competences);
  });

  it('refuse un code de compétence inexistant (422)', async () => {
    const res = await createBrief({
      ...validBrief,
      competences: [
        { code: 'C3', niveau: 'N2' },
        { code: 'C99', niveau: 'N1' },
      ],
    });

    expect(res.status).toBe(422);
    expect(res.body.errors).toEqual({
      'competences.1.code': ["La compétence « C99 » n'existe pas dans le référentiel."],
    });
  });

  it('refuse un brief incomplet (422)', async () => {
    const res = await createBrief({ title: 'Sans le reste' });

    expect(res.status).toBe(422);
    expect(Object.keys(res.body.errors)).toEqual(
      expect.arrayContaining(['context', 'modalites', 'modalitesEvaluation']),
    );
  });

  it('valide un brief puis le filtre par statut', async () => {
    const { body: brief } = await createBrief();
    await createBrief({ ...validBrief, title: 'Autre brief' });

    const validated = await request(app).patch(`/api/briefs/${brief.id}/validate`).set(bearer(ownerToken));
    expect(validated.status).toBe(200);
    expect(validated.body.status).toBe('validated');

    const list = await request(app).get('/api/briefs?status=validated').set(bearer(ownerToken));
    expect(list.body.meta.total).toBe(1);
    expect(list.body.data[0].id).toBe(brief.id);
  });

  it('réserve la suppression au propriétaire', async () => {
    const { body: brief } = await createBrief();

    const forbidden = await request(app).delete(`/api/briefs/${brief.id}`).set(bearer(otherToken));
    expect(forbidden.status).toBe(403);

    const deleted = await request(app).delete(`/api/briefs/${brief.id}`).set(bearer(ownerToken));
    expect(deleted.status).toBe(204);
  });
});
