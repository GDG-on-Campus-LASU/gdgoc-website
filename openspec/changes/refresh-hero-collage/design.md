## Decisions

| ID | Decision | Rejected alternative |
| --- | --- | --- |
| D1 | Replace the poster faces with supplied campus photography while keeping their masks and layout. | Add a new gallery or change the event listing. |
| D2 | Export WebP derivatives up to 960 px wide; preserve the original JPEGs locally and strip metadata from exports. | Upload three multi-megabyte originals as homepage resources. |

## Backend

No backend change.

## Data

No database change. Ship only the three optimized derivatives under `public/lasu/`.

## Frontend

The collage remains decorative. Full-bleed photos use existing cutouts and dimensions. Keep the existing reduced-motion rules and check mobile crop/no overflow. No API changes.

## Order of Work

Optimize supplied photos, replace hero faces, validate locally, then publish the separate staging branch. No production deployment.

## Acceptance Checks

- AC1: All three photos load on desktop and phone; old poster text is gone.
- AC2: Join and collage cutouts remain usable, with no horizontal overflow. Reduced motion continues to suppress the collage animation.
