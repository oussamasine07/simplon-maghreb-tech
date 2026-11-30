import type { Paginated } from '../types';

interface PaginationProps {
  meta: Paginated<unknown>['meta'];
  onPageChange: (page: number) => void;
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
  if (meta.totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="button button-secondary"
        disabled={meta.page <= 1}
        onClick={() => onPageChange(meta.page - 1)}
      >
        ← Précédent
      </button>
      <span>
        Page {meta.page} / {meta.totalPages}
      </span>
      <button
        type="button"
        className="button button-secondary"
        disabled={meta.page >= meta.totalPages}
        onClick={() => onPageChange(meta.page + 1)}
      >
        Suivant →
      </button>
    </nav>
  );
}
