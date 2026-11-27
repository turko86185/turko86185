import { Tags } from 'lucide-react';
import { useLoaderData } from 'react-router';
import { EmptyState, PageHeader } from '../../components/ui';

export function GenrePage() {
  const { genreId } = useLoaderData<{ genreId: number }>();

  return (
    <>
      <PageHeader title="Genere" description={`Genere TMDB #${genreId}`} />
      <EmptyState
        icon={Tags}
        title="Nessun titolo disponibile in questo genere"
        description="I generi saranno sincronizzati da TMDB e mostreranno solo i titoli del catalogo con sorgenti video verificate."
      />
    </>
  );
}
