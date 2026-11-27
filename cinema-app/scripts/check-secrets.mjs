#!/usr/bin/env node
// Controllo segreti: fallisce se il bundle di produzione (dist/) o i file versionati da git
// contengono chiavi che non devono mai essere pubbliche.
//
// Rileva:
//  - secret key Supabase (sb_secret_…)
//  - JWT con ruolo service_role (service role key legacy di Supabase)
//  - JWT con scope TMDB "api_read" (TMDB Read Access Token)
//  - i valori di qualunque variabile NON VITE_* presente nei file .env locali (es. TMDB_READ_ACCESS_TOKEN)
//
// Uso: node scripts/check-secrets.mjs [--dist-only | --git-only]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const scanDist = !args.has('--git-only');
const scanGit = !args.has('--dist-only');

const TEXT_EXTENSIONS = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.css', '.html', '.json', '.webmanifest', '.md', '.sql', '.toml', '.txt', '.svg', '.yml', '.yaml', '.map', '']);
const SB_SECRET_RE = /sb_secret_[A-Za-z0-9_-]{10,}/g;
const JWT_RE = /eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g;

function decodePayload(jwt) {
  try {
    return JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

/** Valori delle variabili private definite nei file .env locali (mai versionati). */
function privateEnvValues() {
  const files = ['.env', '.env.local', '.env.production', '.env.production.local', 'supabase/.env', 'supabase/functions/.env'];
  const values = [];
  for (const file of files) {
    const path = join(root, file);
    if (!existsSync(path)) continue;
    for (const line of readFileSync(path, 'utf8').split('\n')) {
      const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!match) continue;
      const [, name, rawValue] = match;
      const value = rawValue.replace(/^(['"])(.*)\1$/, '$2');
      if (!name.startsWith('VITE_') && value.length >= 8) values.push({ name, value, file });
    }
  }
  return values;
}

function scanText(text, label, envValues, findings) {
  for (const m of text.matchAll(SB_SECRET_RE)) findings.push(`${label}: secret key Supabase (${m[0].slice(0, 14)}…)`);
  for (const m of text.matchAll(JWT_RE)) {
    const payload = decodePayload(m[0]);
    if (!payload) continue;
    if (payload.role === 'service_role') findings.push(`${label}: JWT service_role di Supabase`);
    if (Array.isArray(payload.scopes) && payload.scopes.includes('api_read')) findings.push(`${label}: token di accesso TMDB`);
  }
  for (const { name, value, file } of envValues) {
    if (text.includes(value)) findings.push(`${label}: contiene il valore di ${name} (da ${file})`);
  }
}

function walk(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const findings = [];
const envValues = privateEnvValues();
let scanned = 0;

if (scanDist) {
  const dist = join(root, 'dist');
  if (!existsSync(dist)) {
    console.error('dist/ non trovato: eseguire prima `npm run build`.');
    process.exit(2);
  }
  for (const file of walk(dist)) {
    if (!TEXT_EXTENSIONS.has(extname(file))) continue;
    scanText(readFileSync(file, 'utf8'), relative(root, file), envValues, findings);
    scanned++;
  }
}

if (scanGit) {
  const gitRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: root, encoding: 'utf8' }).trim();
  // File versionati o in staging, compresi quelli nuovi non ancora committati ma non ignorati.
  const listed = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: gitRoot, encoding: 'utf8' })
    .split('\0')
    .filter(Boolean);
  for (const rel of listed) {
    const path = join(gitRoot, rel);
    if (!existsSync(path) || !TEXT_EXTENSIONS.has(extname(path)) || rel.includes('node_modules/')) continue;
    if (statSync(path).size > 2_000_000) continue;
    scanText(readFileSync(path, 'utf8'), rel, envValues, findings);
    scanned++;
  }
}

if (findings.length > 0) {
  console.error(`Trovati ${findings.length} possibili segreti:`);
  for (const f of findings) console.error(`  - ${f}`);
  console.error('Rimuovere i valori e RIGENERARE le chiavi esposte nel relativo dashboard.');
  process.exit(1);
}
console.log(`Nessun segreto trovato (${scanned} file controllati, ${envValues.length} variabili private confrontate).`);
