import type { BriefMode, BriefOrigin, BriefStatus, CompetenceType, DocumentType, IndexStatus } from '../types';

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  referentiel: 'Référentiel',
  fiche_sprint: 'Fiche sprint',
  brief: 'Brief',
  guide: 'Guide',
  autre: 'Autre',
};

export const INDEX_STATUS_LABELS: Record<IndexStatus, string> = {
  not_indexed: 'Non indexé',
  pending: 'Indexation en cours',
  indexed: 'Indexé',
  failed: 'Échec',
};

export const BRIEF_STATUS_LABELS: Record<BriefStatus, string> = {
  draft: 'Brouillon',
  validated: 'Validé',
};

export const BRIEF_ORIGIN_LABELS: Record<BriefOrigin, string> = {
  human: 'Rédigé par un humain',
  ai: 'Généré par IA',
};

export const BRIEF_MODE_LABELS: Record<BriefMode, string> = {
  individuel: 'Individuel',
  groupe: 'En groupe',
};

export const COMPETENCE_TYPE_LABELS: Record<CompetenceType, string> = {
  technique: 'Compétences techniques',
  transversale: 'Compétences transversales',
};

export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
