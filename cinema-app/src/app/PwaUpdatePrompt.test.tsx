import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { pwaMockState } from '../test/pwaRegisterMock';
import { PwaUpdatePrompt } from './PwaUpdatePrompt';

afterEach(() => {
  pwaMockState.needRefresh = false;
  pwaMockState.offlineReady = false;
});

describe('PwaUpdatePrompt', () => {
  it('non mostra nulla senza eventi del service worker', () => {
    const { container } = render(<PwaUpdatePrompt />);
    expect(container).toBeEmptyDOMElement();
  });

  it('aggiorna il service worker su richiesta', async () => {
    pwaMockState.needRefresh = true;
    render(<PwaUpdatePrompt />);
    fireEvent.click(screen.getByRole('button', { name: 'Aggiorna' }));
    expect(pwaMockState.updateServiceWorker).toHaveBeenCalledWith(true);
    expect(await screen.findByRole('button', { name: 'Aggiorna' })).toBeEnabled();
  });

  it('mostra un errore se l\'aggiornamento fallisce', async () => {
    pwaMockState.needRefresh = true;
    pwaMockState.updateServiceWorker.mockRejectedValueOnce(new Error('rete'));
    render(<PwaUpdatePrompt />);
    fireEvent.click(screen.getByRole('button', { name: 'Aggiorna' }));
    expect(await screen.findByText(/Aggiornamento non riuscito/)).toBeInTheDocument();
  });

  it('"Più tardi" chiude l\'avviso', () => {
    pwaMockState.needRefresh = true;
    render(<PwaUpdatePrompt />);
    fireEvent.click(screen.getByRole('button', { name: 'Più tardi' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('avvisa quando l\'app è pronta offline', () => {
    pwaMockState.offlineReady = true;
    render(<PwaUpdatePrompt />);
    expect(screen.getByRole('status')).toHaveTextContent('offline');
    fireEvent.click(screen.getByRole('button', { name: 'Chiudi' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
