# Media Management

End-to-end media module owned by `features/media`.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Image upload | Multipart API + server actions + drag/drop UI |
| Drag and drop | `MediaUploader` drop zone |
| Preview | Local object URLs while uploading |
| Multiple images | Batch upload (products); single for categories |
| Ordering | Sibling reorder API + controls |
| Delete / replace | Soft metadata delete + object storage cleanup / replace |
| Optimisation | Sharp → WebP |
| Responsive variants | THUMBNAIL / SMALL / MEDIUM / LARGE / ORIGINAL |
| Object storage | Local + S3-compatible (AWS / Supabase) |
| Validation | MIME + max size (Zod + runtime checks) |
| Loading / errors | Spinners, toasts, AppError mapping |
| DB metadata only | `MediaAsset` + `MediaVariant` rows; binaries in storage |
| Product support | `ProductImage` links to `MediaAsset` |
| Tests | Vitest validation + permissions |
| Docs | This file |

## Domain model

- `MediaAsset` — store-scoped metadata (entity PRODUCT / CATEGORY / STORE)
- `MediaVariant` — storage keys + URLs for each responsive size
- `ProductImage` — catalog join denormalising display URL for list/query speed

## Storage

Configured via:

```
STORAGE_PROVIDER=local|supabase|s3
STORAGE_BUCKET=
STORAGE_PUBLIC_URL=
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=
```

Local provider writes to `public/uploads/` (gitignored). Remote uses S3 API.

## Processing

`config/media.config.ts` controls limits and widths:

- Max upload 5MB
- Allowed: JPEG, PNG, WebP, GIF
- Output: WebP
- Variants: 150 / 320 / 640 / 1280 (+ original max edge 2400)

## API

| Method | Path |
|--------|------|
| `GET` | `/api/media` |
| `POST` | `/api/media` |
| `POST` | `/api/media/reorder` |
| `PATCH` | `/api/media/:assetId` |
| `DELETE` | `/api/media/:assetId` |
| `POST` | `/api/media/:assetId` (replace) |

## Admin UX

- Product edit → MediaUploader (multi)
- Category edit → MediaUploader (single)

## Boundaries

- Media owns upload/processing/storage integration
- Catalog owns product/category business rules and consumes Media
- Pages stay thin

## Apply schema

```bash
npm run db:migrate
# or
npm run db:push
```

## Out of scope

- Full media library browser / CMS gallery
- Video / PDF assets
- CDN invalidation hooks
