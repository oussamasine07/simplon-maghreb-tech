import { getErrorMessage } from '../api/client';

interface ErrorAlertProps {
  error: unknown;
  onDismiss?: () => void;
}

export function ErrorAlert({ error, onDismiss }: ErrorAlertProps) {
  if (!error) return null;

  return (
    <div className="alert alert-error" role="alert">
      <span>{getErrorMessage(error)}</span>
      {onDismiss && (
        <button type="button" className="alert-close" onClick={onDismiss} aria-label="Fermer">
          ×
        </button>
      )}
    </div>
  );
}
