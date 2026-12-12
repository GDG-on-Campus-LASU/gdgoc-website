## 1. Database and server

- [x] 1.1 BE: Test and apply the additive migration locally; verify a populated album cannot be deleted and anonymous and authenticated clients cannot access the raw tables or gallery bucket (AC2–AC3).
- [ ] 1.2 BE: Add tests for album/photo validation, denied writes, upload and deletion, then implement guarded actions and private media delivery. Check a removed photo URL returns 404 (AC1–AC3).

## 2. Admin and public gallery

- [ ] 2.1 FE: Add the admin Gallery section and independently verify album creation, photo publication, validation and both delete flows in a signed-in browser (AC1–AC4).
- [ ] 2.2 FE: Add public Gallery and album pages and the shared nav link. Verify desktop and mobile browsing, meaningful alt text, empty/retry states and keyboard use (AC1, AC4).

## 3. Validation and review

- [x] 3.3 BE: Verify an unsafe existing bucket stops migration and the correct private bucket is accepted. Preserve private objects on ambiguous publication errors.

- [ ] 3.1 BE/FE: Run focused tests on local Supabase, changed-file lint, type check and build; record elapsed times and browser checks for approved, unapproved and anonymous flows.
- [ ] 3.2 BE/FE: Get fresh-context review of storage authorization, permission chokepoint, migration, UI and test coverage before any hosted rollout.

## Validation

- Fresh-context round 2: all three lanes passed for a local-only staging merge. They confirmed the strict bucket guard, narrow insert cleanup, stronger size test, and local action and touch evidence. Hosted rollout remains pending: apply both migrations, verify live Google sign-in, and confirm admin form pending and retry behavior.

- Final hardening checks: both strict specs passed (1.61 s and 1.60 s), scoped lint (7.60 s), TypeScript (4.04 s), 7/7 unit and bucket tests (1.96 s), 1/1 local HTTP integration test (4.06 s), and production build with local-only configuration (13.47 s). Diff check passed. The oversized-image test now starts with a valid image signature and requires the size-specific error.

- Real action probe (4.08 s): ran the four actual gallery action functions through a temporary loopback-only Next route in an isolated checkout. Eight signed-out and signed-in non-admin calls returned the expected denial without changing any rows or objects. A synthetic verified Google identity from local Supabase exercised approved album create, upload validation, publication, populated-album protection, photo removal (old URL 404), and empty album deletion. Fixtures were cleaned up. This does not validate a live Google OAuth sign-in or the admin form pending state.

- Rollout hardening: `node --test scripts/gallery-bucket-local.test.mjs` first failed on the missing forward migration and then passed (0.87 s), proving public, missing size limit, and mismatched MIME settings are each rejected and the private configuration remains unchanged after rollback. With `NODE_ENV` unset, `supabase migration up --local` confirmed `127.0.0.1:54322` and applied only `20260831000002_verify_gallery_bucket.sql` (3.71 s). Strict OpenSpec (1.06 s), scoped ESLint (3.52 s), TypeScript (2.25 s), local gallery HTTP (1.69 s), and role SQL (0.22 s) passed. The insert-error change cleans up only on a foreign key rejection; ambiguous errors preserve the private object. These migration and public HTTP checks are separate from the action probe above.

- Pre-push cleanup removed 107 demo photos and their storage objects from 23 sample albums in local Supabase only. Confirmed `/gallery` shows the empty state and a removed photo URL returns 404. Strict OpenSpec validation, scoped ESLint, TypeScript, six gallery input and motion tests, and the local gallery HTTP integration test passed. This does not replace the pending signed-in checks or fresh-context review before hosted rollout.

- Approved to build locally. `NODE_ENV` was unset. `supabase migration up --local` confirmed target `127.0.0.1:54322` and applied `20260831000001_chapter_gallery.sql` in 2.33 s. The SQL test first failed because the gallery tables did not exist, then passed after the migration.
- The input tests first failed on missing gallery validation exports, then passed alongside the portrait and other content tests.
- Final chained run: `openspec validate chapter-gallery --strict` passed in 1.60 s (`Change 'chapter-gallery' is valid`); targeted ESLint passed in 6.05 s; `npx --no-install tsc --noEmit` passed in 2.86 s; the gallery/content input and auth tests passed 11/11 in 0.47 s.
- `docker exec -i supabase_db_gdgoc-site-revamp psql -U postgres -d postgres -v ON_ERROR_STOP=1 < supabase/tests/gallery_access.test.sql` passed in 0.19 s: direct table and bucket access denied for both public roles; populated-album deletion blocked, empty deletion allowed. Transaction rolled back.
- `node --env-file=.env.local --test scripts/gallery-local.test.mjs scripts/content-local.test.mjs` passed 4/4 in 3.75 s. The gallery test uses local Supabase fixtures, not the admin actions. It verifies an empty album returns 404; a published photo is available only through an active row; the public client cannot fetch the private object; event deletion has no gallery effect; and an old photo URL returns 404 after removal.
- `npm run build` passed with local config in 11.71 s; `/gallery` returned HTTP 200 after the build. `git diff --check` passed; the touched runtime, test and migration files had no em or en dash matches. No dependency changes.
- Local Chromium: at 1440 px, 961 px, and 390 px, opened Gallery from the homepage by keyboard (via Menu on phone), opened the album and its full-size photo, and observed no horizontal overflow at Gallery, console errors or failed HTTP responses on these paths. Also confirmed the public empty state and that signed-out `/admin` shows Google sign-in instead of album controls. Fixture removed afterward.
- Pending: exercise the actual admin create/publish/delete actions with an approved Google account, verify an unapproved account and direct signed-out write are denied, and exercise pending and retryable error UI. No fresh-context review or staging rollout yet.

### Photo journal refinement

- After the user chose the photo journal, the strict spec check passed (1.60 s); gallery ESLint passed (4.55 s); `tsc --noEmit` passed (2.64 s); gallery integration passed 1/1 (1.76 s); and `npm run build` with local configuration passed (9.18 s). `git diff --check` passed and there were no em/en dash matches in `app/gallery`.
- Viewed the populated index at 1440 px and 390 px. Chromium checks at 1440 px, 680 px and 390 px confirmed no horizontal overflow, keyboard navigation through to a full-size photo, the expected index animation state for both motion preferences, and no page exceptions, console errors or failed HTTP responses. Transparent campus art was given a light backing for visibility.
- Dedicated motion capture stopped after two failures: the initial region extended outside the viewport, then the tool reported a late animation during navigation. Album-specific still capture also did not complete; the browser interactions worked, but the later screenshot assertions selected hidden retained content in addition to the new page. Dedicated motion and finish review remain pending. No admin code, data or staging changes in this refinement.

### Contact sheet and viewer

- Strict OpenSpec validation and targeted gallery/store ESLint passed (lint 7.52 s). Local Chromium at 1440×900 and 390×844 opened the seven-photo index, filtered to the three-photo album, opened the viewer, used the ruler or a real synthetic touch swipe, toggled zoom, and returned focus to the selected thumbnail with Escape and the Index button. No console errors or failed HTTP responses were observed. The Chrome DevTools animation event confirmed the 560 ms opening flight and its absence with reduced motion. Index, in-flight and viewer screenshots were inspected.
- `npx --no-install tsc --noEmit` failed twice (6.70 s and 2.99 s) in the generated Next.js development route validator after the gallery layout was added. The validation chain stopped before gallery HTTP integration and production build. This refinement has not passed the build or received fresh review; staging was not touched.
