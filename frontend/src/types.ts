export interface User {
  id: string;
  name: string;
  email: string;
}

export type Author = Pick<User, 'id' | 'name' | 'email'>;

export interface Paginated<T> {
  data: T[];
  meta: { page: number; perPage: number; total: number; totalPages: number };
}

export type CompetenceType = 'technique' | 'transversale';

export interface Competence {
  id: string;
  code: string;
  type: CompetenceType;
  libelle: string;
}

export type DocumentType = 'referentiel' | 'fiche_sprint' | 'brief' | 'guide' | 'autre';
export type IndexStatus = 'not_indexed' | 'pending' | 'indexed' | 'failed';

export interface DocumentSummary {
  id: string;
  title: string;
  type: DocumentType;
  source: string | null;
  indexStatus: IndexStatus;
  indexedAt: string | null;
  createdBy: Author;
  createdAt: string;
  updatedAt: string;
}

export interface PedagogicalDocument extends DocumentSummary {
  content: string;
}

export interface DocumentInput {
  title: string;
  type: DocumentType;
  source: string | null;
  content: string;
}

export type BriefStatus = 'draft' | 'validated';
export type BriefOrigin = 'human' | 'ai';
export type BriefMode = 'individuel' | 'groupe';
export type CompetenceLevel = 'N1' | 'N2' | 'N3';

export interface Brief {
  id: string;
  title: string;
  context: string;
  userStories: string[];
  modalites: { mode: BriefMode; dureeJours: number };
  livrables: string[];
  criteresPerformance: string[];
  modalitesEvaluation: string;
  competences: { code: string; niveau: CompetenceLevel }[];
  status: BriefStatus;
  origin: BriefOrigin;
  sources: unknown[];
  createdBy: Author;
  createdAt: string;
  updatedAt: string;
}
