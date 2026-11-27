import { Search, SearchX } from 'lucide-react';
import { Form, useSearchParams } from 'react-router';
import { Button, EmptyState, PageHeader } from '../../components/ui';

export const SEARCH_MAX_LENGTH = 100;

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') ?? '').trim().slice(0, SEARCH_MAX_LENGTH);

  return (
    <>
      <PageHeader title="Cerca" description="Film e serie TV dal database TMDB, con informazioni in italiano." />
      <Form method="get" role="search" className="mb-8 flex gap-2">
        <label htmlFor="search-q" className="sr-only">
          Titolo da cercare
        </label>
        <input
          id="search-q"
          key={query}
          name="q"
          type="search"
          defaultValue={query}
          maxLength={SEARCH_MAX_LENGTH}
          placeholder="Cerca un film o una serie…"
          autoComplete="off"
          enterKeyHint="search"
          className="min-h-11 w-full flex-1 rounded-lg border border-border bg-surface px-4 text-base placeholder:text-muted focus:border-accent focus:outline-none"
        />
        <Button type="submit" aria-label="Cerca">
          <Search aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">Cerca</span>
        </Button>
      </Form>

      {query ? (
        <EmptyState
          icon={SearchX}
          title={`Nessun risultato per “${query}”`}
          description="La ricerca su TMDB non è ancora collegata: verrà attivata con l'integrazione del catalogo."
        />
      ) : (
        <EmptyState icon={Search} title="Inizia a cercare" description="Scrivi il titolo di un film o di una serie TV." />
      )}
    </>
  );
}
