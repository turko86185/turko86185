import { Spinner } from '../components/ui';

export function HydrateFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <Spinner label="Caricamento dell'app…" />
    </div>
  );
}
