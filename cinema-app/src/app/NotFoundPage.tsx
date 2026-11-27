import { MapPinOff } from 'lucide-react';
import { ButtonLink, EmptyState, PageHeader } from '../components/ui';

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Pagina non trovata" />
      <EmptyState
        icon={MapPinOff}
        title="Questa pagina non esiste"
        description="L'indirizzo potrebbe essere errato oppure il contenuto non è più disponibile."
        action={<ButtonLink to="/">Torna alla home</ButtonLink>}
      />
    </>
  );
}
