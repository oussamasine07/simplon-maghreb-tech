import { useMutation, useQueryClient } from '@tanstack/react-query';
import { documentKeys, indexDocument } from '../api/documents';

interface IndexButtonProps {
  documentId: string;
  onError: (error: unknown) => void;
  compact?: boolean;
}

/** Lance l'indexation d'un document (endpoint encore à implémenter côté API : 501). */
export function IndexButton({ documentId, onError, compact = false }: IndexButtonProps) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => indexDocument(documentId),
    onMutate: () => onError(null),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: documentKeys.all }),
    onError,
  });

  return (
    <button
      type="button"
      className={compact ? 'button button-secondary button-small' : 'button button-secondary'}
      disabled={mutation.isPending}
      onClick={() => mutation.mutate()}
    >
      {mutation.isPending ? 'Indexation…' : 'Indexer'}
    </button>
  );
}
