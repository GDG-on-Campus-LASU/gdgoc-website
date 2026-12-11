## 1. Build

- [x] 1.1 FE: Replace the starter page with LASU landing sections and artwork; confirm branding, section links and official chapter destinations.
- [x] 1.2 FE: Recreate the responsive reference layout and motion; inspect Chrome at desktop and mobile sizes with reduced motion.

- [x] 1.3 FE: Use the supplied illustration and recreate the full reference sequence; verify the carousel moves both directions and the footer remains navigable in reduced motion.

- [x] 1.4 FE: Confirm the larger campus illustration, GDGOC LASU branding and one-time sticker drop on both desktop and mobile Chrome.

- [x] 1.5 FE: Blend the campus illustration into the full hero and inspect text and CTA readability at desktop and mobile widths.

## 2. Validate

- [x] 2.1 FE: Run lint, TypeScript and build; record browser checks and any outstanding gaps.

## Validation

- OpenSpec: `openspec validate lasu-landing-page --strict`, valid (1.1s).
- Lint: `npm run lint -- app/page.tsx app/layout.tsx`, passed (4.6s).
- Types: `npx --no-install tsc --noEmit`, passed (2.7s).
- Build: `npm run build`, passed; `/` prerendered as static (6.2s).
- Chrome: Visually inspected 1440×900 and 390×844 captures in `.impeccable/review/` against the OAU reference. The headline and primary CTA are above the fold at both widths. DevTools checks found no horizontal overflow at 320, 390, 768 and 1440 pixels; keyboard Tab brought the skip link and focus outline into view; Community, Events and Home updated the hash; reduced motion reported zero active animations; no runtime errors, HTTP errors or third-party requests before following links. All five distinct external targets returned HTTP 200 and the calendar fragment matched the destination HTML.
- `impeccable detect --json --changed` returned `[]`. `git diff --check` passed. No en or em dashes in the touched user-facing files and no new dependencies.

### Full-page revision

- Reference: Chrome DevTools captured the full section sequence and measured the community cards' changing transforms during scroll; reference transform transitions used 200 ms. Footer inspected at the bottom of the LASU preview separately because a full-page desktop screenshot from the top does not capture the sticky reveal.
- OpenSpec valid (1.2s); `npm run lint -- app/page.tsx app/layout.tsx app/TopicRail.tsx` passed (4.9s); `npx --no-install tsc --noEmit` passed (3.2s); `npm run build` passed (5.8s). The homepage still prerenders.
- Chrome: verified all six section blocks, the 800 px WebP loads, no page overflow from 320 to 1440 px, the carousel moves forward and back, a card changes angle with horizontal scroll, keyboard Enter moved the narrow rail 242 px, footer actions are reachable at the end, and reduced motion reports zero animations, instant rail scrolling and a normal-flow footer. No Chrome runtime or HTTP errors. Visually inspected desktop, mobile and desktop reduced-motion full-page captures.
- Impeccable detector returned `[]`. Its dedicated motion recorder did not reach a resting state in either mode; the motion evidence above is from Chrome DevTools, not a filmstrip. No fresh reviewer was available for the motion pass.

### Footer sticker revision

- OpenSpec valid (1.2s); touched-file ESLint passed (5.8s); TypeScript passed (3.8s); production build passed (8.1s). The design detector returned `[]`, and the touched UI files contained no em or en dashes.
- Chrome DevTools desktop at 1440×900: zero sticker animations before entering the footer, five running after the page edge was revealed, and all five finished after the bounce settled.
- Chrome DevTools mobile at 390×900: confirmed GDGOC LASU in the document title and the illustration at 180 px. The automated jump to the footer did not start the sticker animations in the mobile check. Mobile drop and the revision-specific reduced-motion run are not validated.

### Expanded sticker sequence

- Chrome DevTools at 1440×900 and 390×900: ten stickers, zero running before reveal, ten running after reveal, and zero running after settling. Reduced motion at 390×900 left all ten static. No horizontal page overflow at those widths. Reviewed settled desktop and mobile captures; adjusted the existing desktop wordmark size to fit.
- Final chain: OpenSpec valid (1.6s), lint passed (5.2s), TypeScript passed (3.3s), `npm run build` passed (6.7s), `git diff --check` clean, design detector `[]`.

### Hero background revision

- OpenSpec valid; ESLint passed (6.3s), TypeScript passed (3.9s), build passed (7.2s), `git diff --check` passed, design detector `[]`.
- Desktop Chrome at 1440×900 loaded the 284 KB wide image; mobile at 390×844 loaded the 114 KB variant with HTTP 200 on a cold request. Both showed the gradient backdrop and kept the Join CTA above the fold without horizontal overflow. Inspected both screenshots: desktop linework fades behind the headline; mobile linework comes in below the copy and behind the collage.

### Uniform overlay revision

- OpenSpec valid, ESLint passed (6.4s), TypeScript passed (3.7s), build passed (5.2s), `git diff --check` passed, design detector `[]`. Chrome DevTools and inspected screenshots at 1440×900 and 390×844 showed the illustration behind a uniform 85% yellow overlay, with no hero gradients, no horizontal overflow and the primary action above the fold.

### Campus 2 and navigation revision

- OpenSpec valid; ESLint passed (5.1s), TypeScript passed (3.5s), production build passed (6.1s), whitespace check passed, design detector `[]`, and no em or en dashes in the touched UI files.
- Chrome DevTools at 320, 390, 768, 960, 961 and 1440 px: navbar elements fit, Events targets `#events`, Blog is visible as Soon without a link, Teams resolves to the verified organizer fragment on the official chapter page, and the corresponding Campus 2 asset returns HTTP 200 behind the unchanged yellow overlay. Visually reviewed the 390 and 1440 px captures.

### Transparent hero cutouts

- OpenSpec valid; ESLint passed (4.8s), TypeScript passed (3.0s), build passed (8.4s), whitespace clean, design detector `[]`.
- Chrome DevTools and captures at 1440×900 and 390×844: all six corner overlays are transparent, clipped tile fill is absent in both cutouts and still present at the center, and there is no horizontal overflow. Browsers without CSS `shape()` retain the previous filled corners as a fallback.

### Community polish

- OpenSpec valid (1.0s), ESLint passed (5.0s), TypeScript passed (3.2s), production build passed (5.8s), `git diff --check` clean, no em or en dashes in touched UI files, design detector `[]`.
- Chrome DevTools: Community navigation targets `#community`; all four descriptions fit with no horizontal overflow at 320, 390, 768, 1024, and 1440 px. Wider screenshots show a shorter section (1,137 px before, 733 px after at 1440); mobile retains the two-column rhythm at 390 px but switches to a single column at 320 px to resolve preexisting text clipping. No console exceptions or HTTP errors.
- Same-session review: inspected before and after mobile and desktop renders. The four activities, copy, and navigation are unchanged. The anchor, text layout, and column assertions would fail if their corresponding behavior broke.

### Topic rail polish

- OpenSpec valid (1.1s), ESLint passed (4.8s), TypeScript passed (3.2s), production build passed (5.6s), whitespace check clean, design detector `[]`, and no em or en dashes in the touched UI files.
- Chrome DevTools at 320, 390, 768, 1024 and 1440 px: all six cards and descriptions fit without horizontal page overflow. The rail remains horizontally scrollable, the pin line stays outside its scrolling layer, Enter on Next moved the rail on desktop and mobile, and Previous restored the initial position. Reduced motion disabled rotation and smooth scroll. No Chrome runtime or HTTP errors.
- Same-session review: visually inspected 1440 and 390 px captures against the supplied screenshot. The card details and section spacing changed, while the six topics, ordering, text, action and controls were preserved.

### Full-page responsive pass

- Final chain: OpenSpec valid (1.7s), ESLint passed (7.3s), TypeScript passed (3.5s), production build passed (6.0s), and `git diff --check` clean. Design detector `[]` and no en or em dashes in touched UI files.
- Chrome DevTools: passed 320×568, 390×844, 430×932, 667×375, 852×393, 768×1024, 1024×768 and 1440×900. No horizontal page overflow or clipped section copy; the topic rail remained reachable; mobile navigation and Join controls reached 44 px. The mobile menu closed on section selection and Escape, and Escape restored summary focus. Short landscape kept the footer in normal flow. Tablet stickers cleared the footer copy. No runtime or HTTP errors.
- Same-session review: inspected full-page phone and tablet renders and the open phone menu. Fixed tablet footer artwork overlapping the paragraph and verified separation after rebuilding. Existing illustration, card content, desktop layout, and animations were retained. No physical-device or Safari testing.

## Review

Same session, PASS for layout and behavior. AC5 met by the revision's image, rail, keyboard and footer checks; the dedicated motion recorder did not produce a filmstrip. AC1 met by the Chrome comparison: the outlined masthead, hero split, palette, headline wrap and three staggered plates follow the reference; artwork and mobile navigation intentionally differ. AC2 met by width, anchor and HTTP assertions. AC3 met by the Tab/focus and zero-animation assertions. AC4 met by the chapter listings and page copy identifying past events. The browser assertions exercise actual layout, animation state, links and HTTP responses, so breaking those behaviors fails the respective assertions; the visual comparison is manual, not a pixel-diff test. Documentation describes the implemented approximation, not exact visual parity.
