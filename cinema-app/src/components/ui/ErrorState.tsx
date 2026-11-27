import { AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message: ReactNode;
  /** Se presente mostra "Riprova"; senza callback il pulsante non viene mostrato. */
  onRetry?: () => void;
  retryLabel?: string;
  /** Azioni aggiuntive (es. link alla home). */
  children?: ReactNode;
}

export function ErrorState({ title = 'Si è verificato un errore', message, onRetry, retryLabel = 'Riprova', children }: ErrorStateProps) {
  return (
    <section
      role="alert"
      className="flex flex-col items-center gap-3 rounded-card border border-danger/40 bg-danger-surface px-6 py-10 text-center"
    >
      <AlertTriangle aria-hidden="true" className="size-10 text-danger" strokeWidth={1.5} />
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="max-w-prose text-sm text-muted">{message}</div>
      {(onRetry || children) && (
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          {onRetry && <Button onClick={onRetry}>{retryLabel}</Button>}
          {children}
        </div>
      )}
    </section>
  );
}
