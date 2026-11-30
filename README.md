# BriefLab – starter MERN

BriefLab est une application destinée à l'équipe pédagogique d'un bootcamp. Elle permet de stocker des
**documents pédagogiques** (référentiel, fiches sprint, briefs, guides…) et de gérer des **briefs projet**
structurés (contexte, user stories, modalités, livrables, critères de performance, compétences visées).

Ce dépôt est un **starter** : toute la base « CRUD » (API, authentification, interface) est fournie et
fonctionnelle, afin que tu puisses te concentrer sur le travail demandé dans le brief du test.

- **Backend** : Node.js 22, TypeScript, Express 5, Mongoose 8, Zod, JWT
- **Frontend** : React 19, Vite, TypeScript, React Router, TanStack Query (React Query), CSS simple
- **Base de données** : MongoDB
- **Tests** : Vitest, Supertest, mongodb-memory-server

---

## Prérequis

- **Node.js 22** (et npm)
- **Une base MongoDB**, au choix :
  - **Docker Desktop** (recommandé) : le `docker-compose.yml` fourni lance MongoDB en local ;
  - **ou** un cluster gratuit **MongoDB Atlas** (offre « Free ») si tu ne peux pas utiliser Docker.

> ℹ️ L'image Docker utilisée, `mongodb/mongodb-atlas-local:8.0`, est l'image officielle « Atlas local » :
> c'est un MongoDB 8 qui prend aussi en charge, en local, les fonctionnalités de recherche d'Atlas
> (Atlas Search et **Atlas Vector Search**), comme un cluster Atlas.

---

## Installation pas à pas

### 1. Démarrer MongoDB

**Option A – avec Docker**

```bash
docker compose up -d
```

MongoDB écoute alors sur `localhost:27017` (les données sont conservées dans un volume Docker).
L'URI par défaut du fichier `.env.example` fonctionne telle quelle :
`mongodb://localhost:27017/brieflab?directConnection=true`.

**Option B – sans Docker (MongoDB Atlas)**

1. Crée un cluster gratuit sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Crée un utilisateur de base de données et autorise ton adresse IP (*Network Access*).
3. Récupère la chaîne de connexion (*Connect → Drivers*) et ajoute le nom de base `brieflab`, par exemple :
   `mongodb+srv://<utilisateur>:<mot-de-passe>@<cluster>.mongodb.net/brieflab`
4. Utilise cette valeur pour `MONGODB_URI` à l'étape suivante.

### 2. Backend (API)

```bash
cd backend
cp .env.example .env        # sous PowerShell : Copy-Item .env.example .env
npm install
npm run seed                # ⚠️ réinitialise la base puis insère les données de démo
npm run dev                 # http://localhost:4000/api
```

Vérification : `GET http://localhost:4000/api/health` doit répondre `{ "status": "ok" }`.

### 3. Frontend

Dans un second terminal :

```bash
cd frontend
cp .env.example .env        # sous PowerShell : Copy-Item .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

### Variables d'environnement

| Fichier | Variable | Rôle |
|---|---|---|
| `backend/.env` | `PORT` | Port de l'API (défaut `4000`) |
| | `MONGODB_URI` | Chaîne de connexion MongoDB |
| | `JWT_SECRET` | Secret de signature des tokens (à changer) |
| | `JWT_EXPIRES_IN` | Durée de validité des tokens (ex. `1d`) |
| | `CORS_ORIGIN` | Origine(s) autorisée(s), séparées par des virgules |
| `frontend/.env` | `VITE_API_URL` | URL de l'API (défaut `http://localhost:4000/api`) |

---

## Comptes de démo

Créés par `npm run seed` :

| E-mail | Mot de passe | Nom |
|---|---|---|
| `formateur@brieflab.test` | `password` | Formateur Démo |
| `coordination@brieflab.test` | `password` | Coordination Démo |

Le seed insère aussi les **compétences** de `corpus/competences.json`, **un document par fichier `.md`**
de `corpus/` (front matter YAML → titre, type, source ; statut `not_indexed`) et **un brief humain validé**
construit à partir de `corpus/exemple-brief-api-lms.md`. Il est relançable à volonté (la base est vidée
avant insertion).

---

## Tests

```bash
cd backend
npm test
```

Les tests utilisent **mongodb-memory-server** : ils n'ont besoin ni de Docker ni d'une base existante.

> ⏳ Au premier lancement, mongodb-memory-server télécharge un binaire MongoDB (~600 Mo) mis en cache
> ensuite. Prévois une connexion Internet et un peu de patience.

Ils couvrent : santé, inscription/connexion (OK/KO), 401 sans token, CRUD documents (201, 422, 403, 404),
briefs (code de compétence inexistant → 422, validation, suppression), stubs → 501 et seed. Ils servent de
modèle pour tes propres tests.

Autres commandes utiles :

```bash
npm run typecheck   # backend ou frontend : vérification TypeScript
npm run build       # backend : compilation dans dist/ ; frontend : build de production
```

---

## API REST

Préfixe `/api`, JSON. Toutes les routes sauf `health`, `auth/register` et `auth/login` exigent un header
`Authorization: Bearer <token>` (sinon **401**).

| Méthode | Route | Description |
|---|---|---|
| GET | `/health` | `{ status: "ok" }` |
| POST | `/auth/register` | `name`, `email`, `password` (≥ 8) → `{ token, user }` |
| POST | `/auth/login` | → `{ token, user }` ; 401 si identifiants invalides |
| GET | `/auth/me` | → `{ user }` |
| POST | `/auth/logout` | 204 (no-op : JWT sans état) |
| GET | `/competences` | Liste, filtre `?type=technique\|transversale` |
| GET | `/documents` | Pagination `?page`, `?perPage` (défaut 20), filtres `?type=`, `?q=` (titre contient) |
| POST | `/documents` | Création |
| GET | `/documents/:id` | Détail |
| PUT | `/documents/:id` | Modification (auteur uniquement, sinon 403) |
| DELETE | `/documents/:id` | Suppression (auteur uniquement) → 204 |
| POST | `/documents/:id/index` | **Stub → 501** |
| GET | `/briefs` | Pagination, filtres `?status=`, `?origin=` |
| POST | `/briefs` | Création manuelle (`origin: "human"`, `status: "draft"`) |
| GET | `/briefs/:id` | Détail |
| PUT | `/briefs/:id` | Modification (auteur uniquement) |
| PATCH | `/briefs/:id/validate` | Passe le statut à `validated` (tout utilisateur connecté) |
| DELETE | `/briefs/:id` | Suppression (auteur uniquement) → 204 |
| POST | `/briefs/generate` | **Stub → 501** |
| POST | `/ask` | **Stub → 501** |

**Conventions de réponse**

- Liste paginée : `{ data: [...], meta: { page, perPage, total, totalPages } }`
- Erreur de validation **422** : `{ message, errors: { champ: [messages] } }`
  (ex. `errors["competences.1.code"]` pour une compétence inconnue)
- Autres erreurs : `{ message }` (401, 403, 404, 501…) ; aucune stack trace n'est renvoyée au client.
- Les objets exposent `id` (et non `_id`) ; `createdBy` est renvoyé sous la forme `{ id, name, email }`.

---

## Structure du code

```
brieflab-mern/
├── backend/
│   ├── src/
│   │   ├── config/         # env (validé par Zod), connexion MongoDB, messages Zod en français
│   │   ├── controllers/    # logique des routes (auth, documents, briefs, competences, ask)
│   │   ├── middlewares/    # auth (JWT), validate (Zod), errorHandler, notFound
│   │   ├── models/         # schémas Mongoose : User, Competence, Document, Brief
│   │   ├── routes/         # routeurs Express (montés sous /api)
│   │   ├── seed/           # données de démo et script de seed (lit ../corpus)
│   │   ├── types/          # augmentation des types Express (req.user)
│   │   ├── utils/          # erreurs HTTP, JWT, pagination
│   │   ├── validators/     # schémas Zod des requêtes
│   │   ├── app.ts          # application Express (exportée pour les tests)
│   │   └── server.ts       # point d'entrée (connexion DB + écoute)
│   └── tests/              # Vitest + Supertest + mongodb-memory-server
├── frontend/
│   └── src/
│       ├── api/            # client HTTP (token, 401) et appels par ressource + clés React Query
│       ├── auth/           # contexte d'authentification, garde de routes
│       ├── components/     # layout, badges, pagination, alertes, encadré « à implémenter »
│       ├── lib/            # libellés français des énumérations, formatage
│       ├── pages/          # une page par écran
│       └── App.tsx         # routes
├── corpus/                 # documents pédagogiques (.md) + competences.json
├── docs/                   # DECISIONS.md, AI_USAGE.md, FEEDBACK.md (à compléter)
└── docker-compose.yml      # MongoDB (mongodb-atlas-local)
```

---

## Ce qui est fourni

- API REST complète pour l'authentification, les compétences, les documents et les briefs
  (validation Zod, contrôle de propriété, pagination, filtres, gestion d'erreurs centralisée).
- Modèles Mongoose `User`, `Competence`, `Document` (avec `indexStatus` / `indexedAt`) et `Brief`
  (avec `origin` et `sources`).
- Seed des données de démo à partir du dossier `corpus/`.
- Endpoints **stubs** déjà routés et protégés par l'authentification, qui renvoient **501** :
  `POST /documents/:id/index`, `POST /briefs/generate`, `POST /ask`.
- Interface React : connexion, documents (liste filtrable, badge d'indexation, bouton « Indexer »,
  détail, création/modification), référentiel de compétences, briefs (liste, détail structuré,
  validation, suppression).
- Deux pages **placeholder** déjà routées et présentes dans la navigation : « Assistant référentiel »
  (`/assistant`) et « Générer un brief » (`/briefs/generate`).
- Une suite de tests qui passe, à utiliser comme modèle.
- Les modèles de documentation `docs/DECISIONS.md`, `docs/AI_USAGE.md` et `docs/FEEDBACK.md`.

## Ce qui n'est PAS fourni

- **Aucun code d'intelligence artificielle** : pas de SDK ni de fournisseur configuré, pas d'appel à un
  modèle, pas de logique d'indexation, de recherche ou de génération.
- Le contenu des endpoints stubs (501) et des deux pages placeholder.
- Le contenu des fichiers de `docs/`.

👉 Le travail attendu, ses contraintes et les critères d'évaluation sont décrits dans **le brief du test**.
