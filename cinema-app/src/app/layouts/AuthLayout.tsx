import { Outlet, ScrollRestoration } from 'react-router';
import { ConfigBanner } from '../ConfigBanner';
import { PwaUpdatePrompt } from '../PwaUpdatePrompt';
import { Logo } from './Logo';

/** Layout per le pagine di accesso: nessuna navigazione verso aree che richiedono login. */
export function AuthLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <ConfigBanner />
      <main id="main" className="flex flex-1 items-center justify-center px-4 py-10 pt-[calc(2.5rem+var(--spacing-safe-top))]">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex justify-center">
            <Logo />
          </div>
          <Outlet />
        </div>
      </main>
      <PwaUpdatePrompt />
      <ScrollRestoration />
    </div>
  );
}
