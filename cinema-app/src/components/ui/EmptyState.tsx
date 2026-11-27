import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  /** Azione reale (link o pulsante funzionante). Omettere se non esiste un'azione utile. */
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-card border border-dashed border-border px-6 py-12 text-center">
      <Icon aria-hidden="true" className="size-10 text-muted" strokeWidth={1.5} />
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && <div className="max-w-prose text-sm text-muted">{description}</div>}
      {action && <div className="mt-2">{action}</div>}
    </section>
  );
}
