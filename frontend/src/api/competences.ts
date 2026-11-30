import type { Competence } from '../types';
import { apiRequest } from './client';

export const competenceKeys = {
  all: ['competences'] as const,
};

export async function fetchCompetences(): Promise<Competence[]> {
  const { data } = await apiRequest<{ data: Competence[] }>('/competences');
  return data;
}
