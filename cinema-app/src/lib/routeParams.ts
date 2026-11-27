/** Validazione dei parametri di rotta. Valori non validi producono un 404, mai una pagina vuota. */

export type MediaType = 'movie' | 'tv';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Intero positivo senza segni, spazi, decimali o zeri iniziali. */
export function parsePositiveInt(value: string | null | undefined): number | null {
  if (!value || !/^[1-9]\d{0,9}$/.test(value)) return null;
  const n = Number(value);
  return Number.isSafeInteger(n) ? n : null;
}

/** Come parsePositiveInt ma ammette 0 (es. stagione 0 = "Speciali" su TMDB). */
export function parseNonNegativeInt(value: string | null | undefined): number | null {
  if (value === '0') return 0;
  return parsePositiveInt(value);
}

export function parseMediaType(value: string | undefined): MediaType | null {
  return value === 'movie' || value === 'tv' ? value : null;
}

export function parseUuid(value: string | undefined): string | null {
  return value && UUID_RE.test(value) ? value.toLowerCase() : null;
}

export interface TitleParams {
  mediaType: MediaType;
  tmdbId: number;
}

export function parseTitleParams(params: { mediaType?: string; tmdbId?: string }): TitleParams | null {
  const mediaType = parseMediaType(params.mediaType);
  const tmdbId = parsePositiveInt(params.tmdbId);
  return mediaType && tmdbId ? { mediaType, tmdbId } : null;
}

export interface WatchParams {
  movieId: string;
  season: number | null;
  episode: number | null;
}

/** stagione ed episodio devono essere presenti entrambi o nessuno dei due. */
export function parseWatchParams(movieIdParam: string | undefined, search: URLSearchParams): WatchParams | null {
  const movieId = parseUuid(movieIdParam);
  if (!movieId) return null;
  const rawSeason = search.get('season');
  const rawEpisode = search.get('episode');
  if (rawSeason === null && rawEpisode === null) return { movieId, season: null, episode: null };
  const season = parseNonNegativeInt(rawSeason);
  const episode = parsePositiveInt(rawEpisode);
  if (season === null || episode === null) return null;
  return { movieId, season, episode };
}
