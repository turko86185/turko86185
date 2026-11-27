import { data, type RouteObject } from 'react-router';
import { parsePositiveInt, parseTitleParams, parseWatchParams } from '../lib/routeParams';
import { HydrateFallback } from './HydrateFallback';
import { AppLayout } from './layouts/AppLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { NotFoundPage } from './NotFoundPage';
import { RootError, RouteError } from './RouteError';

function notFound(): never {
  throw data('Non trovato', { status: 404 });
}

/**
 * Definizione delle rotte. Le pagine sono caricate on demand; i loader validano i parametri prima del rendering.
 *
 * È una factory perché React Router modifica gli oggetti `lazy` dopo averli risolti: ogni router
 * deve ricevere oggetti propri, altrimenti un secondo router (es. nei test) troverebbe rotte svuotate.
 */
export function createRoutes(): RouteObject[] {
  return [
    {
      element: <AuthLayout />,
      errorElement: <RootError />,
      hydrateFallbackElement: <HydrateFallback />,
      children: [
        {
          errorElement: <RouteError />,
          children: [{ path: 'login', lazy: { Component: async () => (await import('../features/auth/LoginPage')).LoginPage } }],
        },
      ],
    },
    {
      path: '/',
      element: <AppLayout />,
      errorElement: <RootError />,
      hydrateFallbackElement: <HydrateFallback />,
      children: [
        {
          errorElement: <RouteError />,
          children: [
            { index: true, lazy: { Component: async () => (await import('../features/catalog/HomePage')).HomePage } },
            { path: 'search', lazy: { Component: async () => (await import('../features/tmdb/SearchPage')).SearchPage } },
            {
              path: 'title/:mediaType/:tmdbId',
              loader: ({ params }) => parseTitleParams(params) ?? notFound(),
              lazy: { Component: async () => (await import('../features/catalog/TitlePage')).TitlePage },
            },
            {
              path: 'genre/:genreId',
              loader: ({ params }) => {
                const genreId = parsePositiveInt(params.genreId);
                return genreId ? { genreId } : notFound();
              },
              lazy: { Component: async () => (await import('../features/catalog/GenrePage')).GenrePage },
            },
            {
              path: 'watch/:movieId',
              loader: ({ params, request }) =>
                parseWatchParams(params.movieId, new URL(request.url).searchParams) ?? notFound(),
              lazy: { Component: async () => (await import('../features/player/WatchPage')).WatchPage },
            },
            { path: 'favorites', lazy: { Component: async () => (await import('../features/favorites/FavoritesPage')).FavoritesPage } },
            { path: 'history', lazy: { Component: async () => (await import('../features/history/HistoryPage')).HistoryPage } },
            { path: 'profile', lazy: { Component: async () => (await import('../features/profile/ProfilePage')).ProfilePage } },
            { path: 'admin', lazy: { Component: async () => (await import('../features/admin/AdminPage')).AdminPage } },
            { path: '*', Component: NotFoundPage },
          ],
        },
      ],
    },
  ];
}
