import { Info } from 'lucide-react';
import { useLoaderData } from 'react-router';
import { EmptyState, PageHeader } from '../../components/ui';
import type { TitleParams } from '../../lib/routeParams';

export function TitlePage() {
  const { mediaType, tmdbId } = useLoaderData<TitleParams>();
  const kind = mediaType === 'movie' ? 'Film' : 'Serie TV';

  return (
    <>
      <PageHeader title={kind} description={`TMDB #${tmdbId}`} />
      <EmptyState
        icon={Info}
        title="Scheda non ancora disponibile"
        description="I dettagli localizzati in italiano verranno caricati da TMDB quando l'integrazione del catalogo sarà attiva. La riproduzione sarà possibile solo se il titolo ha una sorgente video verificata."
      />
    </>
  );
}
