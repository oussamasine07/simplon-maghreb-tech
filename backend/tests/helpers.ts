import { Competence } from '../src/models/Competence.js';
import { User } from '../src/models/User.js';
import { signToken } from '../src/utils/jwt.js';

let userCounter = 0;

/** Crée un utilisateur en base et renvoie son token JWT. */
export async function createUser(overrides: { name?: string; email?: string; password?: string } = {}) {
  userCounter += 1;
  const user = await User.create({
    name: `Utilisateur ${userCounter}`,
    email: `utilisateur${userCounter}@brieflab.test`,
    password: 'password123',
    ...overrides,
  });
  return { user, token: signToken(user.id) };
}

export function bearer(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export async function createCompetences() {
  await Competence.insertMany([
    { code: 'C3', type: 'technique', libelle: 'Développer des composants métier' },
    { code: 'CT4', type: 'transversale', libelle: 'Rechercher de façon méthodique des pistes de résolution' },
  ]);
}

export const validDocument = {
  title: 'Guide de test',
  type: 'guide',
  source: 'Tests automatisés',
  content: '# Titre\n\nContenu du guide.',
};

export const validBrief = {
  title: 'Brief de test',
  context: 'Contexte du projet.',
  userStories: ['En tant que formateur, je veux tester afin de vérifier.'],
  modalites: { mode: 'individuel', dureeJours: 3 },
  livrables: ['Dépôt GitHub'],
  criteresPerformance: ['Les tests passent.'],
  modalitesEvaluation: 'Soutenance de 20 minutes.',
  competences: [
    { code: 'C3', niveau: 'N2' },
    { code: 'CT4', niveau: 'N1' },
  ],
};
