import { describe, expect, it } from 'vitest';
import { parsePositiveInt, parseTitleParams, parseUuid, parseWatchParams } from './routeParams';

const UUID = '3f2b8c1e-9a4d-4e5f-8b6a-1c2d3e4f5a6b';

describe('parsePositiveInt', () => {
  it.each([
    ['1', 1],
    ['550', 550],
  ])('%s → %d', (input, expected) => expect(parsePositiveInt(input)).toBe(expected));

  it.each(['0', '-1', '01', '1.5', ' 1', '1e3', 'abc', '', '99999999999'])('rifiuta %s', (input) => {
    expect(parsePositiveInt(input)).toBeNull();
  });
});

describe('parseTitleParams', () => {
  it('accetta movie e tv', () => {
    expect(parseTitleParams({ mediaType: 'movie', tmdbId: '550' })).toEqual({ mediaType: 'movie', tmdbId: 550 });
    expect(parseTitleParams({ mediaType: 'tv', tmdbId: '1399' })).toEqual({ mediaType: 'tv', tmdbId: 1399 });
  });

  it('rifiuta tipi e id non validi', () => {
    expect(parseTitleParams({ mediaType: 'person', tmdbId: '1' })).toBeNull();
    expect(parseTitleParams({ mediaType: 'movie', tmdbId: 'x' })).toBeNull();
  });
});

describe('parseUuid', () => {
  it('normalizza in minuscolo', () => expect(parseUuid(UUID.toUpperCase())).toBe(UUID));
  it('rifiuta valori non UUID', () => expect(parseUuid('123')).toBeNull());
});

describe('parseWatchParams', () => {
  it('film senza stagione/episodio', () => {
    expect(parseWatchParams(UUID, new URLSearchParams())).toEqual({ movieId: UUID, season: null, episode: null });
  });

  it('episodio di una serie (stagione 0 ammessa)', () => {
    expect(parseWatchParams(UUID, new URLSearchParams('season=0&episode=3'))).toEqual({ movieId: UUID, season: 0, episode: 3 });
  });

  it('richiede stagione ed episodio insieme', () => {
    expect(parseWatchParams(UUID, new URLSearchParams('season=1'))).toBeNull();
    expect(parseWatchParams(UUID, new URLSearchParams('episode=1'))).toBeNull();
    expect(parseWatchParams(UUID, new URLSearchParams('season=1&episode=0'))).toBeNull();
  });

  it('rifiuta id non UUID', () => expect(parseWatchParams('abc', new URLSearchParams())).toBeNull());
});
