## Context

Extend the in-progress chapter gallery's existing contact sheet and native dialog. The focal moment is the thumbnail becoming a print, then returning to the current thumbnail rather than the initially opened one.

## Decisions

| ID | Decision | Rejected alternative |
| --- | --- | --- |
| D1 | Animate the tile surface inside stable hit targets; batch grid measurements and style updates once per pointer frame. | Reflow the grid or let enlarged tiles steal hover targets. |
| D2 | Keep the native dialog for focus and use measured transforms for the flight. Fade the backdrop and animate viewer chrome and category indicator separately. | Replace the existing viewer or make navigation depend on a transition. |
| D3 | Keep a native range above decorative ticks and use pointer position for immediate image changes. | Implement a custom keyboard slider. |
| D4 | Model normal, full-height and 2× as distinct states with an explicit exit. | Hide the way out of zoom or require a mouse. |

## Backend

No backend change.

## Data

No data change.

## Frontend

No API, DTO, loading, empty or error state changes. Use the existing photo route and failure fallback. Keep the album filter on click and preview it on hover/focus. Use short transform and opacity transitions for chrome and labels. Budget the ruler to 101 decorative ticks regardless of album length, with at most 19 enlarged at a time. Animate the viewer print from the measured thumbnail bounds, with no second media URL. Desktop motion enhancements are optional; native touch, keyboard and reduced-motion paths remain available.

## Order of Work

Test pointer geometry and zoom state, then build grid feedback, viewer flight/ruler, and zoom before validating the existing routes locally.

## Acceptance Checks

- AC1: Fine pointer spotlights 1.65×, nearby 1.3–1.4× and outer 1.1× tiles; fan capped at 25px; dim and album preview recover on leave.
- AC2: 300ms open and 400ms return, chrome crossfade, footer spread and album indicator; the selected thumbnail receives focus.
- AC3: Staggered tick entrance, nine-tick bell falloff, immediate browsing, changing-digit rolls and synced dial.
- AC4: 450ms full height, 400ms anchored 2× and explicit return; verify touch, keyboard and reduced motion.
