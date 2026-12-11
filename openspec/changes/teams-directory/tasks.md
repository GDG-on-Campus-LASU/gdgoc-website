## 1. Build

- [x] 1.1 FE: Verify the current roster against the official chapter and record only public names, chapter roles and profile paths.
- [x] 1.2 FE: Add responsive `/teams` and link it from the existing masthead; verify the current and past views can switch by keyboard and pointer.

## 2. Validate

- [x] 2.1 FE: Record OpenSpec, lint, TypeScript, build, link and browser evidence.

## Validation

- OpenSpec strict passed (1.1s); ESLint passed (2.9s); TypeScript passed (2.8s); production build passed (4.8s), with `/` and `/teams` both static; `git diff --check` clean; design detector `[]`; no em or en dashes in touched user-facing files.
- The official listing matched the 12 roster names. Eleven public profiles returned HTTP 200. The remaining official listing's profile returned HTTP 404, so the member remains listed without a link. No additional roster data or headshots published.
- Chrome DevTools at 320, 390, 768 and 1440 px: Teams opens the local route from the desktop/mobile masthead. Current shows 12 roster rows and 11 profile links. Selecting Past core team hides the current roster and shows Coming soon; ArrowLeft returns to Current. No horizontal overflow, runtime errors or HTTP errors in the browser pass.
- Development server `/teams` returned HTTP 200 at `http://127.0.0.1:3000/teams`.

### Member card layout

- OpenSpec valid (1.1s), lint passed (4.6s), TypeScript passed (3.1s), build passed (6.1s), whitespace clean and design detector `[]`.
- Chrome DevTools verified 12 cards and 11 profile links in three columns at 1440 px, two at 768 px, and one at 390 and 320 px. No name or role clipping, horizontal overflow, browser errors, or changes to the past roster switch. Visually reviewed the 1440 and 390 px screenshots.

### Portraits and social icons

- OpenSpec valid (1.6s), ESLint passed (6.3s), TypeScript passed (4.6s), production build passed (8.3s), whitespace clean, design detector `[]`, no em or en dashes in touched UI files.
- Twelve official portraits saved as local 192×192 WebPs in `public/lasu/team/` (59,670 bytes total). Nine enabled destinations match publicly listed profiles: five X and four LinkedIn. No official Instagram or GitHub URLs were listed in the source reviewed; unused icons have no link target.
- Chrome DevTools verified all 12 portraits decode and all 48 platform icons render at 1440, 768, 541, 390 and 320 px. Nine are links and 39 are non-interactive; no horizontal overflow or runtime or HTTP errors on Teams. Inspected desktop and mobile captures. The source comparison checks published destinations, not the external platforms' availability.

### Manual roster update

- [x] FE: Remove the imported members, portraits and profile links. Read both rosters from `app/teams/roster.ts`, with local photos and social URLs supplied manually.
- [x] FE: Share the card layout across both rosters and show Coming soon when a roster is empty.
- OpenSpec strict validation passed (1.6s), ESLint passed (5.7s), TypeScript passed (4.0s), production build passed (8.0s), and whitespace check passed. Local `/teams` returned HTTP 200. The rendered HTML contains both empty states and no imported portraits or member profile links.
- Same-session review: checked both panels use their corresponding manual array, the supplied-photo and initials branches are distinct, and no external roster lookup remains. The HTML assertion would fail if either empty state disappeared or an imported portrait or profile link returned. No populated roster was browser-tested in this update.

## Prior review (before manual roster update)

Same session. AC1 met by desktop and mobile cross-route navigation. AC2 met by the official roster comparison and successful profile URLs; the 404 is intentionally not linked. AC3 met by pointer selection and a native keyboard transition, and the archive contains no placeholders. AC4 met by inspecting desktop and phone Chrome renders against the approved reference and checking four widths. The checks assert route, roster/link counts, computed panel visibility and page width rather than copying produced output. The directory uses a checked-in snapshot, not a live roster feed.
