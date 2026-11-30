import type { DocumentInput, DocumentSummary, DocumentType, Paginated, PedagogicalDocument } from '../types';
import { apiRequest, toQueryString } from './client';

export interface DocumentFilters {
  page?: number;
  perPage?: number;
  type?: DocumentType | '';
  q?: string;
}

export const documentKeys = {
  all: ['documents'] as const,
  list: (filters: DocumentFilters) => [...documentKeys.all, 'list', filters] as const,
  detail: (id: string) => [...documentKeys.all, 'detail', id] as const,
};

export function fetchDocuments(filters: DocumentFilters): Promise<Paginated<DocumentSummary>> {
  return apiRequest(`/documents${toQueryString({ ...filters })}`);
}

export function fetchDocument(id: string): Promise<PedagogicalDocument> {
  return apiRequest(`/documents/${id}`);
}

export function createDocument(input: DocumentInput): Promise<PedagogicalDocument> {
  return apiRequest('/documents', { method: 'POST', body: input });
}

export function updateDocument(id: string, input: DocumentInput): Promise<PedagogicalDocument> {
  return apiRequest(`/documents/${id}`, { method: 'PUT', body: input });
}

export function deleteDocument(id: string): Promise<void> {
  return apiRequest(`/documents/${id}`, { method: 'DELETE' });
}

export function indexDocument(id: string): Promise<unknown> {
  return apiRequest(`/documents/${id}/index`, { method: 'POST' });
}
