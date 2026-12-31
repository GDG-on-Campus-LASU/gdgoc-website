# Design

## Context

This is a single Next.js App Router application, with no separate backend or existing database. `app/teams/roster.ts` holds development samples; `app/page.tsx` embeds event examples and a past-event feature. The public masthead currently sends Events to a homepage anchor and labels Blog as coming soon.

## Goals / Non-Goals

- Keep admin writes behind one server-side authorization check and preserve anonymous public pages.
- Save real chapter content centrally without requiring a separate API deployment.
- No newsletter, in-site registration, student login, draft workflow, rich text editor, event or blog editing, or general-purpose media library.

## Decisions

| ID | Decision | Rejected alternative |
| --- | --- | --- |
| D1 | Supabase Auth with Google only; verified account email must match an exact normalized entry in a private deployment environment variable. | Shared password or dashboard-managed roles. |
| D2 | Use App Router Server Actions for form writes, backed by a server-only data access layer, and route handlers only where an HTTP URL is needed. | A separate REST service or browser access to database writes. |
| D3 | Keep the portrait bucket private. Serve a portrait by member ID only while it is referenced by that member. | Public media bucket, which can expose files after the corresponding roster entry is removed. |
| D4 | Use request-time list and detail reads for the initial release. Split events on their stored start, using one clock value per render. Check article existence before streaming so deleted links return HTTP 404. | Cached lists that can retain deleted content or list past events as upcoming until revalidation, or a streamed not-found page with HTTP 200. |
| D5 | Keep existing public visual language and team cards. Make admin forms restrained and task-focused. Render blog bodies as plain text with paragraph breaks, never HTML. | A separate visual system or rich text editor. |

## Backend

### Authorization and dependencies

- Add `@supabase/supabase-js` for Auth, Postgres and Storage and `@supabase/ssr` for server-side OAuth PKCE and session cookies. Do not add a UI, validation, or test framework dependency.
- Google is the only configured auth provider. Disable password/email sign-in, anonymous sign-ins and other providers. Use server-verified Supabase `getUser()` for identity, not locally read session claims. `requireAdmin()` verifies a Google-based account with a confirmed email and compares the exact trimmed, case-normalized address to `ADMIN_GOOGLE_EMAILS`. An empty allowlist denies access. Do not use a domain match or user-editable metadata. Check admission on protected reads and inside every write action, before any elevated mutation or upload. Revocation takes effect when updated private configuration is deployed, even for an existing session.
- Configure the OAuth callback from a trusted configured site origin, never arbitrary request headers or a `next` parameter. The callback exchanges the PKCE code, verifies approval, clears denied sessions and redirects only to fixed local routes. Follow the installed Next.js authentication guide for session refresh and cookie handling. Session cookies and server secrets never enter JS props, action results or application logs. Do not log callback query strings, account emails or raw upstream errors.
- The publishable Supabase key is used for Auth; the Supabase secret key is confined to a server-only client without user-session state. Revoke direct content table privileges from `anon` and `authenticated`, enable RLS without client policies, and give no direct access to storage objects. Public server reads expose only selected publication fields and never the raw credential or storage key. Use parameterized Supabase filters. Configure server values for Supabase URL and keys, trusted site origin and the allowlist; document names only.

### HTTP and form contracts

| Method and path | Guards and request | Responses |
| --- | --- | --- |
| `GET /auth/callback` | Supabase PKCE exchange of `code`, then verified Google identity and allowlist; reject absent/invalid/replayed code. | `303 /admin` on approval; `303 /admin?notice=denied` for a verified but unapproved account; `303 /admin?notice=signin-failed` for other sign-in failures; `503` with generic text if the trusted site origin is not configured. No JSON. |
| `GET /teams/portrait/:id` | Public, UUID only; lookup the current roster row and its portrait key before retrieving the private object. | `200` with image bytes, fixed verified MIME type, `X-Content-Type-Options: nosniff` and `Cache-Control: no-store`; `404` when ID, row or file is missing; generic `503` if the service is unavailable. No JSON. |
| `GET /admin` | Server-verified identity and allowlist before reading admin lists. | `200` HTML sign-in page or authenticated dashboard; failed sign-in and denied states use generic messages without private account details. |
| `GET /`, `GET /events`, `GET /teams`, `GET /blog`, `GET /blog/:id` | Public; article ID must be a UUID. Read only public fields. | `200` HTML including distinct empty and retryable error states where appropriate; `404` only for malformed/missing article IDs. No public JSON API. |

Server Actions use Next.js form transport, not a published REST API. Sign-in redirects to the Supabase-generated Google OAuth URL on success; sign-out clears the local session and returns to `/admin`. Sign-in failures redirect to `/admin?notice=signin-failed`, where the dashboard displays a generic message without provider details. Sign-out clears local session cookies even if upstream revocation returns an error. Content actions return exactly `{ ok: true }` or `{ ok: false, code: 'unauthenticated' | 'forbidden' | 'invalid' | 'not_found' | 'unavailable', fieldErrors?: Record<string, string> }`. Do not use transport status as the business outcome. Writes require verified admin access; there is no per-record ownership because chapter content is shared between approved admins. A delete action accepts a UUID only, with confirmation in the UI; missing records return `not_found` rather than creating a record or deleting a different row.

| Action | Accepted fields |
| --- | --- |
| Add or update member | Update requires `id`. `name` and `role` trimmed, 1–120 characters each; `academicYear` blank for Current or `YYYY/YYYY` with consecutive years for Past. Optional `x`, `instagram`, `linkedin`, `github`: parsed HTTPS URLs with no embedded credentials, up to 2,048 characters. Update preserves the existing portrait by default; explicit remove or replace are mutually exclusive. |
| Add event | `title` (1–160 characters), valid `startsAt` (local minute in `Africa/Lagos`; reject invalid calendar dates and convert to UTC), optional `description` (up to 2,000 characters), optional `registrationUrl` (same HTTPS rules as social links). |
| Publish article | `title` (1–160 characters), `authorName` (1–120), `body` (1–30,000 plain-text characters). Server assigns publication time. |
| Remove member, event, or article | `id` for the selected record, validated as a UUID. Separate actions per entity. |

Accept at most one portrait per request, up to 2 MiB, in JPEG, PNG or WebP. Reject unsupported declared MIME types and mismatched file signatures. Set a Server Action request body limit just above the supported image size for multipart overhead. Store under a generated key, not the user filename. Download through the member route instead of redirecting to a signed URL. After a successful replacement or removal, clean up the old file; if the database write fails after upload, remove the newly uploaded object. If cleanup fails, keep the record outcome truthful, emit a sanitized diagnostic and document private-bucket reconciliation. A missing image must fall back to initials in the card.

## Data

Create additive migration `supabase/migrations/20260831000000_admin_content.sql`. No existing tables or enums are changed. Use UTC `timestamptz`; IDs are generated UUID primary keys. Add SQL length, nullability and applicable shape constraints matching action validation; derive roster membership from the nullable academic-year start instead of storing a separate role enum.

| Table | Columns | Indexes |
| --- | --- | --- |
| `team_members` | `id uuid`, `name text`, `role text`, nullable `academic_year_start smallint` (1000–9998), nullable `portrait_key text`, nullable `x_url text`, `instagram_url text`, `linkedin_url text`, `github_url text`, `created_at timestamptz` | Primary key; `(academic_year_start DESC NULLS FIRST, created_at, id)` |
| `chapter_events` | `id uuid`, `title text`, `starts_at timestamptz`, nullable `description text`, nullable `registration_url text` | Primary key; `(starts_at, id)` |
| `student_articles` | `id uuid`, `title text`, `author_name text`, `body text`, `published_at timestamptz` (default `now()`) | Primary key; `(published_at DESC, id DESC)` |

Create a private `team-portraits` bucket with the accepted MIME types and 2 MiB limit. Deletes remove the selected database row; do not cascade between content types. Keep deployment backups separate from public visibility. No sample rosters or unverified event dates are migrated; approved historical event details can be entered in `/admin` before launch. No personal admin data is stored in content tables.

## Frontend

| Surface | Data and states |
| --- | --- |
| `/admin` | Sign-in, denied and failed sign-in states; authenticated sections for Teams, Events and Blog. Use labeled fields, visible pending feedback, per-field errors and a form-level result. Keep other entered fields on recoverable errors. Confirm destructive actions with the record name and a cancel path; refresh admin list only on success. Show empty and retryable data-error states separately. |
| `/` and `/events` | Reuse one event view model: `id`, `title`, `startsAt`, `description`, `registrationUrl`. Render Lagos dates; upcoming `startsAt >= now`, past `startsAt < now`, stable ordering for equal starts by ID. Homepage shows up to three upcoming events and links to both `/events` and the official calendar. `/events` shows all listings separated by time, with registration links on upcoming listings when supplied. Reuse the existing feature layout for an evergreen chapter feature, not a hardcoded past-event promotion. |
| `/teams` | Keep the existing responsive tabs. Use the supplied speaker-card reference for full-width square portrait plates, pastel backgrounds and white name and role blocks. The selected roster panel extends its tab color over the content area, with the dark canvas around the directory. Keep social links and the initials fallback. Map `TeamMember` to `id`, `name`, `role`, nullable `academicYearStart`, optional internal portrait URL and optional social URLs. Group Past by descending academic year; Current has no year heading. Do not ship development sample members. |
| `/blog`, `/blog/:id` | Index uses `id`, `title`, `authorName`, `publishedAt`; detail adds `body`. Render body as escaped plain text. Use a reading-width layout, visible byline and a link back to the index. Display empty index, retryable failure, and not-found distinctly. |

Keep the shared public masthead and responsive mobile menu. Admin has its own signed-in chrome and sign-out control. Represent pending server renders with labeled loading states without hiding usable navigation. Reuse the typography and palette from `DESIGN.md`; ensure keyboard access, focus visibility, and readable controls at phone width. Update `PRODUCT.md`, `DESIGN.md` and the landing surface brief to match the shipped behavior, not during spec approval.

## Risks / Trade-offs

- Server-only Supabase secret bypasses RLS: keep it in the server data layer, deny direct end-user privileges and test access without the dashboard, including attempts through the Supabase public API.
- Storage and database writes are separate: the private bucket and row-scoped delivery prevent orphaned files from remaining public. Keep cleanup failures observable without logging names, keys or other private data.
- Request-time reads trade caching for correctness: keep projections narrow and use indexed ordering; do not reintroduce a time-stale homepage cache.

## Migration Plan and Order of Work

1. Set up local Supabase and apply the additive migration there, with no production credentials. Validate public-client denial and privileged data paths.
2. Implement and test server access and persistence, including auth and uploads, before the UI that consumes them.
3. Ship public and admin UI together only after local integration and fresh-context review. Deployment and production migrations require separate approval. Prepare the hosted schema and auth configuration before releasing the app; rollback the app independently and leave the additive data intact.
4. Archive the completed baseline landing and teams changes before archiving this dependent delta. Do not archive prior work as part of this planning step.

## Acceptance Checks

- AC1: Approved Google account signs in and signs out. No session, unapproved Google account, or revoked account cannot mutate data or files. Direct public Supabase requests cannot bypass this check.
- AC2: Add, edit and remove members; group past teams newest-first. Optional portraits work and inaccessible or missing files fall back to initials. Reject invalid year, unsafe links and unsupported or oversized uploads without changing records.
- AC3: Add an event with or without an external registration link and delete it after confirmation. Verify ordering and the exact time boundary in Lagos, and that neither past nor deleted events appear on the homepage event preview.
- AC4: Publish a full article with a byline; untrusted markup displays as text. After deletion it disappears from `/blog` and the former URL returns 404.
- AC5: On desktop and mobile, navigation works without login, admin writes expose pending and actionable error states, and empty states, missing content and unavailable data remain distinct.
