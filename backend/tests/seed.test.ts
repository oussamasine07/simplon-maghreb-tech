import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { Brief } from '../src/models/Brief.js';
import { DocumentModel } from '../src/models/Document.js';
import { User } from '../src/models/User.js';
import { DEFAULT_CORPUS_DIR, seedDatabase } from '../src/seed/seed.js';

async function corpusCounts() {
  const files = await readdir(DEFAULT_CORPUS_DIR);
  const competences = JSON.parse(await readFile(path.join(DEFAULT_CORPUS_DIR, 'competences.json'), 'utf8'));
  return {
    documents: files.filter((file) => file.endsWith('.md')).length,
    competences: competences.length as number,
  };
}

describe('Seed', () => {
  it('insère utilisateurs, compétences, documents du corpus et un brief validé', async () => {
    const expected = await corpusCounts();

    const result = await seedDatabase();

    expect(result).toEqual({ users: 2, competences: expected.competences, documents: expected.documents, briefs: 1 });

    const formateur = await User.findOne({ email: 'formateur@brieflab.test' });
    expect(formateur?.name).toBe('Formateur Démo');

    const documents = await DocumentModel.find();
    expect(documents.every((doc) => doc.indexStatus === 'not_indexed')).toBe(true);
    expect(documents.every((doc) => doc.createdBy.equals(formateur?._id))).toBe(true);
    expect(documents.every((doc) => !doc.content.startsWith('---'))).toBe(true);

    const brief = await Brief.findOne();
    expect(brief).toMatchObject({ status: 'validated', origin: 'human' });
    expect(brief?.competences.length).toBeGreaterThan(0);
  });

  it('est relançable sans doublons', async () => {
    const first = await seedDatabase();
    const second = await seedDatabase();

    expect(second).toEqual(first);
  });

  it('permet de se connecter avec un compte de démo', async () => {
    await seedDatabase();

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'coordination@brieflab.test', password: 'password' });

    expect(res.status).toBe(200);
  });
});
