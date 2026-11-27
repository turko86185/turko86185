import { fireEvent, render, screen } from '@testing-library/react';
import { Film } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { Poster } from './Poster';

describe('ErrorState', () => {
  it('mostra "Riprova" solo se esiste una callback e la invoca', () => {
    const onRetry = vi.fn();
    const { rerender } = render(<ErrorState message="Errore di rete" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Errore di rete');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    rerender(<ErrorState message="Errore di rete" onRetry={onRetry} />);
    fireEvent.click(screen.getByRole('button', { name: 'Riprova' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

describe('EmptyState', () => {
  it('non mostra azioni se non fornite', () => {
    render(<EmptyState icon={Film} title="Vuoto" description="Niente qui" />);
    expect(screen.getByRole('heading', { name: 'Vuoto' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});

describe('Poster', () => {
  it('usa la CDN TMDB con srcset e lazy loading', () => {
    render(<Poster path="/p.jpg" title="Film di prova" />);
    const img = screen.getByRole('img', { name: 'Locandina di Film di prova' });
    expect(img).toHaveAttribute('src', 'https://image.tmdb.org/t/p/w342/p.jpg');
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img.getAttribute('srcset')).toContain('w500/p.jpg 500w');
  });

  it('mostra un segnaposto se il percorso manca', () => {
    render(<Poster path={null} title="Senza immagine" />);
    expect(screen.getByRole('img', { name: 'Locandina non disponibile per Senza immagine' })).toBeInTheDocument();
  });

  it('passa al segnaposto se l\'immagine non si carica', () => {
    render(<Poster path="/rotta.jpg" title="Rotta" />);
    fireEvent.error(screen.getByRole('img', { name: 'Locandina di Rotta' }));
    expect(screen.getByRole('img', { name: 'Locandina non disponibile per Rotta' })).toBeInTheDocument();
  });
});
