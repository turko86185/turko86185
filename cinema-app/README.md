# Cinema App

Piattaforma di streaming personale: catalogo cinematografico con metadati TMDB in italiano e riproduzione
esclusivamente di sorgenti video autorizzate (MP4 / HLS) registrate dall'amministratore.

**Stato:** Fase 1 completata (analisi e architettura). Il codice applicativo inizia dalla Fase 2.

## Stack

- Frontend: React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7, vite-plugin-pwa, hls.js
- Backend: Supabase (PostgreSQL con RLS, Auth, Storage, Edge Functions)
- Metadati: TMDB API v3 (tramite Edge Function, mai dal client)

## Documentazione

| Documento | Contenuto |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Architettura completa: frontend, PWA, TMDB, catalogo video, player, auth, test |
| [docs/DATA_MODEL.md](docs/DATA_MODEL.md) | Schema del database e matrice RLS |
| [docs/SECURITY.md](docs/SECURITY.md) | Modello delle minacce, gestione chiavi e variabili |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Decisioni prese e decisioni aperte |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Fasi, criteri di accettazione, stato |
| [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md) | Analisi dell'ambiente di sviluppo e prerequisiti |

## Verifica della documentazione

```bash
node cinema-app/scripts/verify-docs.mjs
```

I diagrammi Mermaid vengono validati solo se `mermaid` e `playwright` sono risolvibili dalla cartella da cui si
lancia lo script; altrimenti il controllo è segnalato come **SALTATO**. Dalla Fase 2 entreranno nelle devDependencies.
