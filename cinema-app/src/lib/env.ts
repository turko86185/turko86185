/**
 * Lettura e validazione delle variabili d'ambiente pubbliche (VITE_*).
 * Tutto ciò che è letto qui finisce nel bundle del browser: nessun valore segreto è ammesso.
 */

export interface AppConfig {
  supabaseUrl: string;
  supabasePublishableKey: string;
}

export type EnvProblemCode = 'missing_url' | 'invalid_url' | 'missing_key' | 'secret_key_exposed';

export interface EnvProblem {
  code: EnvProblemCode;
  variable: string;
  message: string;
}

export type EnvResult = { ok: true; config: AppConfig } | { ok: false; problems: EnvProblem[] };

type RawEnv = Record<string, string | boolean | undefined>;

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

function readString(env: RawEnv, name: string): string {
  const value = env[name];
  return typeof value === 'string' ? value.trim() : '';
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const parsed: unknown = JSON.parse(atob(padded));
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** True se la chiave è una secret key / service role, che non deve mai arrivare al browser. */
export function isSecretSupabaseKey(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true;
  const payload = decodeJwtPayload(key);
  return payload?.role === 'service_role';
}

function validateUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    if (url.protocol === 'https:') return true;
    return url.protocol === 'http:' && LOCAL_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

export function parseEnv(env: RawEnv): EnvResult {
  const problems: EnvProblem[] = [];
  const supabaseUrl = readString(env, 'VITE_SUPABASE_URL');
  const supabasePublishableKey = readString(env, 'VITE_SUPABASE_PUBLISHABLE_KEY');

  if (!supabaseUrl) {
    problems.push({
      code: 'missing_url',
      variable: 'VITE_SUPABASE_URL',
      message: "URL del progetto Supabase non impostato.",
    });
  } else if (!validateUrl(supabaseUrl)) {
    problems.push({
      code: 'invalid_url',
      variable: 'VITE_SUPABASE_URL',
      message: "URL Supabase non valido: deve essere https:// (http:// è ammesso solo per localhost).",
    });
  }

  if (!supabasePublishableKey) {
    problems.push({
      code: 'missing_key',
      variable: 'VITE_SUPABASE_PUBLISHABLE_KEY',
      message: 'Publishable key (o anon key) di Supabase non impostata.',
    });
  } else if (isSecretSupabaseKey(supabasePublishableKey)) {
    problems.push({
      code: 'secret_key_exposed',
      variable: 'VITE_SUPABASE_PUBLISHABLE_KEY',
      message:
        'È stata inserita una chiave segreta (secret / service role). Rimuovila subito e rigenerala nel dashboard Supabase: le variabili VITE_* sono pubbliche.',
    });
  }

  if (problems.length > 0) return { ok: false, problems };
  return { ok: true, config: { supabaseUrl, supabasePublishableKey } };
}

export const envResult: EnvResult = parseEnv(import.meta.env);
