# Cinema App — Architettura

Piattaforma di streaming personale: catalogo cinematografico basato su metadati TMDB (in italiano) e
riproduzione **solo** di sorgenti video autorizzate registrate esplicitamente dall'amministratore.

Documenti collegati:
[DATA_MODEL.md](./DATA_MODEL.md) · [SECURITY.md](./SECURITY.md) · [DECISIONS.md](./DECISIONS.md) ·
[ROADMAP.md](./ROADMAP.md) · [ENVIRONMENT.md](./ENVIRONMENT.md)

---

## 1. Principi

1. **Metadati ≠ disponibilità.** Un titolo presente su TMDB *non* è riproducibile. È riproducibile solo un titolo
   importato nel catalogo locale (`movies`) **e** con almeno una riga in `video_sources` con `status = 'available'`.
2. **Nessun dato finto.** Niente cataloghi simulati né URL video inventati. Gli stati vuoti sono reali
   ("Nessun film disponibile — aggiungine uno dall'area amministrazione").
3. **Nessun segreto nel client.** Il frontend conosce solo URL Supabase e publishable/anon key.
   Token TMDB e service role vivono solo nelle Edge Functions.
4. **RLS ovunque.** Ogni tabella nello schema `public` ha Row Level Security attiva e policy esplicite.
5. **Moduli piccoli per feature.** Nessun componente "tuttofare"; ogni feature ha API, hook e componenti propri.
6. **Errori visibili e gestiti.** Ogni chiamata remota ha stato di caricamento, errore e retry dove sensato.

---

## 2. Vista d'insieme

```mermaid
flowchart LR
  subgraph Client["Browser / PWA (React + Vite)"]
    UI[Pagine e componenti]
    Player[Player HLS/MP4]
    SW[Service Worker<br/>Workbox]
  end

  subgraph Supabase
    Auth[Supabase Auth]
    PG[(PostgreSQL<br/>RLS)]
    Storage[(Storage<br/>sottotitoli)]
    subgraph EF[Edge Functions]
      TMDBP[tmdb-proxy]
      IMP[catalog-import]
      VER[verify-video-source]
    end
  end

  TMDB[(TMDB API v3)]
  IMG[(image.tmdb.org)]
  SRC[(Sorgenti video autorizzate<br/>MP4 / HLS su HTTPS)]

  UI -- JWT --> Auth
  UI -- supabase-js + JWT --> PG
  UI -- JWT --> TMDBP
  UI -- JWT admin --> IMP
  UI -- JWT admin --> VER
  TMDBP -- Bearer token segreto --> TMDB
  IMP -- Bearer token segreto --> TMDB
  IMP -- service role --> PG
  VER -- HEAD/GET --> SRC
  VER -- service role --> PG
  UI -- img src --> IMG
  Player -- HTTP Range / HLS --> SRC
  Player -- WebVTT --> Storage
  SW -. cache immagini .-> IMG
```

### Responsabilità dei blocchi

| Blocco | Responsabilità |
|---|---|
| **Frontend** | UI, routing, stato server (cache query), player, salvataggio progressi, PWA |
| **Supabase Auth** | Login (email + password / magic link), sessione JWT, refresh token |
| **PostgreSQL** | Catalogo locale, sorgenti, sottotitoli, profili, preferiti, cronologia. RLS come unico confine di autorizzazione per i dati |
| **Edge Function `tmdb-proxy`** | Inoltra a TMDB solo endpoint in whitelist, aggiunge `language=it-IT`, nasconde il token, applica fallback in inglese per trame mancanti |
| **Edge Function `catalog-import`** | (solo admin) importa un titolo TMDB in `movies`/`genres`/`movie_genres`; risincronizza i metadati |
| **Edge Function `verify-video-source`** | (solo admin / schedulata) verifica raggiungibilità e formato di una sorgente e aggiorna `status` |
| **Storage** | File WebVTT dei sottotitoli caricati dall'admin |
| **image.tmdb.org** | CDN pubblica delle immagini: non richiede chiave, il client la usa direttamente |

---

## 3. Frontend

### 3.1 Stack

React 19 · TypeScript 7 · Vite 8 · Tailwind CSS 4 (`@tailwindcss/vite`) · React Router 8 (pacchetto `react-router`,
modalità data router con `createBrowserRouter`; `RouterProvider` da `react-router/dom`) · vite-plugin-pwa · hls.js · @supabase/supabase-js · Vitest + Testing Library · Playwright.

Gestione dello stato server: **TanStack Query** (cache, retry, invalidazione dopo mutazioni su preferiti e
cronologia), introdotta in Fase 3 insieme al primo accesso ai dati. Nessun store globale aggiuntivo: la sessione auth è esposta tramite un `AuthProvider` React.

### 3.2 Struttura delle cartelle

```
cinema-app/
├─ index.html
├─ vite.config.ts            # react, tailwind, pwa
├─ .env.example              # solo variabili pubbliche VITE_*
├─ public/                   # icone PWA, favicon
├─ src/
│  ├─ main.tsx
│  ├─ app/
│  │  ├─ router.tsx          # createRoutes(): rotte, loader di validazione, lazy loading
│  │  ├─ navigation.ts       # voci di navigazione (header desktop + barra mobile)
│  │  ├─ RouteError.tsx      # errorElement: 404, chunk non caricabili, errori imprevisti
│  │  ├─ ConfigBanner.tsx    # avviso configurazione mancante / chiave segreta
│  │  ├─ PwaUpdatePrompt.tsx # avvisi "pronta offline" / "nuova versione"
│  │  ├─ providers.tsx       # QueryClient, AuthProvider (Fase 3)
│  │  └─ layouts/            # AppLayout (header, nav mobile), AuthLayout
│  ├─ components/ui/         # design system: Button, ButtonLink, Poster, Spinner, Skeleton,
│  │                         # ErrorState, EmptyState, PageHeader (altri quando servono)
│  ├─ lib/
│  │  ├─ env.ts              # lettura e validazione variabili d'ambiente
│  │  ├─ routeParams.ts      # validazione parametri di rotta
│  │  ├─ tmdbImage.ts        # costruzione URL immagini TMDB
│  │  ├─ supabase.ts         # client singleton (Fase 3)
│  │  └─ errors.ts           # normalizzazione errori (Fase 3)
│  ├─ test/                  # setup Vitest e sostituto del modulo virtuale PWA
│  ├─ types/database.ts      # tipi generati: `supabase gen types typescript`
│  └─ features/
│     ├─ auth/               # LoginPage, RequireAuth, RequireAdmin, useSession
│     ├─ catalog/            # Home, TitlePage, GenrePage, righe/caroselli, query su `movies`
│     ├─ tmdb/               # client della Edge Function tmdb-proxy, SearchPage
│     ├─ player/             # WatchPage, VideoPlayer, sourceSelector, hlsEngine, useProgressSaver
│     ├─ favorites/          # FavoriteButton, FavoritesPage, api
│     ├─ history/            # ContinueWatchingRow, HistoryPage, api
│     ├─ profile/            # ProfilePage, api
│     └─ admin/              # CatalogAdmin, SourceForm, SubtitleUpload, VerifyButton
├─ supabase/
│  ├─ config.toml
│  ├─ migrations/            # SQL versionato (Fase 3)
│  ├─ tests/                 # test SQL delle policy RLS
│  └─ functions/             # Edge Functions Deno (Fasi 4–5)
│     ├─ _shared/            # cors, auth guard, client TMDB
│     ├─ tmdb-proxy/
│     ├─ catalog-import/
│     └─ verify-video-source/
├─ tests/e2e/                # Playwright (desktop, Android, iPhone emulati)
├─ scripts/                  # check-secrets.mjs, verify-docs.mjs
└─ docs/
```

Regola di dipendenza: `features/*` può importare da `components/ui`, `lib`, `types`; una feature non importa i
file interni di un'altra, solo il suo `index.ts` pubblico.

### 3.3 Rotte

| Rotta | Pagina | Accesso | Contenuto |
|---|---|---|---|
| `/login` | LoginPage | pubblico | Accesso con email |
| `/` | HomePage | autenticato | Continua a guardare, Disponibili ora, righe per genere (solo titoli riproducibili) |
| `/search?q=` | SearchPage | autenticato | Ricerca TMDB film+serie; ogni risultato indica "Disponibile" / "Non disponibile" |
| `/title/:mediaType/:tmdbId` | TitlePage | autenticato | Scheda localizzata; pulsante **Riproduci** solo se esistono sorgenti disponibili |
| `/genre/:genreId` | GenrePage | autenticato | Titoli disponibili del genere |
| `/watch/:movieId` (`?season=&episode=`) | WatchPage | autenticato | Player |
| `/favorites` | FavoritesPage | autenticato | Preferiti dell'utente |
| `/history` | HistoryPage | autenticato | Cronologia con progresso |
| `/profile` | ProfilePage | autenticato | Nome visualizzato, lingua, logout |
| `/admin` | CatalogAdmin | admin | Importazione titoli, gestione sorgenti/sottotitoli, verifica |
| `*` | NotFoundPage | — | 404 |

Le pagine sono caricate in lazy loading (proprietà `lazy: { Component }`). I parametri (`mediaType`, `tmdbId`,
`genreId`, `movieId`, `season`/`episode`) sono validati nei loader: un valore non valido produce un **404**, mai una
pagina vuota. Un `errorElement` interno al layout gestisce 404, chunk non più disponibili dopo un deploy (con
"Ricarica la pagina") ed errori imprevisti.

Le rotte sono generate dalla factory `createRoutes()`: React Router modifica gli oggetti `lazy` dopo averli
risolti, quindi ogni router deve ricevere oggetti nuovi (problema emerso nei test con più router).

### 3.4 Design system

- Tema scuro (contesto cinema), token definiti in `@theme` di Tailwind 4 in `src/index.css`:
  colori (`bg`, `surface`, `surface-2`, `border`, `text`, `muted`, `accent`, `danger`, `warning`, `success`),
  `radius-card`, safe area. Font di sistema: nessuna richiesta a servizi esterni.
- Mobile-first; breakpoint Tailwind standard. Navigazione: barra in basso su mobile, header su desktop.
- Componenti accessibili: focus visibile, `aria-*` sui controlli, target touch ≥ 44px, rispetto di `prefers-reduced-motion`.
- `safe-area-inset-*` per iPhone con notch in modalità standalone.

### 3.5 PWA

- `vite-plugin-pwa` con strategia `generateSW` e `registerType: 'prompt'` (l'utente conferma l'aggiornamento).
- Precache: solo app shell (HTML, JS, CSS, icone).
- Runtime caching:
  - `image.tmdb.org` → `CacheFirst`, scadenza 30 giorni, max ~300 voci.
  - API Supabase ed Edge Functions → `NetworkOnly` (dati personali e autorizzati: niente cache nel SW).
  - Video e manifest HLS → **mai** in cache (richieste Range, dimensioni, licenze).
- Manifest: nome, `display: standalone`, `theme_color`, icone 64/192/512/maskable; meta `apple-touch-icon` e
  `apple-mobile-web-app-*` per iOS. Icone generate con `@vite-pwa/assets-generator` da `public/logo.svg`
  (`npm run generate:icons`); i PNG sono versionati.
- Fallback SPA: il server statico deve reindirizzare le rotte a `index.html` (`navigateFallback` nel SW).

---

## 4. Catalogo e TMDB

### 4.1 Due livelli separati

| Livello | Fonte | Uso |
|---|---|---|
| **Esplorazione** | TMDB live tramite `tmdb-proxy` | Ricerca e schede di qualsiasi titolo |
| **Catalogo locale** | Tabella `movies` (copia dei metadati importati) | Home, generi, preferiti, cronologia, player |

Un titolo entra in `movies` solo tramite `catalog-import` (azione admin). La riproducibilità è derivata dalla
vista `playable_movies` (titoli con ≥ 1 sorgente `available`), mai da TMDB.

### 4.2 `tmdb-proxy`

- Richiede JWT valido (utente autenticato).
- Whitelist di endpoint: `search/multi`, `search/movie`, `search/tv`, `movie/{id}`, `tv/{id}`,
  `tv/{id}/season/{n}`, `genre/movie/list`, `genre/tv/list`, `trending/{type}/{window}`, `discover/movie`, `discover/tv`.
  Qualsiasi altro percorso → `400`.
- Parametri forzati: `language=it-IT`, `include_adult=false`, `region=IT` dove applicabile,
  `include_image_language=it,null` per immagini localizzate.
- Fallback: se `overview` italiano è vuoto, seconda richiesta `en-US` e il campo viene marcato `overview_language: 'en'`
  così la UI può indicarlo.
- Risposte con `Cache-Control` breve; errori TMDB (401, 404, 429) mappati in errori applicativi coerenti.

### 4.3 `catalog-import`

- Solo admin (verifica `profiles.role = 'admin'` dal JWT prima di usare il service role).
- Input: `{ tmdb_id, media_type }`. Scarica i dettagli in italiano, fa upsert in `movies`, `genres`, `movie_genres`.
- Riutilizzabile per risincronizzare (`last_synced_at`).

### 4.4 Immagini

URL costruiti dal client: `https://image.tmdb.org/t/p/{size}{path}` con `srcset` (`w185/w342/w500` per locandine,
`w780/w1280` per backdrop) e `loading="lazy"`. Placeholder neutro se `poster_path` è nullo.

### 4.5 Attribuzione

I termini TMDB richiedono l'attribuzione: pagina/footer con logo TMDB e la frase
"This product uses the TMDB API but is not endorsed or certified by TMDB."

---

## 5. Catalogo video autorizzato

### 5.1 Ciclo di vita di una sorgente

```mermaid
stateDiagram-v2
  [*] --> pending: admin registra URL + licenza
  pending --> available: verifica OK
  pending --> unavailable: verifica fallita
  available --> unavailable: verifica periodica fallita
  unavailable --> available: nuova verifica OK
  available --> disabled: admin disattiva
  unavailable --> disabled: admin disattiva
  disabled --> pending: admin riattiva
```

- Registrazione **solo manuale** dall'area admin, con campo obbligatorio `license_note` (provenienza/autorizzazione:
  es. "contenuto proprio", "pubblico dominio", "CC BY 4.0 + link").
- Solo URL `https://` (evita mixed content e intercettazioni).
- L'utente normale vede solo le sorgenti `available` (garantito da RLS, non solo dalla UI).

### 5.2 `verify-video-source`

| Tipo | Controlli |
|---|---|
| MP4 | `GET` con `Range: bytes=0-1` → atteso `206` (o `200`), `Content-Type` video, `Accept-Ranges: bytes` (necessario per il seek) |
| HLS | `GET` del manifest → deve iniziare con `#EXTM3U`; se master playlist, verifica la prima variante; `HEAD` del primo segmento |
| Entrambi | Presenza di `Access-Control-Allow-Origin` compatibile con l'origine dell'app (necessario per hls.js e per i sottotitoli) |

Aggiorna `status`, `last_checked_at`, `last_check_http_status`, `last_error`. Esecuzione: su richiesta admin e
periodica (pg_cron + pg_net, o scheduler esterno). Limite noto: un controllo lato server non garantisce
la riproducibilità in ogni browser (codec, DRM, geo-blocking): il player gestisce comunque gli errori a runtime.

### 5.3 Sottotitoli

- Formato **WebVTT** (unico supportato da `<track>` nei browser). Gli SRT caricati dall'admin vengono convertiti in VTT
  al momento del caricamento.
- File nel bucket Storage `subtitles` (lettura solo per utenti autenticati, scrittura solo admin), oppure URL esterno HTTPS.
- Sottotitoli incorporati nel manifest HLS: gestiti direttamente da hls.js / player nativo.

---

## 6. Player

### 6.1 Selezione del motore

```mermaid
flowchart TD
  S[Sorgente selezionata<br/>per priorità] --> T{kind}
  T -- mp4 --> MP4[video.src = url]
  T -- hls --> A{Apple WebKit con HLS nativo?<br/>canPlayType application/vnd.apple.mpegurl}
  A -- sì --> NAT[HLS nativo: video.src = url]
  A -- no --> H{Hls.isSupported?}
  H -- sì --> HLSJS[hls.js loadSource + attachMedia]
  H -- no --> ERR[Errore: formato non supportato<br/>→ prova sorgente successiva]
```

- Su iPhone/iPad (Safari) si preferisce l'HLS nativo: fullscreen, AirPlay, PiP e consumo batteria migliori.
- Altrove hls.js (MSE / ManagedMediaSource) per ABR ed errori controllabili.
- Il motore è isolato in `features/player/engine/` dietro un'interfaccia (`attach`, `destroy`, `onFatalError`)
  per poterlo sostituire senza toccare la UI.

### 6.2 Gestione errori

| Errore | Azione |
|---|---|
| hls.js `NETWORK_ERROR` fatale | `startLoad()` con massimo 3 tentativi e backoff |
| hls.js `MEDIA_ERROR` fatale | `recoverMediaError()` una volta, poi `swapAudioCodec()` + recover |
| Altri fatali / `video.error` (`MEDIA_ERR_SRC_NOT_SUPPORTED`, `MEDIA_ERR_NETWORK`, …) | Passaggio alla sorgente successiva per priorità |
| Nessuna sorgente funzionante | `ErrorState` con messaggio chiaro e pulsante "Riprova"; nessun player vuoto |
| Nessuna sorgente `available` | Il pulsante Riproduci non viene mostrato; la rotta `/watch` mostra "Non disponibile" |

### 6.3 Salvataggio del punto di riproduzione

- Upsert su `watch_history` (chiave: utente + titolo + stagione/episodio) ogni 10 s durante la riproduzione,
  e immediatamente su `pause`, `ended`, `visibilitychange → hidden`, `pagehide`.
- `completed = true` quando la posizione supera il 95% della durata (o `ended`).
- All'apertura: se esiste una posizione salvata > 30 s e non completata, proposta "Riprendi da mm:ss" / "Ricomincia".
- Gli errori di salvataggio non interrompono la riproduzione: vengono ritentati al successivo salvataggio e segnalati
  in modo discreto.

### 6.4 Mobile

Attributi `playsinline` e `controls` personalizzati con fallback ai controlli nativi; fullscreen con
`requestFullscreen` o `webkitEnterFullscreen` su iOS; orientamento orizzontale suggerito in fullscreen dove supportato.

---

## 7. Autenticazione e profili

- Supabase Auth con email + password e magic link. Piattaforma personale: **registrazioni pubbliche disabilitate**
  nel dashboard; gli utenti vengono invitati dall'admin (vedi DECISIONS D-04).
- Un trigger su `auth.users` crea la riga `profiles` al primo accesso.
- Ruolo `admin` assegnato solo via SQL/dashboard; l'utente non può modificare il proprio ruolo (privilegi di colonna).
- Rotte protette con `RequireAuth` / `RequireAdmin`; la protezione reale resta comunque RLS.

---

## 8. Configurazione e ambienti

| Variabile | Dove | Pubblica? |
|---|---|---|
| `VITE_SUPABASE_URL` | frontend `.env.local` | sì |
| `VITE_SUPABASE_PUBLISHABLE_KEY` (o legacy anon key) | frontend `.env.local` | sì (protetta da RLS) |
| `TMDB_READ_ACCESS_TOKEN` | secret Edge Functions (`supabase secrets set`) | **no** |
| `SUPABASE_SERVICE_ROLE_KEY` | iniettata automaticamente nelle Edge Functions | **no** |
| `APP_ALLOWED_ORIGINS` | secret Edge Functions (CORS) | no |

`src/lib/env.ts` valida all'avvio le variabili `VITE_*` e mostra una schermata di configurazione mancante
invece di fallire in silenzio. Dettagli in [SECURITY.md](./SECURITY.md).

---

## 9. Strategia di test

| Livello | Strumento | Cosa copre |
|---|---|---|
| Unit | Vitest | selezione motore player, mappatura errori, costruzione URL immagini, validazione env |
| Componenti | Vitest + Testing Library | stati loading/errore/vuoto, pulsanti condizionali (Riproduci, Preferito) |
| Database | PostgreSQL 16 locale + script SQL | migrazioni applicabili da zero, policy RLS per anon/utente/altro utente/admin |
| Edge Functions | Deno test (quando Deno è disponibile) | whitelist proxy, guard admin, verifica sorgenti contro server locale |
| E2E | Playwright (Chromium) | flussi principali su viewport desktop, Android e iPhone emulati, con fixture video locali generate da ffmpeg |
| Dispositivi reali | Checklist manuale | Safari iOS (HLS nativo, PWA), Chrome Android, desktop |

Le fixture video di test sono generate localmente (`ffmpeg` → MP4 e HLS di pochi secondi) e servite da un server
locale durante i test: **non sono sorgenti del prodotto** e non vengono mai inserite nel database reale.
