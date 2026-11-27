import { Clapperboard, Search } from 'lucide-react';
import { ButtonLink, EmptyState, PageHeader } from '../../components/ui';

export function HomePage() {
  return (
    <>
      <PageHeader title="Home" description="I titoli con una sorgente video verificata, pronti da guardare." />
      <EmptyState
        icon={Clapperboard}
        title="Nessun titolo disponibile"
        description="Il catalogo non è ancora collegato al database. Un titolo comparirà qui solo dopo essere stato importato da TMDB e aver ricevuto almeno una sorgente video autorizzata e verificata."
        action={
          <ButtonLink to="/search" variant="secondary">
            <Search aria-hidden="true" className="size-4" />
            Vai alla ricerca
          </ButtonLink>
        }
      />
    </>
  );
}
