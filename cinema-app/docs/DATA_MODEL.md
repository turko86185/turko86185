# Modello dati (progetto per la Fase 3)

Questo documento è il **progetto** dello schema. Le migrazioni SQL definitive verranno scritte in
`supabase/migrations/` nella Fase 3 e verificate su PostgreSQL locale; in caso di differenze, fanno fede le migrazioni
e questo documento verrà aggiornato.

Target: PostgreSQL 15+ (Supabase). Funzionalità usate: `NULLS NOT DISTINCT` (PG15+), viste `security_invoker` (PG15+).

## Diagramma

```mermaid
erDiagram
  movies ||--o{ video_sources : "ha"
  movies ||--o{ movie_genres : ""
  genres ||--o{ movie_genres : ""
  video_sources ||--o{ subtitles : "ha"
  profiles ||--o{ favorites : ""
  profiles ||--o{ watch_history : ""
  movies ||--o{ favorites : ""
  movies ||--o{ watch_history : ""
  video_sources |o--o{ watch_history : "ultima sorgente"
```

`movies` contiene **titoli** sia film sia serie TV (colonna `media_type`), per mantenere il nome richiesto e un unico
punto di riferimento per preferiti e cronologia.

## Tipi enumerati

| Tipo | Valori |
|---|---|
| `media_type` | `movie`, `tv` |
| `video_kind` | `mp4`, `hls` |
| `source_status` | `pending`, `available`, `unavailable`, `disabled` |
| `app_role` | `user`, `admin` |

## Tabelle

### `movies` — catalogo locale (metadati importati da TMDB)

| Colonna | Tipo | Note |
|---|---|---|
| `id` | `uuid` PK | `gen_random_uuid()` |
| `tmdb_id` | `integer` not null | |
| `media_type` | `media_type` not null | unique (`tmdb_id`, `media_type`) |
| `title` | `text` not null | titolo localizzato (it-IT) |
| `original_title` | `text` | |
| `overview` | `text` | trama localizzata |
| `overview_language` | `text` | `it` / `en` (fallback) |
| `tagline` | `text` | |
| `poster_path`, `backdrop_path` | `text` | percorsi TMDB, non URL completi |
| `release_date` | `date` | per le serie: `first_air_date` |
| `runtime_minutes` | `integer` | |
| `number_of_seasons` | `integer` | solo serie |
| `vote_average` | `numeric(3,1)` | |
| `original_language` | `text` | |
| `last_synced_at` | `timestamptz` not null | |
| `created_at`, `updated_at` | `timestamptz` | trigger `updated_at` |

### `genres`

| Colonna | Tipo | Note |
|---|---|---|
| `id` | `integer` PK | ID genere TMDB (le liste film e TV condividono alcuni ID) |
| `name` | `text` not null | nome in italiano |
| `for_movies`, `for_tv` | `boolean` not null default false | a quale lista TMDB appartiene |

### `movie_genres`

PK (`movie_id`, `genre_id`); FK `movies(id)` on delete cascade, FK `genres(id)` on delete cascade.
Indice su `genre_id`.

### `video_sources` — sorgenti autorizzate

| Colonna | Tipo | Note |
|---|---|---|
| `id` | `uuid` PK | |
| `movie_id` | `uuid` FK → `movies` on delete cascade | |
| `season_number`, `episode_number` | `integer` null | obbligatori se il titolo è `tv`, nulli se `movie` (trigger di validazione) |
| `kind` | `video_kind` not null | |
| `url` | `text` not null | check: inizia con `https://` |
| `label` | `text` | es. "1080p", "Versione originale" |
| `audio_language` | `text` | codice ISO 639-1 |
| `priority` | `smallint` not null default 100 | ordine di tentativo nel player |
| `license_note` | `text` not null | provenienza/autorizzazione, check lunghezza > 0 |
| `status` | `source_status` not null default `pending` | |
| `last_checked_at` | `timestamptz` | |
| `last_check_http_status` | `integer` | |
| `last_error` | `text` | |
| `created_by` | `uuid` FK → `auth.users` | |
| `created_at`, `updated_at` | `timestamptz` | |

Indice su (`movie_id`, `status`).

### `subtitles`

| Colonna | Tipo | Note |
|---|---|---|
| `id` | `uuid` PK | |
| `video_source_id` | `uuid` FK → `video_sources` on delete cascade | |
| `language` | `text` not null | BCP 47 (`it`, `en`, …) |
| `label` | `text` not null | testo mostrato nel menu |
| `storage_path` | `text` null | percorso nel bucket `subtitles` |
| `url` | `text` null | URL esterno HTTPS |
| `is_default` | `boolean` not null default false | al più uno per sorgente (indice unico parziale) |
| `created_at` | `timestamptz` | |

Check: esattamente uno tra `storage_path` e `url` valorizzato. Formato unico: WebVTT.

### `profiles`

| Colonna | Tipo | Note |
|---|---|---|
| `id` | `uuid` PK, FK → `auth.users` on delete cascade | |
| `display_name` | `text` | |
| `avatar_url` | `text` | |
| `preferred_language` | `text` not null default `it-IT` | |
| `role` | `app_role` not null default `user` | **non modificabile dall'utente** |
| `created_at`, `updated_at` | `timestamptz` | |

Creata automaticamente dal trigger `on_auth_user_created` (funzione `security definer`, `search_path` vuoto).

### `favorites`

PK (`user_id`, `movie_id`); `user_id` FK → `profiles` on delete cascade; `movie_id` FK → `movies` on delete cascade;
`created_at`.

### `watch_history`

| Colonna | Tipo | Note |
|---|---|---|
| `id` | `uuid` PK | |
| `user_id` | `uuid` FK → `profiles` on delete cascade | default `auth.uid()` |
| `movie_id` | `uuid` FK → `movies` on delete cascade | |
| `season_number`, `episode_number` | `integer` null | |
| `video_source_id` | `uuid` FK → `video_sources` on delete set null | |
| `position_seconds` | `numeric` not null, check ≥ 0 | |
| `duration_seconds` | `numeric` null, check > 0 | |
| `completed` | `boolean` not null default false | |
| `updated_at` | `timestamptz` not null | |

Unique (`user_id`, `movie_id`, `season_number`, `episode_number`) **NULLS NOT DISTINCT** → consente `upsert`.
Indice su (`user_id`, `updated_at desc`) per "Continua a guardare".

## Viste

| Vista | Definizione | Note |
|---|---|---|
| `playable_movies` | titoli di `movies` con almeno una `video_sources.status = 'available'` | `security_invoker = true`, così rispetta le RLS del chiamante |

## Funzioni di supporto

| Funzione | Scopo |
|---|---|
| `public.is_admin()` | `security definer`, `stable`, `search_path = ''`: restituisce `true` se `profiles.role = 'admin'` per `auth.uid()`. Usata nelle policy |
| `public.handle_new_user()` | trigger su `auth.users` → insert in `profiles` |
| `public.set_updated_at()` | trigger generico per `updated_at` |

## Matrice RLS

Legenda: **anon** = non autenticato · **utente** = autenticato · **admin** = `is_admin()`.
RLS attiva su tutte le tabelle; `anon` non ha alcun accesso (piattaforma privata).

| Tabella | anon | utente | admin |
|---|---|---|---|
| `movies` | — | SELECT | ALL |
| `genres` | — | SELECT | ALL |
| `movie_genres` | — | SELECT | ALL |
| `video_sources` | — | SELECT solo `status = 'available'` | ALL |
| `subtitles` | — | SELECT solo se la sorgente collegata è `available` | ALL |
| `profiles` | — | SELECT/UPDATE solo la propria riga; UPDATE limitato a `display_name`, `avatar_url`, `preferred_language` (privilegi di colonna) | SELECT tutte |
| `favorites` | — | SELECT/INSERT/DELETE solo righe con `user_id = auth.uid()` | come utente (nessun accesso ai dati altrui) |
| `watch_history` | — | SELECT/INSERT/UPDATE/DELETE solo righe proprie | come utente |

Scelta deliberata: l'admin **non** legge preferiti e cronologia degli altri utenti (dati personali).

Storage, bucket `subtitles` (privato): lettura per `authenticated`, scrittura/cancellazione solo admin
(policy su `storage.objects`).

## Test RLS previsti (Fase 3)

Per ogni tabella, script SQL che impersonano `anon`, utente A, utente B e admin (`set role` + `request.jwt.claims`)
e verificano: accesso negato ad anon; utente A non vede/modifica righe di B; utente non vede sorgenti non `available`;
utente non può cambiare il proprio `role`; utente non può scrivere nel catalogo.
