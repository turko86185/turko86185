// Sostituto di `virtual:pwa-register/react` per i test (vedi vitest.config.ts).
// Lo stato è controllabile dai test tramite `pwaMockState`.
import { useState } from 'react';
import { vi } from 'vitest';

export const pwaMockState = {
  needRefresh: false,
  offlineReady: false,
  updateServiceWorker: vi.fn<(reload?: boolean) => Promise<void>>(async () => {}),
};

export function useRegisterSW() {
  const needRefresh = useState(pwaMockState.needRefresh);
  const offlineReady = useState(pwaMockState.offlineReady);
  return { needRefresh, offlineReady, updateServiceWorker: pwaMockState.updateServiceWorker };
}
