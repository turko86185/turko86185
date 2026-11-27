import { describe, expect, it } from 'vitest';
import { POSTER_SIZES, tmdbImageUrl, tmdbSrcSet } from './tmdbImage';

describe('tmdbImageUrl', () => {
  it('costruisce l\'URL della CDN', () => {
    expect(tmdbImageUrl('/abc123.jpg', 'w342')).toBe('https://image.tmdb.org/t/p/w342/abc123.jpg');
  });

  it.each([null, undefined, '', 'abc.jpg', '/../x.jpg', '/a b.jpg', 'https://evil.example/x.jpg', '/x.exe'])(
    'restituisce null per il percorso %s',
    (path) => {
      expect(tmdbImageUrl(path, 'w342')).toBeNull();
    },
  );
});

describe('tmdbSrcSet', () => {
  it('elenca le larghezze reali', () => {
    expect(tmdbSrcSet('/p.jpg', POSTER_SIZES)).toBe(
      'https://image.tmdb.org/t/p/w185/p.jpg 185w, https://image.tmdb.org/t/p/w342/p.jpg 342w, https://image.tmdb.org/t/p/w500/p.jpg 500w, https://image.tmdb.org/t/p/w780/p.jpg 780w',
    );
  });

  it('è undefined senza percorso', () => {
    expect(tmdbSrcSet(null, POSTER_SIZES)).toBeUndefined();
  });
});
