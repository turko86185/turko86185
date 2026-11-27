# Cinema App

Piattaforma di streaming personale: catalogo cinematografico con metadati TMDB in italiano e riproduzione
esclusivamente di sorgenti video autorizzate (MP4 / HLS) registrate dall'amministratore.

**Stato:** Fase 2 completata: frontend, routing, design system e PWA. Database e autenticazione arrivano con la
Fase 3. Dettagli in [docs/ROADMAP.md](docs/ROADMAP.md).

## Stack

- Frontend: React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7, vite-plugin-pwa, hls.js
- Backend: Supabase (PostgreSQL con RLS, Auth, Storage, Edge Functions)
- Metadati: TMDB API v3 (tramite Edge Function, mai dal client)

## Avvio in locale

Requisiti: Node.js ≥ 22.22.

```bash
cd cinema-app
npm install
cp .env.example .env.local   # inserire URL e publishable key Supabase (Fase 3)
npm run dev
```

Senza `.env.local` l'app funziona e mostra un avviso "Configurazione Supabase incompleta".

## Script

| Comando | Descrizione |
|---|---|
| `npm run dev` | Server di sviluppo Vite |
| `npm run build` | Typecheck + build di produzione (`dist/`, con service worker) |
| `npm run preview` | Serve la build di produzione |
| `npm run lint` | oxlint |
| `npm run typecheck` | TypeScript |
| `npm test` | Test unitari e di componente (Vitest) |
| `npm run test:e2e` | Test E2E Playwright sulla build (desktop, Android, iPhone emulati) |
| `npm run check:secrets` | Cerca chiavi segrete in `dist/` e nei file versionati |
| `npm run verify:docs` | Verifica link, schema e diagrammi della documentazione |
| `npm run verify` | Tutti i controlli sopra tranne gli E2E |
| `npm run generate:icons` | Rigenera icone PWA e favicon da `public/logo.svg` |

## Documentazione

| Documento | Contenuto |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Architettura completa: frontend, PWA, TMDB, catalogo video, player, auth, test |
| [docs/DATA_MODEL.md](docs/DATA_MODEL.md) | Schema del database e matrice RLS |
| [docs/SECURITY.md](docs/SECURITY.md) | Modello delle minacce, gestione chiavi e variabili |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Decisioni prese e decisioni aperte |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Fasi, criteri di accettazione, stato |
| [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md) | Analisi dell'ambiente di sviluppo e prerequisiti |

