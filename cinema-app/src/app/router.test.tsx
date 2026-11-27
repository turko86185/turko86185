import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it, vi } from 'vitest';
import { createRoutes } from './router';

const UUID = '3f2b8c1e-9a4d-4e5f-8b6a-1c2d3e4f5a6b';

function renderAt(path: string) {
  const router = createMemoryRouter(createRoutes(), { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

describe('router', () => {
  it.each([
    ['/', 'Home'],
    ['/search', 'Cerca'],
    ['/title/movie/550', 'Film'],
    ['/title/tv/1399', 'Serie TV'],
    ['/genre/28', 'Genere'],
    [`/watch/${UUID}`, 'Riproduzione'],
    [`/watch/${UUID}?season=1&episode=2`, 'Riproduzione'],
    ['/favorites', 'Preferiti'],
    ['/history', 'Cronologia'],
    ['/profile', 'Profilo'],
    ['/admin', 'Amministrazione'],
    ['/login', 'Accedi'],
  ])('%s mostra la pagina "%s"', async (path, heading) => {
    renderAt(path);
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  });

  it.each([
    '/pagina-inesistente',
    '/title/person/1',
    '/title/movie/abc',
    '/genre/0',
    '/watch/non-un-uuid',
    `/watch/${UUID}?season=1`,
  ])('%s mostra 404', async (path) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderAt(path);
    expect(await screen.findByRole('heading', { level: 1, name: 'Pagina non trovata' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Torna alla home' })).toHaveAttribute('href', '/');
  });

  it('la navigazione principale porta alle pagine', async () => {
    const user = userEvent.setup();
    const router = renderAt('/');
    await screen.findByRole('heading', { level: 1, name: 'Home' });
    const nav = screen.getByRole('navigation', { name: 'Principale' });
    await user.click(within(nav).getByRole('link', { name: 'Preferiti' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Preferiti' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/favorites');
    expect(within(nav).getByRole('link', { name: 'Preferiti' })).toHaveAttribute('aria-current', 'page');
  });

  it('la ricerca aggiorna l\'indirizzo con la query', async () => {
    const user = userEvent.setup();
    const router = renderAt('/search');
    await user.type(await screen.findByRole('searchbox', { name: 'Titolo da cercare' }), 'Matrix');
    await user.click(screen.getByRole('button', { name: 'Cerca' }));
    expect(await screen.findByRole('heading', { name: 'Nessun risultato per “Matrix”' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?q=Matrix');
  });
});
