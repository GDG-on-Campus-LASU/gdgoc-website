## Context

The landing page already has a Teams link and responsive masthead, but it leaves the site for the chapter organizer list. DevFest Lagos 2025's schedule is the approved visual reference for the new page.

## Decisions

| ID | Decision | Rejected alternative |
| --- | --- | --- |
| D1 | Use a dark page, oversized heading, pastel folder tabs and a grid of white member cards, keeping the LASU palette and Figtree. | Copy the event artwork, typefaces, or event-specific controls. |
| D2 | Keep manually supplied names, roles, local portrait paths and social URLs in `app/teams/roster.ts`. | Import profiles from GDG, guess handles or add a CMS. |
| D3 | Use native radio controls for the two tab-shaped views, including keyboard selection and visible focus. | Add a package or a client-side data flow to switch two static panels. |

## Backend

No backend change.

## Data

No database change. Edit `currentRoster` and `pastRoster` in `app/teams/roster.ts`. Each record requires a unique `id`, `name` and `role`; `portrait` and `socials` are optional. Store supplied portrait files under `public/lasu/team/`. Both rosters ship empty until the chapter provides entries.

## Frontend

`/teams` is a standalone responsive directory with the shared masthead. Both panels use the same member cards and a coming-soon state for an empty roster. No loading or error states are needed for static content. Optional social links point to manually supplied accounts.

## Order of work

Define the manual roster shape, wire both panels and the shared navigation, then validate the empty views and the landing page link.

## Acceptance checks

- AC1: Teams in the main navigation opens `/teams` on desktop and mobile.
- AC2: Both roster arrays are manual and initially empty. No GDG portraits, profile links or roster fetches remain.
- AC3: Past core team can be selected and switched back with pointer and keyboard, and shows no invented members.
- AC4: Desktop and phone layouts use the approved schedule-inspired tabs and white member cards, with no horizontal overflow.
