import { Heart } from 'lucide-react';
import { EmptyState, PageHeader } from '../../components/ui';

export function FavoritesPage() {
  return (
    <>
      <PageHeader title="Preferiti" />
      <EmptyState
        icon={Heart}
        title="Nessun preferito"
        description="I preferiti sono salvati nel tuo account: saranno disponibili dopo il collegamento al database e l'accesso."
      />
    </>
  );
}
