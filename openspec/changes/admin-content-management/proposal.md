# Proposal

## Why

Chapter organizers need to maintain the LASU website without asking a developer to change code. Students need one place to find chapter events and read articles written by their peers.

## What Changes

- Add `/admin` with Google sign-in and a private, maintainer-controlled email allowlist.
- Let admins add, edit and remove current and past core team members, including optional portrait uploads. Group past rosters by academic year, newest first.
- Add public `/events` with upcoming and past listings. Admins can add or delete listings and supply an optional external registration URL. The homepage shows upcoming listings only.
- Add public `/blog` and individual article pages. Admins directly publish and delete full student articles. Student accounts, drafts and editing existing events or articles are out of scope.

## Capabilities

### New Capabilities

- `admin-access`: restricted Google sign-in and authorization for content changes.
- `chapter-events`: public event listings and admin publication and deletion.
- `student-blog`: public student articles and admin publication and deletion.

### Modified Capabilities

- `community-landing`: real Events and Blog navigation; upcoming-only homepage event discovery.
- `teams-directory`: admin-maintained rosters, uploaded portraits and academic-year groups.

## Impact

Updates `app/page.tsx`, `app/Masthead.tsx`, `/teams` and shared styling. Adds `/admin`, `/events` and `/blog`, server-side auth and content operations, and a Supabase migration and portrait bucket. Supabase Auth, Postgres and Storage are new infrastructure. `@supabase/supabase-js` and `@supabase/ssr` are proposed dependencies, not installed by this change's planning step.

`community-landing` and `teams-directory` exist in completed but unarchived changes. Those changes must be archived before this one is archived so their baseline requirements exist. No existing change is modified by this plan.
