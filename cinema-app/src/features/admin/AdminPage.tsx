import { ShieldCheck } from 'lucide-react';
import { EmptyState, PageHeader } from '../../components/ui';

export function AdminPage() {
  return (
    <>
      <PageHeader title="Amministrazione" description="Catalogo, sorgenti video autorizzate e sottotitoli." />
      <EmptyState
        icon={ShieldCheck}
        title="Area riservata agli amministratori"
        description="L'accesso richiede un account con ruolo amministratore. Sarà attivo dopo la configurazione dell'autenticazione e del database."
      />
    </>
  );
}
