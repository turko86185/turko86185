import { useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from '../components/ui';

/** Avvisa quando l'app è pronta offline o quando è disponibile una nuova versione. */
export function PwaUpdatePrompt() {
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(error: unknown) {
      console.error('Registrazione del service worker non riuscita', error);
    },
  });

  if (!needRefresh && !offlineReady) return null;

  const close = () => {
    setNeedRefresh(false);
    setOfflineReady(false);
    setUpdateError(null);
  };

  const update = async () => {
    setUpdating(true);
    setUpdateError(null);
    try {
      await updateServiceWorker(true);
    } catch (error) {
      console.error('Aggiornamento del service worker non riuscito', error);
      setUpdateError('Aggiornamento non riuscito. Ricarica la pagina per riprovare.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-[calc(5rem+var(--spacing-safe-bottom))] z-50 mx-auto max-w-md rounded-card border border-border bg-surface p-4 shadow-2xl md:bottom-6"
    >
      <p className="text-sm font-medium">
        {needRefresh ? 'È disponibile una nuova versione di Cinema.' : 'Cinema è pronta per funzionare anche offline.'}
      </p>
      {updateError && <p className="mt-1 text-sm text-danger">{updateError}</p>}
      <div className="mt-3 flex justify-end gap-2">
        <Button variant="ghost" onClick={close}>
          {needRefresh ? 'Più tardi' : 'Chiudi'}
        </Button>
        {needRefresh && (
          <Button onClick={update} disabled={updating}>
            {updating ? 'Aggiornamento…' : 'Aggiorna'}
          </Button>
        )}
      </div>
    </div>
  );
}
