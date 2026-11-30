import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { briefKeys, fetchBriefs, type BriefFilters } from '../api/briefs';
import { BriefOriginBadge, BriefStatusBadge } from '../components/Badges';
import { ErrorAlert } from '../components/ErrorAlert';
import { Loader } from '../components/Loader';
import { Pagination } from '../components/Pagination';
import { BRIEF_ORIGIN_LABELS, BRIEF_STATUS_LABELS, formatDate } from '../lib/labels';
import type { BriefOrigin, BriefStatus } from '../types';

export function BriefsPage() {
  const [filters, setFilters] = useState<BriefFilters>({ page: 1, status: '', origin: '' });

  const briefsQuery = useQuery({
    queryKey: briefKeys.list(filters),
    queryFn: () => fetchBriefs(filters),
    placeholderData: keepPreviousData,
  });
  const result = briefsQuery.data;

  function updateFilters(changes: Partial<BriefFilters>) {
    setFilters((current) => ({ ...current, ...changes, page: 1 }));
  }

  return (
    <section>
      <div className="page-header">
        <h1>Briefs projet</h1>
      </div>

      <div className="filters">
        <label className="field field-inline">
          <span>Statut</span>
          <select
            value={filters.status}
            onChange={(event) => updateFilters({ status: event.target.value as BriefStatus | '' })}
          >
            <option value="">Tous</option>
            {Object.entries(BRIEF_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="field field-inline">
          <span>Origine</span>
          <select
            value={filters.origin}
            onChange={(event) => updateFilters({ origin: event.target.value as BriefOrigin | '' })}
          >
            <option value="">Toutes</option>
            {Object.entries(BRIEF_ORIGIN_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <ErrorAlert error={briefsQuery.error} />

      {briefsQuery.isPending && <Loader />}

      {result?.data.length === 0 && <p className="empty">Aucun brief ne correspond à ces critères.</p>}

      {result && result.data.length > 0 && (
        <>
          <ul className="card-list">
            {result.data.map((brief) => (
              <li key={brief.id} className="card">
                <div className="card-header">
                  <h2>
                    <Link to={`/briefs/${brief.id}`}>{brief.title}</Link>
                  </h2>
                  <div className="badges">
                    <BriefStatusBadge status={brief.status} />
                    <BriefOriginBadge origin={brief.origin} />
                  </div>
                </div>
                <p className="muted">
                  {brief.modalites.dureeJours} jour(s) · {brief.competences.map((c) => c.code).join(', ') || '—'} ·{' '}
                  par {brief.createdBy.name}, le {formatDate(brief.createdAt)}
                </p>
              </li>
            ))}
          </ul>
          <Pagination meta={result.meta} onPageChange={(page) => setFilters((current) => ({ ...current, page }))} />
        </>
      )}
    </section>
  );
}
