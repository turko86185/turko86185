/** Costruzione degli URL delle immagini TMDB (CDN pubblica, nessuna chiave necessaria). */

export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const POSTER_SIZES = ['w185', 'w342', 'w500', 'w780'] as const;
export const BACKDROP_SIZES = ['w780', 'w1280'] as const;

export type PosterSize = (typeof POSTER_SIZES)[number];
export type BackdropSize = (typeof BACKDROP_SIZES)[number];
export type ImageSize = PosterSize | BackdropSize | 'original';

/** Percorso TMDB valido: "/abc123.jpg". Restituisce null se assente o malformato. */
export function tmdbImageUrl(path: string | null | undefined, size: ImageSize): string | null {
  if (!path || !/^\/[A-Za-z0-9_-]+\.(jpg|jpeg|png|svg|webp)$/.test(path)) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

/** srcset con le larghezze reali delle dimensioni TMDB. */
export function tmdbSrcSet(path: string | null | undefined, sizes: readonly (PosterSize | BackdropSize)[]): string | undefined {
  const entries = sizes
    .map((size) => {
      const url = tmdbImageUrl(path, size);
      return url ? `${url} ${size.slice(1)}w` : null;
    })
    .filter((entry): entry is string => entry !== null);
  return entries.length > 0 ? entries.join(', ') : undefined;
}
