#!/usr/bin/env node
// Verifica della documentazione di Fase 1.
// Controlli statici: link relativi, copertura tabelle/RLS, .env.example, .gitignore.
// Controllo Mermaid (opzionale): richiede i pacchetti `mermaid` e `playwright` risolvibili
// dalla cartella corrente; altrimenti viene segnalato come SALTATO (non come superato).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = join(root, 'docs');
const failures = [];
const fail = (msg) => failures.push(msg);
let sectionStart = 0;
const section = (title) => {
  console.log(title);
  sectionStart = failures.length;
};
// Stampa "ok" solo se la sezione corrente non ha registrato errori.
const ok = (msg) => console.log(failures.length === sectionStart ? `  ok  ${msg}` : `  ERRORE (${failures.length - sectionStart})`);

const mdFiles = [join(root, 'README.md'), ...readdirSync(docsDir).filter((f) => f.endsWith('.md')).map((f) => join(docsDir, f))];
const read = (p) => readFileSync(p, 'utf8');

// 1. Link relativi
section('Link relativi');
for (const file of mdFiles) {
  const text = read(file).replace(/```[\s\S]*?```/g, '');
  for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const path = resolve(dirname(file), target.split('#')[0]);
    if (!existsSync(path)) fail(`${file.replace(root + '/', '')}: link rotto → ${target}`);
  }
}
ok(`${mdFiles.length} file controllati`);

// 2. Tabelle richieste
section('Tabelle e RLS');
const required = ['movies', 'video_sources', 'genres', 'movie_genres', 'profiles', 'favorites', 'watch_history', 'subtitles'];
const dataModel = read(join(docsDir, 'DATA_MODEL.md'));
const rlsSection = dataModel.split('## Matrice RLS')[1] ?? '';
for (const t of required) {
  if (!new RegExp(`^### \`${t}\``, 'm').test(dataModel)) fail(`DATA_MODEL: manca la sezione della tabella ${t}`);
  if (!new RegExp(`^\\| \`${t}\` \\|`, 'm').test(rlsSection)) fail(`DATA_MODEL: tabella ${t} assente dalla matrice RLS`);
}
ok(`${required.length} tabelle verificate`);

// 3. .env.example
section('.env.example');
const envExample = read(join(root, '.env.example'));
for (const line of envExample.split('\n')) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const [key, ...rest] = trimmed.split('=');
  if (!key.startsWith('VITE_')) fail(`.env.example: variabile non pubblica ${key}`);
  if (rest.join('=').trim() !== '') fail(`.env.example: ${key} contiene un valore`);
}
if (/sb_secret_|service_role\s*=|eyJ[a-zA-Z0-9_-]{10,}/.test(envExample)) fail('.env.example: possibile segreto');
ok('solo segnaposto VITE_*');

// 4. .gitignore
section('.gitignore');
const gitignore = read(join(root, '.gitignore')).split('\n').map((l) => l.trim());
for (const pattern of ['.env', '.env.*', '!.env.example']) {
  if (!gitignore.includes(pattern)) fail(`.gitignore: manca ${pattern}`);
}
ok('variabili d\'ambiente escluse');

// 5. Mermaid
section('Diagrammi Mermaid');
const diagrams = mdFiles.flatMap((file) =>
  [...read(file).matchAll(/```mermaid\n([\s\S]*?)```/g)].map((m) => ({ file: file.replace(root + '/', ''), code: m[1] })),
);
const req = createRequire(join(process.cwd(), 'noop.js'));
let mermaidJs, playwright;
try {
  mermaidJs = req.resolve('mermaid/dist/mermaid.min.js');
  playwright = req('playwright');
} catch {
  console.log(`  SALTATO ${diagrams.length} diagrammi: installare mermaid e playwright per validarli`);
}
if (mermaidJs && playwright) {
  const browser = await playwright.chromium.launch();
  const page = await browser.newPage();
  await page.addScriptTag({ path: mermaidJs });
  for (const d of diagrams) {
    const error = await page.evaluate(async (code) => {
      try {
        await window.mermaid.parse(code);
        return null;
      } catch (e) {
        return String(e?.message ?? e);
      }
    }, d.code);
    if (error) fail(`${d.file}: diagramma Mermaid non valido → ${error.split('\n')[0]}`);
  }
  await browser.close();
  ok(`${diagrams.length} diagrammi analizzati`);
}

if (failures.length) {
  console.error(`\n${failures.length} problemi:`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('\nVerifica completata senza errori.');
