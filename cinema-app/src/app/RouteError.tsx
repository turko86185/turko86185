import { isRouteErrorResponse, useRouteError } from 'react-router';
import { Button, ButtonLink, ErrorState } from '../components/ui';
import { NotFoundPage } from './NotFoundPage';

/** Le build successive rinominano i chunk: un vecchio client può non trovarli più. */
function isChunkLoadError(error: unknown): boolean {
  return (
    error instanceof Error &&
    /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
      error.message,
    )
  );
}

/** Errore di una rotta: 404 per parametri non validi, altrimenti messaggio con ricarica. */
export function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;

  if (!isRouteErrorResponse(error)) console.error('Errore di rotta', error);

  const message = isChunkLoadError(error)
    ? "Non è stato possibile caricare questa sezione. Potrebbe essere disponibile una versione più recente dell'app oppure la connessione è assente."
    : isRouteErrorResponse(error)
      ? `Richiesta non riuscita (${error.status}).`
      : 'Si è verificato un errore imprevisto durante il caricamento della pagina.';

  return (
    <ErrorState message={message}>
      <Button onClick={() => window.location.reload()}>Ricarica la pagina</Button>
      <ButtonLink to="/" variant="secondary">
        Torna alla home
      </ButtonLink>
    </ErrorState>
  );
}

/** Errore al livello più alto (il layout stesso non è disponibile). */
export function RootError() {
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <RouteError />
    </main>
  );
}
