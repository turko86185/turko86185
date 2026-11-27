import { describe, expect, it } from 'vitest';
import { isSecretSupabaseKey, parseEnv } from './env';

function jwt(payload: object): string {
  const encode = (value: object) => btoa(JSON.stringify(value)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.firma`;
}

describe('parseEnv', () => {
  it('accetta una configurazione valida', () => {
    const result = parseEnv({
      VITE_SUPABASE_URL: ' https://abcd.supabase.co ',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_123',
    });
    expect(result).toEqual({
      ok: true,
      config: { supabaseUrl: 'https://abcd.supabase.co', supabasePublishableKey: 'sb_publishable_123' },
    });
  });

  it('accetta la anon key legacy (JWT con ruolo anon)', () => {
    const result = parseEnv({ VITE_SUPABASE_URL: 'https://x.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: jwt({ role: 'anon' }) });
    expect(result.ok).toBe(true);
  });

  it('segnala le variabili mancanti', () => {
    const result = parseEnv({});
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems.map((p) => p.code)).toEqual(['missing_url', 'missing_key']);
  });

  it.each(['http://abcd.supabase.co', 'ftp://x', 'non-un-url', 'javascript:alert(1)'])('rifiuta l\'URL %s', (url) => {
    const result = parseEnv({ VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_1' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems[0]?.code).toBe('invalid_url');
  });

  it.each(['http://localhost:54321', 'http://127.0.0.1:54321'])('ammette http per lo sviluppo locale (%s)', (url) => {
    expect(parseEnv({ VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_1' }).ok).toBe(true);
  });

  it('blocca una secret key inserita per errore', () => {
    const result = parseEnv({ VITE_SUPABASE_URL: 'https://x.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_abc' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems[0]?.code).toBe('secret_key_exposed');
  });

  it('blocca una service role key legacy', () => {
    const result = parseEnv({
      VITE_SUPABASE_URL: 'https://x.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: jwt({ role: 'service_role' }),
    });
    expect(result.ok).toBe(false);
  });
});

describe('isSecretSupabaseKey', () => {
  it('non va in errore con JWT malformati', () => {
    expect(isSecretSupabaseKey('a.b.c')).toBe(false);
    expect(isSecretSupabaseKey('a.%%%.c')).toBe(false);
  });
});
