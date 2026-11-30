import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { documentKeys, fetchDocuments, type DocumentFilters } from '../api/documents';
import { IndexStatusBadge } from '../components/Badges';
import { ErrorAlert } from '../components/ErrorAlert';
import { IndexButton } from '../components/IndexButton';
import { Loader } from '../components/Loader';
import { Pagination } from '../components/Pagination';
import { DOCUMENT_TYPE_LABELS, formatDate } from '../lib/labels';
import type { DocumentType } from '../types';

export function DocumentsPage() {
  const [filters, setFilters] = useState<DocumentFilters>({ page: 1, type: '', q: '' });
  const [indexError, setIndexError] = useState<unknown>(null);

  const documentsQuery = useQuery({
    queryKey: documentKeys.list(filters),
    queryFn: () => fetchDocuments(filters),
    placeholderData: keepPreviousData,
  });
  const result = documentsQuery.data;

  function updateFilters(changes: Partial<DocumentFilters>) {
    setFilters((current) => ({ ...current, ...changes, page: 1 }));
  }

  return (
    <section>
      <div className="page-header">
        <h1>Documents pédagogiques</h1>
        <Link to="/documents/new" className="button">
          Nouveau document
        </Link>
      </div>

      <div className="filters">
        <label className="field field-inline">
          <span>Type</span>
          <select
            value={filters.type}
            onChange={(event) => updateFilters({ type: event.target.value as DocumentType | '' })}
          >
            <option value="">Tous les types</option>
            {Object.entries(DOCUMENT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="field field-inline">
          <span>Recherche</span>
          <input
            type="search"
            placeholder="Le titre contient…"
            value={filters.q}
            onChange={(event) => updateFilters({ q: event.target.value })}
          />
        </label>
      </div>

      <ErrorAlert error={indexError} onDismiss={() => setIndexError(null)} />
      <ErrorAlert error={documentsQuery.error} />

      {documentsQuery.isPending && <Loader />}

      {result?.data.length === 0 && <p className="empty">Aucun document ne correspond à ces critères.</p>}

      {result && result.data.length > 0 && (
        <>
          <table className="table">
            <thead>
              <tr>
                <th>Titre</th>
                <th>Type</th>
                <th>Indexation</th>
                <th>Ajouté le</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {result.data.map((document) => (
                <tr key={document.id}>
                  <td>
                    <Link to={`/documents/${document.id}`}>{document.title}</Link>
                  </td>
                  <td>{DOCUMENT_TYPE_LABELS[document.type]}</td>
                  <td>
                    <IndexStatusBadge status={document.indexStatus} />
                  </td>
                  <td>{formatDate(document.createdAt)}</td>
                  <td className="actions">
                    <IndexButton documentId={document.id} onError={setIndexError} compact />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination meta={result.meta} onPageChange={(page) => setFilters((current) => ({ ...current, page }))} />
        </>
      )}
    </section>
  );
}
