# Analisi dell'ambiente (Fase 1)

Data analisi: 2026-11-27.

## Repository

| Elemento | Stato |
|---|---|
| Repository | `turko86185/turko86185` — **pubblico** |
| Contenuto iniziale | Solo `README.md` del profilo GitHub (repository "speciale": il README appare sul profilo) |
| Branch di sviluppo | `claude/serene-mccarthy-8fovlh` |
| Codice esistente | Nessuno: progetto da zero |

Conseguenze:

- Il `README.md` alla radice **non va toccato**: è la pagina del profilo GitHub. L'applicazione vive
  interamente in `cinema-app/`.
- Il repository è pubblico: **nessun segreto può essere committato**, nemmeno temporaneamente
  (la cronologia git resta pubblica). Vedi [SECURITY.md](./SECURITY.md).
- Decisione aperta D-01 in [DECISIONS.md](./DECISIONS.md): valutare lo spostamento in un repository privato dedicato.

## Strumenti disponibili nel container

| Strumento | Versione | Uso nel progetto |
|---|---|---|
| Node.js | 22.23.5 | Build e tooling frontend |
| npm / pnpm | 10.9.9 / 10.28.0 | Gestione pacchetti (si usa **npm**, vedi DECISIONS) |
| PostgreSQL (server + psql) | 16.15 | Verifica locale delle migrazioni SQL e delle policy RLS (Fase 3) |
| ffmpeg / ffprobe | sistema | Generazione di **fixture di test locali** (MP4/HLS) per i test del player |
| Chromium + Playwright | preinstallati | Test E2E e emulazione viewport mobile |
| Docker CLI | 29.9.3 | **Daemon non disponibile**: `supabase start` (stack locale) non è utilizzabile |
| Supabase CLI | non installata | Installabile come devDependency npm (`supabase`, v3.4.0) |
| Deno | non installato | Necessario solo per testare le Edge Functions in locale |

## Versioni di riferimento delle dipendenze (registry npm, 2026-11-27)

| Pacchetto | Versione |
|---|---|
| vite | 8.4.0 |
| @vitejs/plugin-react | 6.3.0 (peer: vite ^8) |
| react / react-dom | 19.3.1 |
| react-router | 8.5.3 (`react-router-dom` è stato rimosso nella v8; la v7 resta mantenuta come 7.18.7) |
| tailwindcss / @tailwindcss/vite | 4.3.5 (peer: vite ^5–^8) |
| vite-plugin-pwa | 2.0.0 (peer: vite fino a ^8) |
| hls.js | 1.7.4 |
| @supabase/supabase-js | 2.119.2 |
| typescript | 7.0.2 (template ufficiale `create-vite` 9.4.0 usa `~7.0.2` + `oxlint`) |
| vitest | 5.1.2 |

Nota: `typescript-eslint` supporta solo TypeScript `<6.1`; per questo il linting segue il template ufficiale
Vite (`oxlint`) invece di ESLint + typescript-eslint.

## Rete

Verificato con richieste HTTPS reali dal container:

| Host | Esito | Impatto |
|---|---|---|
| registry.npmjs.org | ✅ raggiungibile | Installazione dipendenze OK |
| api.themoviedb.org | ❌ bloccato dalla policy di rete (proxy 403) | Fase 4: integrazione TMDB non verificabile end-to-end da qui |
| image.tmdb.org | ❌ bloccato | Immagini non verificabili da qui |
| supabase.com / progetto Supabase | ❌ bloccato | Fase 3: deploy migrazioni sul progetto remoto non eseguibile da qui |

Cosa serve prima delle fasi interessate:

1. **Fase 3** — un progetto Supabase (URL + publishable/anon key). Il dominio `<project-ref>.supabase.co`
   deve essere consentito nella rete dell'ambiente cloud se si vuole applicare le migrazioni da qui;
   in alternativa le migrazioni si applicano da una macchina locale con `supabase db push`.
   Le migrazioni verranno comunque **verificate qui** su PostgreSQL 16 locale.
2. **Fase 4** — un TMDB API Read Access Token (gratuito, account su themoviedb.org) e l'accesso di rete a
   `api.themoviedb.org` / `image.tmdb.org`. Il token **non** va mai inserito in chat né nel repository:
   viene salvato come secret della Edge Function.

## Limiti di verifica noti (Fase 7)

- WebKit di Playwright **non** è installato: i test "iPhone" nel container sono emulazioni di viewport/user-agent
  su Chromium, non Safari reale. Il comportamento specifico di iOS (HLS nativo, fullscreen `webkitEnterFullscreen`,
  installazione PWA da Safari) va confermato su un iPhone reale con la checklist di Fase 7.
- Allo stesso modo Android reale (Chrome) va confermato su dispositivo; nel container si emula il viewport.
