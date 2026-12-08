/**
 * Query keys in one place.
 *
 * Why not inline string arrays at each call site: a server component
 * prefetches under a key and the matching hook reads under a key, and if the
 * two drift by one character the prefetch is silently wasted — the page still
 * works, it just refetches in the browser, so nothing fails loudly. Deriving
 * both from here makes that impossible.
 *
 * The nesting is deliberate too. `queryKeys.team.all` is a prefix of
 * `queryKeys.team.list(category)`, so invalidating the former clears every
 * team query, filtered ones included.
 */
import type { TeamCategory } from './types';

export const queryKeys = {
  team: {
    all: ['team'] as const,
    list: (category?: TeamCategory) =>
      category ? (['team', 'list', category] as const) : (['team', 'list'] as const),
  },
  events: {
    all: ['events'] as const,
    list: () => ['events', 'list'] as const,
  },
  posts: {
    all: ['posts'] as const,
    list: () => ['posts', 'list'] as const,
    detail: (slug: string) => ['posts', 'detail', slug] as const,
  },
} as const;
