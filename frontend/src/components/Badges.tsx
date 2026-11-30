import { BRIEF_ORIGIN_LABELS, BRIEF_STATUS_LABELS, INDEX_STATUS_LABELS } from '../lib/labels';
import type { BriefOrigin, BriefStatus, IndexStatus } from '../types';

const INDEX_STATUS_TONES: Record<IndexStatus, string> = {
  not_indexed: 'neutral',
  pending: 'warning',
  indexed: 'success',
  failed: 'danger',
};

export function IndexStatusBadge({ status }: { status: IndexStatus }) {
  return <span className={`badge badge-${INDEX_STATUS_TONES[status]}`}>{INDEX_STATUS_LABELS[status]}</span>;
}

export function BriefStatusBadge({ status }: { status: BriefStatus }) {
  const tone = status === 'validated' ? 'success' : 'warning';
  return <span className={`badge badge-${tone}`}>{BRIEF_STATUS_LABELS[status]}</span>;
}

export function BriefOriginBadge({ origin }: { origin: BriefOrigin }) {
  const tone = origin === 'ai' ? 'info' : 'neutral';
  return <span className={`badge badge-${tone}`}>{BRIEF_ORIGIN_LABELS[origin]}</span>;
}
