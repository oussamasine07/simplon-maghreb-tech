import type { Brief, BriefOrigin, BriefStatus, Paginated } from '../types';
import { apiRequest, toQueryString } from './client';

export interface BriefFilters {
  page?: number;
  perPage?: number;
  status?: BriefStatus | '';
  origin?: BriefOrigin | '';
}

export const briefKeys = {
  all: ['briefs'] as const,
  list: (filters: BriefFilters) => [...briefKeys.all, 'list', filters] as const,
  detail: (id: string) => [...briefKeys.all, 'detail', id] as const,
};

export function fetchBriefs(filters: BriefFilters): Promise<Paginated<Brief>> {
  return apiRequest(`/briefs${toQueryString({ ...filters })}`);
}

export function fetchBrief(id: string): Promise<Brief> {
  return apiRequest(`/briefs/${id}`);
}

export function validateBrief(id: string): Promise<Brief> {
  return apiRequest(`/briefs/${id}/validate`, { method: 'PATCH' });
}

export function deleteBrief(id: string): Promise<void> {
  return apiRequest(`/briefs/${id}`, { method: 'DELETE' });
}
