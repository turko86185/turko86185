import { MonitorPlay } from 'lucide-react';
import { useLoaderData } from 'react-router';
import { ButtonLink, EmptyState, PageHeader } from '../../components/ui';
import type { WatchParams } from '../../lib/routeParams';

export function WatchPage() {
  const { season, episode } = useLoaderData<WatchParams>();
  const episodeLabel = season !== null && episode !== null ? `Stagione ${season}, episodio ${episode}` : undefined;

  return (
    <>
      <PageHeader title="Riproduzione" description={episodeLabel} />
      <EmptyState
        icon={MonitorPlay}
        title="Titolo non disponibile"
        description="Non è stata trovata alcuna sorgente video verificata per questo titolo. Il player viene attivato solo per sorgenti autorizzate registrate nel catalogo."
        action={
          <ButtonLink to="/" variant="secondary">
            Torna alla home
          </ButtonLink>
        }
      />
    </>
  );
}
