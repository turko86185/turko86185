# Registro delle decisioni

## Decisioni prese

| ID | Decisione | Motivazione |
|---|---|---|
| A-01 | App in `cinema-app/`, README radice invariato | Il repository è il profilo GitHub: il README radice è la pagina del profilo |
| A-02 | Progetto unico (Vite app + cartella `supabase/` affiancata) invece di monorepo multi-pacchetto | Un solo `package.json`, convenzione standard della Supabase CLI, meno configurazione |
| A-03 | npm come package manager | Disponibile ovunque, lockfile standard |
| A-04 | TypeScript 7 + oxlint, come il template ufficiale `create-vite` 9.4 | `typescript-eslint` non supporta TS ≥ 6.1 |
| A-05 | TanStack Query per lo stato server | Cache, retry, invalidazioni; evita fetch manuali duplicati nei componenti |
| A-06 | TMDB solo tramite Edge Function `tmdb-proxy` | Il token TMDB non deve stare nel client (requisito di sicurezza) |
| A-07 | Immagini direttamente da `image.tmdb.org` | CDN pubblica senza chiave; nessun motivo di proxy |
| A-08 | Catalogo locale `movies` popolato solo da importazione admin | Separazione metadati/disponibilità; nessun titolo diventa riproducibile automaticamente |
| A-09 | `movies` contiene film e serie (`media_type`) | Nome tabella richiesto; un unico riferimento per preferiti e cronologia |
| A-10 | Sorgenti per episodio tramite `season_number`/`episode_number` su `video_sources` | Evita tabelle stagioni/episodi finché non servono; metadati episodio letti da TMDB |
| A-11 | HLS nativo su Apple WebKit, hls.js altrove | iOS: fullscreen/AirPlay/batteria; altrove: ABR ed errori controllabili |
| A-12 | Solo WebVTT per i sottotitoli (SRT convertito all'upload) | Unico formato supportato da `<track>` |
| A-13 | `license_note` obbligatoria su ogni sorgente | Traccia esplicita dell'autorizzazione; impedisce sorgenti anonime |
| A-14 | Nessun accesso `anon` ai dati | Piattaforma personale/privata |
| A-15 | Admin senza accesso a preferiti/cronologia altrui | Minimizzazione dei dati personali |
| A-16 | Service worker: nessuna cache di API e video | Dati personali, richieste Range, licenze |

## Decisioni aperte (da confermare con il proprietario)

| ID | Domanda | Proposta di default |
|---|---|---|
| D-01 | Il repository è pubblico (profilo GitHub). Spostare l'app in un repository privato dedicato? | Consigliato, ma non bloccante: il codice non conterrà segreti |
| D-02 | Hosting del frontend (Vercel, Netlify, Cloudflare Pages, GitHub Pages)? | Cloudflare Pages o Vercel: HTTPS, fallback SPA, header CSP configurabili |
| D-03 | Sorgenti video in Supabase Storage privato o solo URL esterni? | Fase 5: URL HTTPS esterni autorizzati. HLS da Storage privato richiede URL firmati per ogni segmento: da valutare a parte |
| D-04 | Metodo di accesso: email+password, magic link o entrambi? | Entrambi, signup pubblico disattivato |
| D-05 | Quanti utenti/profili (es. famiglia)? | Un profilo per account Supabase; profili multipli per account fuori scope iniziale |
