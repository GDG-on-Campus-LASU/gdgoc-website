## 1. Homepage refresh

- [x] 1.1 FE: Export the supplied photos to WebP, verify the files, then replace the three poster faces without changing the collage structure (AC1).
- [x] 1.2 FE: Validate the build and inspect desktop and phone rendering (AC1–AC2).

## Validation

- `openspec validate refresh-hero-collage --strict`: passed; baseline archive advisory recorded.
- Three 960 px WebP assets total about 349 KiB before responsive delivery. `npx eslint app/page.tsx` passed (9.010 s), `npx tsc --noEmit --incremental false` passed (5.595 s), `git diff --check` passed, and `npm run build` passed with local endpoints (9.027 s).
- Browser screenshots at 1440×880 and 390×1020 show all three photos inside the original cutouts, with the Join button intact and no horizontal clipping. Reduced-motion rules were reviewed in code and left unchanged; no separate motion replay or full-site browser test for this visual-only change.

## Review

Same session: Checked AC1 against the three visible photos and removed poster labels; checked AC2 against both screenshots and the untouched reduced-motion selectors. The design prose matches the delivered markup and assets. No new runtime logic or dependency was introduced.
