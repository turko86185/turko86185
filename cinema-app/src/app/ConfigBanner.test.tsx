import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { parseEnv } from '../lib/env';
import { ConfigBanner } from './ConfigBanner';

describe('ConfigBanner', () => {
  it('non mostra nulla con configurazione valida', () => {
    const { container } = render(
      <ConfigBanner result={parseEnv({ VITE_SUPABASE_URL: 'https://x.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_1' })} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('elenca le variabili mancanti', () => {
    render(<ConfigBanner result={parseEnv({})} />);
    const banner = screen.getByRole('status');
    expect(banner).toHaveTextContent('Configurazione Supabase incompleta');
    expect(banner).toHaveTextContent('VITE_SUPABASE_URL');
    expect(banner).toHaveTextContent('VITE_SUPABASE_PUBLISHABLE_KEY');
  });

  it('segnala come critica una chiave segreta', () => {
    render(<ConfigBanner result={parseEnv({ VITE_SUPABASE_URL: 'https://x.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_x' })} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Chiave segreta');
  });
});
