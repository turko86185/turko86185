# Sicurezza

## Modello delle minacce (sintesi)

| Rischio | Mitigazione |
|---|---|
| Furto del token TMDB | Il token esiste solo come secret delle Edge Functions; il client chiama `tmdb-proxy` |
| Uso del proxy TMDB da terzi | `tmdb-proxy` richiede JWT valido e accetta solo endpoint in whitelist; CORS limitato a `APP_ALLOWED_ORIGINS` |
| Escalation a admin | `role` non modificabile dall'utente (privilegi di colonna + RLS); funzioni admin verificano il ruolo lato server prima di usare il service role |
| Lettura dati personali altrui | RLS `user_id = auth.uid()` su `favorites`, `watch_history`, `profiles`; l'admin non ha deroghe su questi dati |
| Esposizione di sorgenti non verificate | RLS mostra agli utenti solo `video_sources.status = 'available'` |
| Viste che aggirano RLS | Tutte le viste con `security_invoker = true` |
| Funzioni `security definer` sfruttabili | `search_path = ''`, nomi qualificati con lo schema, `EXECUTE` revocato a `public`/`anon` dove non serve |
| Segreti nel repository pubblico | `.env*` ignorati da git (eccetto `.env.example`); controllo prima di ogni commit; nessuna chiave negli esempi |
| Registrazioni indesiderate | Signup pubblico disattivato; accesso su invito |
| Mixed content / intercettazione | Sorgenti e sottotitoli solo `https://` (check a livello DB) |
| XSS | Nessun `dangerouslySetInnerHTML`; testi TMDB resi come testo; CSP restrittiva sul hosting |
| Cache di dati personali nel service worker | API Supabase in `NetworkOnly`; cache solo per le immagini TMDB pubbliche |

## Chiavi e variabili

| Chiave | Esposizione consentita |
|---|---|
| Supabase URL | pubblica |
| Supabase publishable key (`sb_publishable_…`) o anon key legacy | pubblica — è progettata per il client e protetta da RLS |
| Supabase secret key (`sb_secret_…`) / service role | **mai** nel frontend né nel repository; solo nelle Edge Functions (iniettata da Supabase) |
| TMDB Read Access Token / API key | **mai** nel frontend né nel repository; secret Edge Functions |

Regole operative:

1. Il frontend legge solo variabili con prefisso `VITE_`. Qualsiasi variabile `VITE_*` finisce nel bundle pubblico:
   non creare mai `VITE_*` con valori segreti.
2. Valori locali in `.env.local` (ignorato da git). Il repository contiene solo `.env.example` con segnaposto.
3. Secret delle funzioni: `supabase secrets set TMDB_READ_ACCESS_TOKEN=…` (da terminale locale, mai in file committati).
4. Prima di ogni commit: `npm run check:secrets` (dopo `npm run build`). Lo script controlla `dist/` e tutti i file
   versionati o nuovi non ignorati, e fallisce se trova: secret key Supabase (`sb_secret_…`), JWT con ruolo
   `service_role`, token TMDB (JWT con scope `api_read`), oppure il valore di qualunque variabile **non** `VITE_*`
   presente nei file `.env` locali.
5. `src/lib/env.ts` rifiuta all'avvio una secret / service role key inserita per errore in
   `VITE_SUPABASE_PUBLISHABLE_KEY` e mostra un avviso critico.
6. Se una chiave viene esposta: rigenerarla subito nel dashboard (Supabase / TMDB). Rimuoverla dal codice non basta,
   perché la cronologia git resta pubblica.

## Dipendenze

- `npm audit --omit=dev`: 0 vulnerabilità nelle dipendenze di runtime (2026-11-27).
- `npm audit` completo: 0 vulnerabilità, dopo un override di `glob` a `^14.0.2` per `workbox-build` (usato solo in build).
  Verificato che il service worker generato sia identico (stesso elenco di precache) e che i test PWA passino.

## Checklist Supabase (dashboard)

- [ ] Authentication → disabilitare "Allow new users to sign up".
- [ ] Authentication → URL configuration: Site URL e Redirect URLs dell'app (magic link).
- [ ] Database → verificare con l'advisor di sicurezza che nessuna tabella `public` sia senza RLS.
- [ ] Assegnare `role = 'admin'` al proprio profilo via SQL editor.
- [ ] Storage → bucket `subtitles` privato.
