## Context

The site already uses a shared masthead, Google admin authorization, Supabase Postgres and a private portrait bucket. Gallery extends those patterns without linking albums to the chapter event schedule.

## Decisions

| ID | Decision | Rejected alternative |
| --- | --- | --- |
| D1 | Use independent albums and photos with a restrictive foreign key to stop populated-album deletion, including concurrent requests. | Link albums to events or cascade deletion. |
| D2 | Keep photos in a separate private bucket and serve only referenced files through the gallery. | Public object URLs that could remain reachable after removal. |
| D3 | Keep album creation and photo publication separate; display only populated albums publicly. | Add album drafts or a publication workflow. |
| D4 | Use a dark photographic contact sheet, GDGOC LASU gallery-only navigation, and an in-place viewer. Albums become filters; existing album URLs and original image links remain. | Show album covers first or copy reference images and branding. |

## Backend

Use the existing server-only Supabase client and shared `requireAdmin()` allowlist check. Call it before parsing upload bytes or making any elevated mutation. Records are chapter-owned; there is no per-admin ownership. Keep Google sign-in, its cookies and the existing admin actions unchanged.

| Method and path | Guard and input | Responses |
| --- | --- | --- |
| `GET /gallery` | Public. | `200` HTML showing albums, empty state, or retryable error. No JSON. |
| `GET /gallery/:id` | Public. Validate UUID and check whether the album has photos before streaming. | `200` HTML with album or retryable error; `404` for malformed, missing or empty albums. No JSON. |
| `GET /gallery/photos/:id` | Public. Validate UUID and resolve its current record before fetching the private object. | `200` image bytes with verified JPEG/PNG/WebP content type, `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`; `404` for malformed ID, removed photo or missing file; generic `503` for upstream failure. No JSON. |

Admin mutations are Next.js Server Actions, not a new REST API. They return `{ ok: true }` or `{ ok: false, code: 'unauthenticated' | 'forbidden' | 'invalid' | 'not_found' | 'not_empty' | 'unavailable', fieldErrors?: Record<string, string> }`. Existing action contracts are unchanged. Do not log uploaded filenames, account data, keys or raw upstream errors.

| Action | Input and failure behavior |
| --- | --- |
| Create album | `title`: trim and require 1–120 characters. Return `invalid` with `fieldErrors.title` for bad input. |
| Publish photo | `albumId`: UUID of existing album; `altText`: trimmed 1–160 characters; `photo`: one JPEG, PNG or WebP up to 2 MiB. Reject duplicate fields, unsupported MIME types and mismatched file signatures. Return `invalid` with field errors or `not_found` if the album disappeared. |
| Remove photo | `id`: photo UUID only. Confirmation in the admin UI; return `not_found` if it has already been removed. |
| Delete album | `id`: album UUID only. Confirmation in the admin UI. Return `not_empty` on the specific gallery foreign-key conflict or `not_found` if absent. Never cascade. |

Use a generated storage key. If upload succeeds but the row insert fails with a foreign key rejection (`23503`), clean up the new object; other insert errors leave objects private for reconciliation rather than assuming rollback. On removal, delete the row first, then clean up the private object. Failed cleanup cannot expose the orphan through the public route. Reconcile manually during a quiet maintenance window: pause admin gallery writes, list `gallery-photos` objects not referenced by `gallery_photos.storage_key`, recheck candidates immediately before deleting through the Storage API, and never delete Storage metadata directly in SQL. Existing upload and action body limits remain unchanged. The admin UI reminds organizers to upload only approved photos and remove unwanted location metadata before publishing; the site does not re-encode files.

## Data

Add `supabase/migrations/20260831000002_verify_gallery_bucket.sql` after the already-applied gallery migration. It rejects an existing gallery bucket if privacy, size, or allowed MIME settings do not match the contract. It does not overwrite bucket settings or touch objects. Apply both migrations before deploying the gallery. On conflict, stop deployment and reconcile the bucket before retrying.

Add `supabase/migrations/20260831000001_chapter_gallery.sql`, without editing existing migrations. Use additive DDL with the existing privilege pattern and verify with real local Supabase.

| Object | Columns and constraints | Indexes |
| --- | --- | --- |
| `gallery_albums` | `id uuid` primary key, `title text not null` with trimmed length 1–120, `created_at timestamptz not null default now()` | Primary key; `(created_at DESC, id DESC)` |
| `gallery_photos` | `id uuid` primary key, `album_id uuid not null` referencing `gallery_albums.id ON DELETE RESTRICT`, `storage_key text not null unique`, `alt_text text not null` with trimmed length 1–160, `created_at timestamptz not null default now()` | Primary key, unique storage key; `(album_id, created_at DESC, id DESC)` |
| `gallery-photos` bucket | Private, 2 MiB file limit, JPEG/PNG/WebP MIME types | No new storage indexes |

Generate UUIDs on insert. Enable RLS on both tables and revoke direct access from `anon` and `authenticated`. A narrowly scoped restrictive storage policy denies access to `gallery-photos` for those roles without changing other buckets. Only the server accesses the bucket. No existing table or enum changes; no automatic seed data.

## Frontend

- Public `/gallery` displays all photos with albums in newest-first order and photos newest first within each album. Album controls filter the index; `/gallery/:id` opens that album’s index and links back to the full gallery. Use request-time reads and expose only album ID/title, photo ID and alt text. Preserve loading, empty, retry and broken-media states.
- Keep the Gallery link in the shared desktop and mobile masthead. The Gallery itself uses a compact, dark header with links back to the main site and full index. Use keyboard-accessible thumbnails; the viewer retains a direct link to the original image, and it restores focus and scroll position on close.
- In `/admin`, Gallery provides an album form, an album selector for one photo upload, and album/photo lists with named delete confirmations. Display upload pending, validation, empty, unavailable and not-empty states. Successful writes refresh Gallery and the relevant album and admin views. Do not add album editing, reordering or bulk upload to this version.

## Order of Work

1. Apply the additive migration to confirmed local Supabase only, then verify role isolation and the restrictive foreign key with tests.
2. Implement validation, actions and private media delivery; verify server behavior before wiring the UI.
3. Add admin and public UI, then run local end-to-end checks and get fresh-context review. Staging setup, deployment and any publishing of chapter photos are separate steps.

## Acceptance Checks

- AC1: Admin creates an album and publishes a described photo. Visitor finds it in public navigation, opens the album and can view the photo in a larger size.
- AC2: Invalid upload, direct unauthenticated write and non-admin write are denied. The raw private object cannot be reached through the public Supabase API.
- AC3: Populated-album removal is blocked. Removing a photo makes its previous media URL return 404. Deleting an empty album succeeds and deleting an event has no gallery effect.
- AC4: Desktop and phone states distinguish empty, pending, error and successful results and are operable by keyboard.
- AC5: The dark contact sheet shows every photo by default, with functional album filters, an animated thumbnail-to-viewer transition, a desktop ruler, and swipe on mobile. Escape returns to the initiating thumbnail; reduced motion suppresses the transition.

## Direction contract

- **THESIS:** A photographic contact sheet that opens into a single print, based on the user-supplied Black Dial reference. No uniform album-cover cards.
- **OWN-WORLD:** Near-black canvas, warm-white type, quiet album labels and own chapter footage and identity. Keep the light masthead elsewhere unchanged.
- **STORY:** See every photo, filter by an album, open a thumbnail and move through its album without leaving the index.
- **FIRST VIEWPORT:** Slim frame around a centered contact sheet, small chapter mark above, album controls and honest count below. Photos keep the same reading order at phone size.
- **FORM:** seed: none (pinned). User approved “Every photo, like The Black Dial. Album names filter the grid, and tapping a thumbnail opens the viewer.”
- **FINISH:** “unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance”.

**Motion:** A capped set of thumbnails settles into the contact sheet on first paint. Selecting a photo maps its thumbnail bounds to the larger print so both views feel connected; returning reverses that motion when the same source photo is still selected. The desktop ruler and mobile swipe give fast feedback for stepping through an album. Reduced motion shows final states immediately. No new packages, schema changes, backend response changes, or staging deployment.
