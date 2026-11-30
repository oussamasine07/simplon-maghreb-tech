import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { z } from 'zod';
import { Brief } from '../models/Brief.js';
import { COMPETENCE_TYPES, Competence } from '../models/Competence.js';
import { DOCUMENT_TYPES, DocumentModel } from '../models/Document.js';
import { User } from '../models/User.js';
import { DEMO_BRIEF, DEMO_USERS } from './data.js';

/** Dossier `corpus/` à la racine du dépôt (fonctionne depuis `src/seed` et `dist/seed`). */
export const DEFAULT_CORPUS_DIR = fileURLToPath(new URL('../../../corpus', import.meta.url));

const competencesFileSchema = z.array(
  z.object({
    code: z.string().min(1),
    type: z.enum(COMPETENCE_TYPES),
    libelle: z.string().min(1),
  }),
);

const frontMatterSchema = z.object({
  titre: z.string().min(1),
  type: z.enum(DOCUMENT_TYPES),
  source: z.string().nullish(),
});

export interface SeedResult {
  users: number;
  competences: number;
  documents: number;
  briefs: number;
}

async function readCompetences(corpusDir: string) {
  const raw = await readFile(path.join(corpusDir, 'competences.json'), 'utf8');
  return competencesFileSchema.parse(JSON.parse(raw));
}

async function readCorpusDocuments(corpusDir: string) {
  const files = (await readdir(corpusDir)).filter((file) => file.endsWith('.md')).sort();

  return Promise.all(
    files.map(async (file) => {
      const { data, content } = matter(await readFile(path.join(corpusDir, file), 'utf8'));
      const frontMatter = frontMatterSchema.safeParse(data);
      if (!frontMatter.success) {
        throw new Error(`Front matter invalide dans ${file} :\n${z.prettifyError(frontMatter.error)}`);
      }

      return {
        title: frontMatter.data.titre,
        type: frontMatter.data.type,
        source: frontMatter.data.source ?? null,
        content: content.trim(),
      };
    }),
  );
}

/**
 * Réinitialise la base puis insère les données de démonstration.
 * Relançable à volonté : toutes les collections gérées sont vidées au préalable.
 */
export async function seedDatabase(corpusDir: string = DEFAULT_CORPUS_DIR): Promise<SeedResult> {
  // Lecture du corpus avant toute suppression : un fichier invalide ne laisse pas la base vide.
  const [competences, documents] = await Promise.all([readCompetences(corpusDir), readCorpusDocuments(corpusDir)]);

  await Promise.all([
    Brief.deleteMany({}),
    DocumentModel.deleteMany({}),
    Competence.deleteMany({}),
    User.deleteMany({}),
  ]);

  // `create` (et non `insertMany`) pour déclencher le hachage du mot de passe.
  const [formateur] = await User.create([DEMO_USERS.formateur, DEMO_USERS.coordination]);

  await Competence.insertMany(competences);

  await DocumentModel.insertMany(
    documents.map((document) => ({ ...document, indexStatus: 'not_indexed', createdBy: formateur._id })),
  );

  await Brief.create({
    ...DEMO_BRIEF,
    status: 'validated',
    origin: 'human',
    sources: [],
    createdBy: formateur._id,
  });

  const [users, competenceCount, documentCount, briefs] = await Promise.all([
    User.countDocuments(),
    Competence.countDocuments(),
    DocumentModel.countDocuments(),
    Brief.countDocuments(),
  ]);

  return { users, competences: competenceCount, documents: documentCount, briefs };
}
