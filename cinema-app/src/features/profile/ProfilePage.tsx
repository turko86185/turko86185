import { User } from 'lucide-react';
import { EmptyState, PageHeader } from '../../components/ui';

export function ProfilePage() {
  return (
    <>
      <PageHeader title="Profilo" />
      <EmptyState
        icon={User}
        title="Accesso non ancora configurato"
        description="Nome visualizzato, lingua preferita e uscita dall'account saranno disponibili dopo la configurazione dell'autenticazione Supabase."
      />
    </>
  );
}
