## Context

The Next.js starter has no incumbent chapter identity. The user selected GDG on Campus OAU as the visual and motion reference and confirmed that joining is the primary goal.

## Decisions

| ID | Decision | Rejected alternative |
| --- | --- | --- |
| D1 | Match the reference's outlined yellow masthead, two-column hero, framed collage and alternating full-width color fields with original LASU treatment. | Copy OAU's source, photos or sponsor claims. |
| D2 | Link to the verified LASU chapter for membership and events. | Add a sign-up form or duplicate the chapter's calendar. |
| D3 | Use CSS for the collage entrance, hover feedback and supported scroll effects with a reduced-motion fallback. | Add a motion dependency or make content visibility depend on JavaScript. |
| D4 | Recreate the full sequence with notched activity cards, a scroll-snap topic rail, event posters, a featured build and a curtain-style footer. Use the supplied LASU illustration and verified LASU activities. | Reuse OAU artwork, or claim unverified sponsors, projects or topic groups. |

## Backend

No backend change.

## Data

No backend change. No tables, schema or migration.

## Frontend

One public route, `/`: masthead and membership CTA, photo/poster-inspired hero, chapter activities, a native scroll-snap topic rail with client-side arrow controls, selected past events, a featured build and closing CTA. Event links are verified public destinations. No runtime data calls, loading states, mirrored types or response shapes.

## Order of work

Build the landing page and artwork, then validate navigation, visual layout and standard build checks.

## Acceptance checks

- AC1: Chrome desktop hero matches the reference's layout, palette, typography rhythm and collage structure with LASU identity.
- AC2: Chrome mobile has no horizontal overflow; all navigation targets and membership actions resolve.
- AC3: Reduced motion removes decorative animation; keyboard users can navigate and see focus.
- AC4: Event links name real LASU events and are clearly labeled as past events.
- AC5: The supplied LASU illustration renders in the hero; the arrow controls move the topic rail in both directions, and the footer remains navigable in reduced motion.
