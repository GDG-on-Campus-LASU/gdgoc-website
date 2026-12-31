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
| `GOOGLE_DRIVE_API_KEY` | Optional. Server-only Google API key, restricted to the Google Drive API, for importing gallery photos from link-shared folders |

## Exercise Google sign-in locally

1. Use a dedicated development OAuth client in Google Cloud. Register `http://127.0.0.1:54321/auth/v1/callback` as its authorized redirect URI. If your admins use accounts outside the Google Workspace organization, set Audience to External and add test users while the app is in Testing.
2. Supply `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` and `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET` privately to the Supabase CLI. Set `auth.external.google.enabled` to `true` in your local copy of `supabase/config.toml`, then restart local Supabase. Do not commit your local enablement or credentials.
3. Open `/admin` on the configured site origin. Test sign-in with an approved and an unapproved development account. To check revocation, update the private allowlist, restart Next.js, and attempt a write with the original session. Never use production credentials for this test.
4. Open `/blog/submit` and sign in with a verified Google development account that is not on the admin allowlist. The local config allows `http://localhost:3000/auth/blog-callback`. On approved staging, add the exact `SITE_ORIGIN` plus `/auth/blog-callback` to Supabase Auth's redirect allowlist, keeping the existing admin callback. This is a Supabase redirect URL, not an additional Google Cloud callback.

## Check content permissions

Run the SQL checks against the local database container only:

```sh
docker exec -i supabase_db_gdgoc-site-revamp \
  psql -U postgres -d postgres -v ON_ERROR_STOP=1 < supabase/tests/content_access.test.sql
```

The test rolls back its temporary fixture. Do not share API keys or logs containing sign-in URLs.

With the Next.js dev server running, run the local integration suite:

```sh
node --env-file=.env.local --test scripts/content-local.test.mjs
```

The test refuses non-loopback URLs and cleans up its own temporary entries. To check admin writes in the browser, sign in at `/admin`, add one sample member, event and article, open the corresponding public pages, and delete the samples through the dashboard. Use a separate approved development account if you need to test allowlist removal.
