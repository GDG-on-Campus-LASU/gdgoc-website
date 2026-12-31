## 1. Frontend

- [x] 1.1 FE: Test spotlight geometry, ruler mapping and zoom state, then wire the contact sheet and pointer feedback (AC1).
- [x] 1.2 FE: Connect the dialog flight, category indicator, ruler, dial and counter; verify return after scrubbing (AC2–AC3).
- [x] 1.3 FE: Add full-height and anchored zoom with a keyboard/touch exit (AC4).

- [x] 1.4 FE: Replace the text-and-arrow close control with the chapter logo, keep the dial beside the counter, and verify that clicking the logo returns focus to the current thumbnail.

## 2. Validation

- [ ] 2.1 FE: Run scoped lint, type checks, tests and build; exercise normal and reduced motion, keyboard and touch in the browser.

## Validation

- Touch follow-up: Chromium at a 390px mobile viewport, using the current gallery component with fixture images, waited for React hydration, tapped the first photo, swiped to the second, then tapped the logo. The viewer closed and focus returned to the second thumbnail (2.70 s).

- Photo fill refinement: strict OpenSpec validation passed; `tsc --noEmit` passed (2.58 s); Chromium on the populated local gallery confirmed transparent backgrounds in the tile, viewer, full-height zoom, and 2× zoom (0.90 s); `npm run build` passed (7.84 s). Diff and dash checks passed. Same-session review confirmed only photo fills and fallback text contrast changed; the page canvas and photo files are unchanged.

- Logo refinement: `openspec validate animate-gallery --strict` passed (1.02 s), scoped ESLint passed (3.75 s), and `tsc --noEmit` passed (2.01 s). On the populated local gallery, Chromium verified the logo-only header control has a 44px hit target and closes with Enter, restoring focus to the photo. The emulated touch activation check timed out twice with the viewer still open, so the validation chain stopped before build. Touch behavior is unverified.

- Red: `node --test scripts/gallery-motion.test.mjs` failed because the helper did not exist. Green: 3/3 tests pass, covering the three spotlight rings, 25px cap and dimming; ruler endpoints and bell symmetry; and the zoom cycle.
- Final chained checks on confirmed local configuration: `openspec validate animate-gallery --strict` passed (1.55 s); scoped ESLint passed (4.12 s); `next typegen` regenerated routes (0.87 s); `tsc --noEmit` passed (3.54 s); scoped tests passed 3/3 (0.23 s); `npm run build` passed (6.67 s); `git diff --check` passed and the user-facing dash scan returned no matches. The first type check had stale development route types; the documented type generation command cleared them. No dependency changes.
- Chromium fixture browser check, 6.23 s: desktop 1100×800 showed a 1.65× hovered tile, VIEW cursor, 28% album-preview opacity, matching ruler image and dial, and a wave peak. Full-height and 2× zoom worked, Escape exited zoom then returned to the last browsed thumbnail with focus. At 390×844, reduced-motion touch opened without dialog animations, swiped to the next photo, zoomed and exited without horizontal overflow. No console errors or failed responses on this fixture. The temporary fixture route was removed before build. Real gallery HTTP and published-photo loading were not verified because local Supabase was unavailable.
- Same-session motion review: normal and reduced Chromium filmstrips showed the spatial return and the immediate reduced-motion state. In the first exit capture, the chrome vanished before the shrinking print and the portrait crop squeezed the image; the revised exit fades the chrome and backdrop separately and uses a proportional crop. The tool measured 300ms opening and 400ms closing. It still flagged modal mount/unmount geometry and two close-chrome animation restarts; the filmstrip showed no repeated entrance but visible overlapping header text during the crossfade. The revised opening capture also started before some lazy thumbnails loaded. Do not treat the filmstrips as a clean motion verdict.
- Same-session acceptance review: AC1 spotlight/preview checked through computed tile scale, opacity and helper tests; AC2 flight/focus checked with capture and browser fixture, with the header crossfade limitation above; AC3 image, dial and wave checked against browser DOM and ruler math, while digit-roll appearance was not measured independently; AC4 full-height and 2× states, reduced motion and touch exit checked in Chromium. Tests assert inputs against expected outputs rather than reusing computed results. They do not detect broken CSS or event wiring on their own. No backend or data contracts changed.
