import type { BriefInput } from '../validators/brief.schema.js';

export const DEMO_PASSWORD = 'password';

export const DEMO_USERS = {
  formateur: { name: 'Formateur Démo', email: 'formateur@brieflab.test', password: DEMO_PASSWORD },
  coordination: { name: 'Coordination Démo', email: 'coordination@brieflab.test', password: DEMO_PASSWORD },
} as const;

/** Champs structurés du brief humain, repris à la main depuis `corpus/exemple-brief-api-lms.md`. */
export const DEMO_BRIEF = {
  title: "API REST d'une plateforme de cours en ligne « Taalim »",
  context:
    "L'association « Taalim » propose des cours de soutien gratuits aux collégiens de Béni Mellal. " +
    "Les bénévoles gèrent aujourd'hui les cours dans un tableur partagé et perdent régulièrement des inscriptions. " +
    "Tu es développeur backend dans l'équipe technique de l'association : tu dois concevoir l'API REST " +
    'qui servira de base à la future application web.',
  userStories: [
    'En tant que bénévole, je veux créer un cours (titre, matière, niveau, date, places) afin de le proposer aux élèves.',
    'En tant que bénévole, je veux modifier ou supprimer un de mes cours afin de garder le planning à jour.',
    "En tant qu'élève, je veux consulter la liste des cours filtrée par matière et niveau afin de trouver un cours adapté.",
    "En tant qu'élève, je veux m'inscrire à un cours afin de réserver ma place.",
    "En tant qu'administrateur, je veux voir le nombre d'inscrits par cours afin de suivre la fréquentation.",
    "En tant qu'utilisateur, je veux m'authentifier afin d'accéder aux actions qui me concernent.",
  ],
  modalites: { mode: 'individuel', dureeJours: 5 },
  livrables: [
    'Lien du dépôt GitHub avec un historique de commits réguliers.',
    "README : installation, variables d'environnement, lancement, exemples de requêtes.",
    'Documentation Swagger/OpenAPI des endpoints.',
    'Collection Postman.',
  ],
  criteresPerformance: [
    'Les routes CRUD respectent les conventions REST et renvoient les bons statuts HTTP (200, 201, 204, 400, 401, 403, 404).',
    'Les données entrantes sont validées ; une donnée invalide renvoie 400 avec un message clair.',
    "Les routes protégées renvoient 401 sans token JWT valide ; un bénévole ne peut pas modifier le cours d'un autre (403).",
    'Une inscription est refusée quand le cours est complet.',
    "Les erreurs sont gérées par un middleware global ; aucun stack trace n'est renvoyé au client.",
    'Au moins 5 tests (Jest + Supertest) passent.',
  ],
  modalitesEvaluation:
    'Soutenance de 30 minutes : démonstration (10 min), présentation du code (10 min), questions (10 min).',
  competences: [
    { code: 'C3', niveau: 'N2' },
    { code: 'C6', niveau: 'N2' },
    { code: 'C8', niveau: 'N2' },
    { code: 'C9', niveau: 'N1' },
    { code: 'CT4', niveau: 'N1' },
    { code: 'CT5', niveau: 'N1' },
  ],
} satisfies BriefInput;
