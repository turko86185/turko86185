import { Film } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/cn';
import { POSTER_SIZES, tmdbImageUrl, tmdbSrcSet } from '../../lib/tmdbImage';

export interface PosterProps {
  path: string | null | undefined;
  title: string;
  /** Larghezza indicativa per la scelta dell'immagine nel srcset. */
  sizes?: string;
  className?: string;
}

/** Locandina TMDB con caricamento lazy e segnaposto se l'immagine manca o non si carica. */
export function Poster({ path, title, sizes = '(min-width: 1024px) 200px, 40vw', className }: PosterProps) {
  const [failed, setFailed] = useState(false);
  const src = tmdbImageUrl(path, 'w342');
  const showImage = src !== null && !failed;

  return (
    <div className={cn('relative aspect-[2/3] overflow-hidden rounded-card bg-surface-2', className)}>
      {showImage ? (
        <img
          src={src}
          srcSet={tmdbSrcSet(path, POSTER_SIZES)}
          sizes={sizes}
          alt={`Locandina di ${title}`}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <div role="img" aria-label={`Locandina non disponibile per ${title}`} className="flex size-full flex-col items-center justify-center gap-2 p-3 text-center text-muted">
          <Film aria-hidden="true" className="size-8" strokeWidth={1.5} />
          <span className="line-clamp-3 text-xs">{title}</span>
        </div>
      )}
    </div>
  );
}
