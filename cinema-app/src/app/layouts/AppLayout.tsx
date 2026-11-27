import { NavLink, Outlet, ScrollRestoration, useNavigation, Link } from 'react-router';
import { cn } from '../../lib/cn';
import { ConfigBanner } from '../ConfigBanner';
import { NAV_ITEMS } from '../navigation';
import { PwaUpdatePrompt } from '../PwaUpdatePrompt';
import { Logo } from './Logo';

export function AppLayout() {
  const navigation = useNavigation();
  const loading = navigation.state === 'loading';

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
      >
        Vai al contenuto
      </a>
      <ConfigBanner />
      <header className="sticky top-0 z-40 border-b border-border bg-bg/90 pt-[var(--spacing-safe-top)] backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4">
          <Link to="/" className="rounded-lg" aria-label="Cinema, vai alla home">
            <Logo />
          </Link>
          <nav aria-label="Principale" className="hidden md:block">
            <ul className="flex gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors',
                        isActive ? 'bg-surface-2 text-accent' : 'text-muted hover:text-text',
                      )
                    }
                  >
                    <Icon aria-hidden="true" className="size-4" />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div
          aria-hidden="true"
          className={cn('h-0.5 bg-accent transition-opacity', loading ? 'animate-pulse opacity-100' : 'opacity-0')}
        />
      </header>

      <main
        id="main"
        tabIndex={-1}
        aria-busy={loading}
        className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-[calc(6rem+var(--spacing-safe-bottom))] outline-none md:pb-10"
      >
        <Outlet />
      </main>

      <nav
        aria-label="Principale mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 pb-[var(--spacing-safe-bottom)] backdrop-blur md:hidden"
      >
        <ul className="grid grid-cols-5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-medium',
                    isActive ? 'text-accent' : 'text-muted',
                  )
                }
              >
                <Icon aria-hidden="true" className="size-5" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <PwaUpdatePrompt />
      <ScrollRestoration />
    </div>
  );
}
