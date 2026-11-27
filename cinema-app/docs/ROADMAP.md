# Piano di lavoro

Ogni fase segue: spiegazione → implementazione → verifica → correzione → documentazione.
Una fase si chiude solo quando tutti i criteri di accettazione sono verificati; altrimenti resta aperta.

| Fase | Titolo | Stato |
|---|---|---|
| 1 | Analisi e architettura | ✅ completata (2026-11-27) |
| 2 | Frontend, routing, design system, PWA | ⏳ da iniziare |
| 3 | Database, migrazioni, sicurezza Supabase | ⏳ |
| 4 | Integrazione TMDB e catalogo | ⏳ |
| 5 | Catalogo video autorizzato e player | ⏳ |
| 6 | Profilo, preferiti, cronologia | ⏳ |
| 7 | Test su desktop, Android, iPhone | ⏳ |

---

## Fase 1 — Analisi e architettura ✅

Consegnati: [ENVIRONMENT.md](./ENVIRONMENT.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [DATA_MODEL.md](./DATA_MODEL.md),
[SECURITY.md](./SECURITY.md), [DECISIONS.md](./DECISIONS.md), `.env.example`, `.gitignore`.

Verifiche eseguite: vedi sezione "Verifica Fase 1" in fondo.

## Fase 2 — Frontend, routing, design system, PWA

Implementazione: scaffold Vite React-TS; Tailwind 4; React Router con rotte e layout di ARCHITECTURE §3.3;
componenti UI di base; `lib/env.ts` con schermata "configurazione mancante"; vite-plugin-pwa e icone; Vitest; Playwright.
Le pagine che dipendono da fasi successive mostrano uno stato reale ("Funzionalità disponibile dopo la configurazione
di Supabase") e nessun pulsante senza funzione.

Criteri di accettazione:
- `npm run build`, `npm run lint`, `npm run typecheck`, `npm test` senza errori.
- Navigazione tra tutte le rotte; 404 funzionante; layout mobile/desktop verificato con screenshot Playwright.
- Manifest e service worker generati; Lighthouse/controllo manifest: installabile.
- Nessun segreto nel bundle (`check:secrets`).

## Fase 3 — Database, migrazioni, sicurezza

Implementazione: migrazioni per enum, tabelle, indici, trigger, viste, funzioni, RLS, privilegi di colonna,
bucket Storage; tipi TypeScript generati; client Supabase e `AuthProvider` con login reale.

Criteri di accettazione:
- Migrazioni applicate da zero su PostgreSQL 16 locale (con stub minimo dello schema `auth`) senza errori.
- Test RLS della matrice in DATA_MODEL superati per anon / utente A / utente B / admin.
- Applicazione al progetto Supabase reale (`supabase db push`) e advisor di sicurezza senza avvisi su RLS.
  Prerequisito: progetto Supabase e accesso di rete (vedi ENVIRONMENT).

## Fase 4 — TMDB e catalogo

Implementazione: `tmdb-proxy`, `catalog-import`, ricerca, scheda titolo, home e generi dal catalogo locale,
attribuzione TMDB.

Criteri di accettazione:
- Ricerca film e serie con risultati in italiano; fallback inglese indicato.
- Titolo non importato o senza sorgenti: nessun pulsante Riproduci.
- Token TMDB assente dal bundle e dal repository.
- Prerequisito: TMDB Read Access Token e accesso di rete a TMDB.

## Fase 5 — Catalogo video autorizzato e player

Implementazione: area admin sorgenti/sottotitoli, `verify-video-source`, player con selezione motore, fallback tra
sorgenti, gestione errori, salvataggio posizione.

Criteri di accettazione:
- Test E2E con fixture locali MP4 e HLS (generate da ffmpeg, mai inserite nel DB reale): riproduzione, seek,
  sottotitoli, ripresa dalla posizione salvata.
- Sorgente non raggiungibile → stato `unavailable` e messaggio d'errore nel player.
- Unit test della selezione motore (nativo / hls.js / non supportato).

## Fase 6 — Profilo, preferiti, cronologia

Criteri di accettazione: modifica profilo (non del ruolo), aggiunta/rimozione preferiti con aggiornamento ottimistico
e rollback su errore, "Continua a guardare" ordinato per ultimo accesso, rimozione voci cronologia.

## Fase 7 — Test completi

Playwright: progetti `desktop-chromium`, `android` (Pixel 7 emulato), `iphone` (viewport/UA iPhone emulati su
Chromium — WebKit non disponibile nel container). Checklist manuale su iPhone e Android reali: login, ricerca,
riproduzione HLS e MP4, fullscreen, sottotitoli, ripresa, installazione PWA, rotazione schermo.

---

## Verifica Fase 1

Eseguita il 2026-11-27 con `scripts/verify-docs.mjs`:
- tutti i link relativi tra documenti risolvono a file esistenti;
- ogni tabella richiesta (`movies`, `video_sources`, `genres`, `movie_genres`, `profiles`, `favorites`,
  `watch_history`, `subtitles`) è definita in DATA_MODEL e presente nella matrice RLS;
- `.env.example` non contiene valori reali e contiene solo variabili `VITE_*`;
- `.gitignore` esclude `.env`, `.env.local` e varianti;
- i diagrammi Mermaid sono validati con il parser ufficiale `mermaid`.
