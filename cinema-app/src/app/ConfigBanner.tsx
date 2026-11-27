import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { envResult, type EnvResult } from '../lib/env';
import { cn } from '../lib/cn';

/** Avviso persistente quando la configurazione pubblica di Supabase manca o non è valida. */
export function ConfigBanner({ result = envResult }: { result?: EnvResult }) {
  if (result.ok) return null;
  const critical = result.problems.some((p) => p.code === 'secret_key_exposed');
  const Icon = critical ? ShieldAlert : AlertTriangle;

  return (
    <div
      role={critical ? 'alert' : 'status'}
      className={cn(
        'border-b px-4 py-3 text-sm',
        critical ? 'border-danger/50 bg-danger-surface' : 'border-warning/40 bg-warning-surface',
      )}
    >
      <div className="mx-auto flex max-w-7xl gap-3">
        <Icon aria-hidden="true" className={cn('mt-0.5 size-5 shrink-0', critical ? 'text-danger' : 'text-warning')} />
        <div>
          <p className="font-semibold">
            {critical ? 'Chiave segreta nella configurazione del browser' : 'Configurazione Supabase incompleta'}
          </p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted">
            {result.problems.map((p) => (
              <li key={p.code}>
                <code className="text-text">{p.variable}</code>: {p.message}
              </li>
            ))}
          </ul>
          {!critical && (
            <p className="mt-1 text-muted">
              Copia <code className="text-text">.env.example</code> in <code className="text-text">.env.local</code>, inserisci
              i valori del progetto e riavvia il server di sviluppo.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
