import { cn } from '../../lib/cn';

/** Segnaposto di caricamento; decorativo, lo stato è annunciato da Spinner o aria-busy del contenitore. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-card bg-surface-2', className)} />;
}
