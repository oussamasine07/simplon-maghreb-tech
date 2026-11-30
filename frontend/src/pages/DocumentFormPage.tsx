import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ApiError } from '../api/client';
import { createDocument, documentKeys, fetchDocument, updateDocument } from '../api/documents';
import { ErrorAlert } from '../components/ErrorAlert';
import { Loader } from '../components/Loader';
import { DOCUMENT_TYPE_LABELS } from '../lib/labels';
import type { DocumentInput, DocumentType, PedagogicalDocument } from '../types';

const EMPTY_FORM: DocumentInput = { title: '', type: 'guide', source: '', content: '' };

/** Création (`/documents/new`) et modification (`/documents/:id/edit`) d'un document. */
export function DocumentFormPage() {
  const { id } = useParams();

  const documentQuery = useQuery({
    queryKey: documentKeys.detail(id ?? ''),
    queryFn: () => fetchDocument(id!),
    enabled: id !== undefined,
  });

  if (id === undefined) return <DocumentForm />;
  if (documentQuery.isPending) return <Loader />;
  if (documentQuery.isError) return <ErrorAlert error={documentQuery.error} />;

  return <DocumentForm document={documentQuery.data} />;
}

function DocumentForm({ document }: { document?: PedagogicalDocument }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = document !== undefined;

  const [form, setForm] = useState<DocumentInput>(
    document
      ? { title: document.title, type: document.type, source: document.source ?? '', content: document.content }
      : EMPTY_FORM,
  );

  const mutation = useMutation({
    mutationFn: (input: DocumentInput) => (isEdit ? updateDocument(document.id, input) : createDocument(input)),
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries({ queryKey: documentKeys.all });
      navigate(`/documents/${saved.id}`);
    },
  });

  const fieldErrors = mutation.error instanceof ApiError ? mutation.error.errors : {};

  function update<K extends keyof DocumentInput>(field: K, value: DocumentInput[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate({ ...form, source: form.source?.trim() || null });
  }

  return (
    <section>
      <Link to={isEdit ? `/documents/${document.id}` : '/documents'} className="back-link">
        ← Annuler
      </Link>
      <h1>{isEdit ? 'Modifier le document' : 'Nouveau document'}</h1>

      <form className="card form" onSubmit={handleSubmit} noValidate>
        <ErrorAlert error={mutation.error} />

        <label className="field">
          <span>Titre *</span>
          <input value={form.title} maxLength={200} onChange={(event) => update('title', event.target.value)} />
          <FieldError messages={fieldErrors.title} />
        </label>

        <label className="field">
          <span>Type *</span>
          <select value={form.type} onChange={(event) => update('type', event.target.value as DocumentType)}>
            {Object.entries(DOCUMENT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <FieldError messages={fieldErrors.type} />
        </label>

        <label className="field">
          <span>Source</span>
          <input value={form.source ?? ''} onChange={(event) => update('source', event.target.value)} />
          <FieldError messages={fieldErrors.source} />
        </label>

        <label className="field">
          <span>Contenu (Markdown) *</span>
          <textarea rows={18} value={form.content} onChange={(event) => update('content', event.target.value)} />
          <FieldError messages={fieldErrors.content} />
        </label>

        <div className="form-actions">
          <button type="submit" className="button" disabled={mutation.isPending}>
            {mutation.isPending ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </section>
  );
}

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <span className="field-error">{messages.join(' ')}</span>;
}
