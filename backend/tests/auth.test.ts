import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { bearer, createUser } from './helpers.js';

describe('Authentification', () => {
  it('inscrit un utilisateur et renvoie un token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Nouvelle Formatrice', email: 'Nouvelle@BriefLab.test', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTypeOf('string');
    expect(res.body.user).toMatchObject({ name: 'Nouvelle Formatrice', email: 'nouvelle@brieflab.test' });
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('refuse une inscription invalide avec une 422 détaillée', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: '', email: 'pas-un-email', password: 'court' });

    expect(res.status).toBe(422);
    expect(res.body.message).toBeTypeOf('string');
    expect(Object.keys(res.body.errors)).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  it('refuse une adresse e-mail déjà utilisée', async () => {
    await createUser({ email: 'doublon@brieflab.test' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Doublon', email: 'doublon@brieflab.test', password: 'password123' });

    expect(res.status).toBe(422);
    expect(res.body.errors.email).toHaveLength(1);
  });

  it('connecte un utilisateur avec des identifiants valides', async () => {
    await createUser({ email: 'formateur@brieflab.test', password: 'password' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'formateur@brieflab.test', password: 'password' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTypeOf('string');
    expect(res.body.user.email).toBe('formateur@brieflab.test');
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('renvoie 401 si le mot de passe est faux', async () => {
    await createUser({ email: 'formateur@brieflab.test', password: 'password' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'formateur@brieflab.test', password: 'mauvais-mot-de-passe' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ message: 'Identifiants invalides.' });
  });

  it('renvoie 401 sur /auth/me sans token ou avec un token invalide', async () => {
    const withoutToken = await request(app).get('/api/auth/me');
    const withBadToken = await request(app).get('/api/auth/me').set(bearer('token-invalide'));

    expect(withoutToken.status).toBe(401);
    expect(withBadToken.status).toBe(401);
  });

  it("renvoie l'utilisateur courant sur /auth/me", async () => {
    const { user, token } = await createUser();

    const res = await request(app).get('/api/auth/me').set(bearer(token));

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ id: user.id, email: user.email });
  });
});
