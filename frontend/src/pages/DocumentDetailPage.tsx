import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Markdown from 'react-markdown';
import { Link, useNavigate, useParams } from 'react-router';
import { deleteDocument, documentKeys, fetchDocument } from '../api/documents';
import { useAuth } from '../auth/AuthContext';
import { IndexStatusBadge } from '../components/Badges';
import { ErrorAlert } from '../components/ErrorAlert';
import { IndexButton } from '../components/IndexButton';
import { Loader } from '../components/Loader';
import { DOCUMENT_TYPE_LABELS, formatDate } from '../lib/labels';

export function DocumentDetailPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState<unknown>(null);

  const documentQuery = useQuery({ queryKey: documentKeys.detail(id), queryFn: () => fetchDocument(id) });

  const deleteMutation = useMutation({
    mutationFn: () => deleteDocument(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: documentKeys.all });
      navigate('/documents');
    },
    onError: setActionError,
  });

  if (documentQuery.isPending) return <Loader />;
  if (documentQuery.isError) return <ErrorAlert error={documentQuery.error} />;

  const document = documentQuery.data;
  const isOwner = user?.id === document.createdBy.id;

  function handleDelete() {
    if (window.confirm(`Supprimer définitivement « ${document.title} » ?`)) deleteMutation.mutate();
  }

  return (
    <article>
      <Link to="/documents" className="back-link">
        ← Retour aux documents
      </Link>

      <div className="page-header">
        <h1>{document.title}</h1>
        <div className="actions">
          <IndexButton documentId={document.id} onError={setActionError} />
          {isOwner && (
            <>
              <Link to={`/documents/${document.id}/edit`} className="button button-secondary">
                Modifier
              </Link>
              <button
                type="button"
                className="button button-danger"
                disabled={deleteMutation.isPending}
                onClick={handleDelete}
              >
                Supprimer
              </button>
            </>
          )}
        </div>
      </div>

      <ErrorAlert error={actionError} onDismiss={() => setActionError(null)} />

      <dl className="meta">
        <div>
          <dt>Type</dt>
          <dd>{DOCUMENT_TYPE_LABELS[document.type]}</dd>
        </div>
        <div>
          <dt>Source</dt>
          <dd>{document.source ?? '—'}</dd>
        </div>
        <div>
          <dt>Auteur</dt>
          <dd>{document.createdBy.name}</dd>
        </div>
        <div>
          <dt>Mis à jour le</dt>
          <dd>{formatDate(document.updatedAt)}</dd>
        </div>
        <div>
          <dt>Indexation</dt>
          <dd>
            <IndexStatusBadge status={document.indexStatus} />
          </dd>
        </div>
      </dl>

      <div className="card markdown">
        <Markdown>{document.content}</Markdown>
      </div>
    </article>
  );
}
