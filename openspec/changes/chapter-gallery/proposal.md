## Why

Students need a public place to browse chapter photos by event or activity. Chapter admins need to create albums and publish photos without a code change or deployment.

## What Changes

- Add `/gallery` and album detail pages and link Gallery from the shared desktop and mobile navigation.
- Add an admin Gallery section for creating albums, publishing or removing photos, and deleting empty albums after confirmation.
- Keep albums independent of the Events listing. Deleting an event does not affect gallery content.

## Capabilities

### New Capabilities

- `chapter-gallery`: public albums and photos, with admin-only publication and removal.

### Modified Capabilities

None.

## Impact

Adds public gallery pages, an admin section, server-side gallery actions, a media endpoint, two Supabase tables and a private bucket. Existing routes, response shapes, Google sign-in, team portraits and environment variables stay unchanged. There are no new dependencies. The existing LASU Tech X 3 photos can be published through the admin UI; no seed or data backfill runs automatically.
