# Local admin development

The admin site uses Supabase Auth, Postgres and Storage. Start a local Docker engine and use the Supabase CLI from the repository root. Do not link this workspace to a hosted project for local testing.

```sh
npx supabase start
npm run dev
```

`supabase start` applies migrations to the local database on first startup. For a running local stack with a newly added migration, use `npx supabase migration up --local`. Never run a reset against a shared environment. The CLI output contains local keys; keep it private and do not paste it into issues, logs or chat.

Configure the Next.js server using `.env.local` or your private environment:

| Variable | Value |
| --- | --- |
| `SUPABASE_URL` | Local Supabase API origin, `http://127.0.0.1:54321` |
| `SUPABASE_PUBLISHABLE_KEY` | Local public API key used for the auth client |
| `SUPABASE_SECRET_KEY` | Local privileged API key for the server data layer only |
| `SITE_ORIGIN` | Trusted site origin, `http://localhost:3000` for local development |
| `ADMIN_GOOGLE_EMAILS` | Comma-separated list of approved Google account emails; blank denies all |
| `GOOGLE_DRIVE_API_KEY` | Optional. Server-only Google API key, restricted to the Google Drive API. Without it, photo imports read Drive's public folder page, which Google could change |
| `NEXT_PUBLIC_API_BASE_URL` | Chapter API origin, `https://gdgoc-lasu-backend.vercel.app`. Supplies team, events and blog. Read at build time |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google web client ID for blog authors. Must match the one the API verifies. Read at build time |
| `GOOGLE_SHEETS_WEB_APP_URL` | Server-only. Google Apps Script URL that receives bootcamp registrations |
| `CRON_SECRET` | Server-only. A long random value. Vercel sends it with the daily events sync; without it the daily sync is refused and only the button at `/admin` works |
| `SITE_REVALIDATE_SECRET` | Server-only. Shared with the API, which calls `/api/revalidate` after an admin change. Without it, changes appear within about five minutes |

## Chapter API

The gallery's older albums (`app/data/drive-albums.json`) load from the chapter's shared Google Drive folders, so they work without Supabase. Those folders must stay shared as "Anyone with the link". After an event, use **Add event photos** in `/admin`: type the event name, then paste a Drive folder link or choose photos. New albums show first. Photos added under an older album's name join that album.

Uploaded gallery photos, the code of conduct and `/admin` use Supabase. Team, events and blog come from the chapter API and are managed in its [separate admin app](https://gdgoc-lasu-admin.vercel.app). If the API can't be read, `/teams` shows the built-in rosters, and events and blog show a retry message.

Before deploying to a new address, add its origin to the API's `CORS_ORIGINS` and to the Google client's authorized JavaScript origins. Team profiles and blog posts are sent from the browser, so they fail without this.

## Exercise Google sign-in locally

1. Use a dedicated development OAuth client in Google Cloud. Register `http://127.0.0.1:54321/auth/v1/callback` as its authorized redirect URI. If your admins use accounts outside the Google Workspace organization, set Audience to External and add test users while the app is in Testing.
2. Supply `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` and `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET` privately to the Supabase CLI. Set `auth.external.google.enabled` to `true` in your local copy of `supabase/config.toml`, then restart local Supabase. Do not commit your local enablement or credentials.
3. Open `/admin` on the configured site origin. Test sign-in with an approved and an unapproved development account. To check revocation, update the private allowlist, restart Next.js, and attempt a write with the original session. Never use production credentials for this test.

## Check content permissions

Run the SQL checks against the local database container only:

```sh
docker exec -i supabase_db_gdgoc-site-revamp \
  psql -U postgres -d postgres -v ON_ERROR_STOP=1 < supabase/tests/content_access.test.sql
```

The test rolls back its temporary fixture. Do not share API keys or logs containing sign-in URLs.

Run the unit tests, which need no local services:

```sh
node --test scripts/{admin-access,chapter-content,special-days,past-events,gdg-events,import-members,content-input,drive-photos,gallery-input,gallery-motion}.test.mjs
```

The `scripts/*-local.test.mjs` suites need local Supabase and refuse non-loopback URLs. The `team_members`, `events` and `articles` tables remain in the migrations but the site no longer reads them.

## Google sync

All synced content lives in the `synced_content` table, one row per kind. Until its migration is applied, the site uses the lists built into the code.

**Events and the member count** are copied from the chapter's public GDG page every day at 05:00 UTC (6 am in Lagos) by the schedule in `vercel.json`, or straight away with "Sync now" at `/admin`. The sync reads the page's event links, then the schema.org summary on each event page. It keeps to that site's `robots.txt`: it waits two seconds between requests and never calls `/api/`. The page lists upcoming events and only the last few finished ones, so earlier events are in `app/data/past-events.ts`. An event the chapter already wrote up in its own admin app, on the same day with a similar title, is not shown twice.

**Member names** can't be copied automatically, because Google only shows the member list to signed-in organisers. Download the list from the Members page of the GDG dashboard and upload it under "Google sync" at `/admin`. The browser turns each member with at least one event into a short name ("Ada L.") and a count, and only those are sent. Entries that don't look like a name are skipped, and so are accounts with more than 500 registrations. Keep a list of the emails of people who asked not to be shown and paste it with every upload, because each upload replaces all the names.

To update the built-in names instead, run the command below. Keep both files outside this repository, since they hold personal details.

```bash
node scripts/import-members.mjs ~/Downloads/members.csv ~/Documents/leave-out.txt
```
