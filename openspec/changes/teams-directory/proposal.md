## Why

Visitors need a first-party page to find the people currently running GDGOC LASU and, when verified archive data is available, past core team members.

## What Changes

- Add a responsive `/teams` page that adapts the DevFest Lagos 2025 schedule's pastel folder tabs and white rows on a dark canvas.
- Render manually entered current and past rosters, with a coming-soon state for an empty list. Do not import GDG data.
- Point the existing primary Teams navigation link to `/teams`.

## Capabilities

### New Capabilities
- `teams-directory`: Discover current chapter organizers and the status of the past core team archive.

### Modified Capabilities
None. The existing Teams navigation still belongs to the in-flight `lasu-landing-page` change and is updated there to point to the new route.

## Impact

Next.js routes and styles, shared navigation, and a manually maintained roster file. No dependency, backend, or runtime data fetch.
