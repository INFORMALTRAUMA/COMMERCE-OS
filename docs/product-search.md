# Product Search

Storefront product search owned by `features/search`, behind a replaceable `ProductSearchProvider`.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Search service | `searchProducts` / `suggestProducts` |
| Search API | `GET /api/search`, `GET /api/search/suggest` |
| Instant search | Header dialog / mobile sheet + debounced suggest |
| Suggestions | Ranked product suggestions from provider |
| Typo tolerance | Postgres Levenshtein scoring (`typoMaxDistance`) |
| Search history | localStorage (`commerce-os-search-history-v1`) |
| Empty results | `SearchEmptyState` + empty suggest UX |
| Mobile search | Full-height sheet + `/search` panel |
| Search optimisation | Document cache TTL, debounce, suggest limit, RSC results |
| Meilisearch-ready | `ProductSearchProvider` + stub + flag/env |
| Replaceable | `resolveSearchProvider()` — UI never binds to Postgres |

## Architecture

```
UI (StorefrontSearch / /search)
  → search.service (validation + logging)
    → resolveSearchProvider()
      → postgresSearchProvider   (default)
      → meilisearchSearchProvider (flag + MEILI_* when ready)
```

**Do not** query Prisma for search from Storefront components. Call the Search service / API only.

Catalog remains the system of record for products. The Postgres provider reads ACTIVE products into `SearchDocument`s. Meilisearch will index the same document shape later.

## Provider swap (Meilisearch)

1. Set `MEILI_HOST`, `MEILI_API_KEY`, `MEILI_INDEX_PRODUCTS` in env
2. Set `featureFlags.meilisearch = true`
3. Implement client calls inside `features/search/providers/meilisearch.provider.ts`
4. Keep `ProductSearchProvider` method signatures unchanged
5. Add indexing jobs (Inngest) when that module lands — out of scope here

Until then, the flag falls back to Postgres if env is incomplete.

## Routes

| Path | Purpose |
|------|---------|
| `/search` | Search landing + instant panel |
| `/search?q=` | Ranked results page |
| `GET /api/search` | Full search (`q`, `page`, `pageSize`, filters) |
| `GET /api/search/suggest` | Instant suggestions (`q`, `limit`) |

Public via `proxy.ts` (`/search(.*)`, `/api/search(.*)`).

## Scoring (Postgres)

Priority order (simplified): exact name → SKU → prefix → contains → tokens → fuzzy (Levenshtein) → description.

Fuzzy distance scales with token length (short tokens disallow typos).

## Performance notes

- Suggest debounce: `searchConfig.debounceMs` (280ms)
- In-memory document cache per store: `documentCacheTtlMs` (30s)
- Suggest/result limits capped in config
- Results page is a Server Component; instant UI is a client island
- Abort in-flight suggest requests on query change

## Out of scope

- Meilisearch client + index sync jobs
- Synonyms / stop-words admin UI
- Faceted search beyond optional category/price on the Search API
- Server-persisted search analytics
